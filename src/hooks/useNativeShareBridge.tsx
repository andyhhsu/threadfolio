import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { requireOptionalNativeModule } from 'expo-modules-core';
import { useRouter } from 'expo-router';
import { getShareExtensionKey } from 'expo-share-intent';
import React, { useCallback, useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { markShareIntentActivity } from '@/src/hooks/shareActivityGuard';
import {
  parseThreadsUrl,
  pickThreadsPayloadFromCandidates,
} from '@/src/services/threadsUrl';
import { useAppStore } from '@/src/store/useAppStore';

interface NativeShareModuleLike {
  addListener?: (
    eventName: string,
    listener: (event: { value?: unknown }) => void
  ) => { remove: () => void };
  getShareIntent?: (value: string) => void | Promise<void>;
  clearShareIntent?: (key: string) => void;
  hasShareIntent?: (key: string) => boolean;
}

const SHARE_DEDUPE_WINDOW_MS = 6000;

function isNativeShareSupported(): boolean {
  if (Platform.OS === 'web') return false;
  if (Constants.appOwnership === 'expo') return false;
  return true;
}

function getNativeShareModule(): NativeShareModuleLike | null {
  try {
    return requireOptionalNativeModule<NativeShareModuleLike>('ExpoShareIntentModule');
  } catch {
    return null;
  }
}

function extractCandidatesFromNativeValue(rawValue: unknown): string[] {
  if (!rawValue) return [];
  let parsedValue: unknown = rawValue;
  if (typeof rawValue === 'string') {
    try {
      parsedValue = JSON.parse(rawValue);
    } catch {
      return [rawValue];
    }
  }
  if (!parsedValue || typeof parsedValue !== 'object') return [];
  const obj = parsedValue as Record<string, unknown>;
  const candidates: string[] = [];

  if (typeof obj.webUrl === 'string') candidates.push(obj.webUrl);
  if (typeof obj.text === 'string') candidates.push(obj.text);
  if (
    obj.meta &&
    typeof obj.meta === 'object' &&
    typeof (obj.meta as Record<string, unknown>).title === 'string'
  ) {
    candidates.push((obj.meta as Record<string, unknown>).title as string);
  }
  if (Array.isArray(obj.weburls)) {
    for (const item of obj.weburls) {
      if (item && typeof item === 'object' && typeof (item as Record<string, unknown>).url === 'string') {
        candidates.push((item as Record<string, unknown>).url as string);
      }
    }
  }
  return candidates;
}

/**
 * Bulletproof native Share Intent bridge:
 * 1. Mounted ABOVE the hydration gate in RootLayout so native `onChange` events fired during
 *    cold start or background wake are NEVER dropped into the void.
 * 2. Registers the `onChange` listener synchronously BEFORE calling `getShareIntent("")`
 *    (eliminating the upstream useShareIntent hook effect-ordering race that wiped intents).
 * 3. Buffers incoming payloads in a queue until SQLite hydration completes, then flushes
 *    every queued share reliably with canonical URL deduplication.
 * 4. Never wipes pending intents on brief Android `inactive`/`background` AppState flickers.
 */
function ShareIntentListener() {
  const router = useRouter();
  const isHydrated = useAppStore((s) => s.isHydrated);
  const captureThreadsUrl = useAppStore((s) => s.captureThreadsUrl);
  const showToast = useAppStore((s) => s.showToast);
  const openAddModalWithText = useAppStore((s) => s.openAddModalWithText);

  const isHydratedRef = useRef(isHydrated);
  isHydratedRef.current = isHydrated;
  const routerRef = useRef(router);
  routerRef.current = router;
  const captureRef = useRef(captureThreadsUrl);
  captureRef.current = captureThreadsUrl;
  const toastRef = useRef(showToast);
  toastRef.current = showToast;
  const openAddRef = useRef(openAddModalWithText);
  openAddRef.current = openAddModalWithText;

  const pendingQueueRef = useRef<string[]>([]);
  const isDrainingRef = useRef(false);
  const recentHandledRef = useRef<Map<string, number>>(new Map());

  const drainQueue = useCallback(async () => {
    if (!isHydratedRef.current || isDrainingRef.current) return;
    if (pendingQueueRef.current.length === 0) return;

    isDrainingRef.current = true;
    try {
      while (pendingQueueRef.current.length > 0 && isHydratedRef.current) {
        const rawPayload = pendingQueueRef.current.shift();
        if (!rawPayload) continue;

        const parsed = parseThreadsUrl(rawPayload);
        const dedupeKey = parsed?.canonicalUrl ?? rawPayload;
        const now = Date.now();
        const prevAt = recentHandledRef.current.get(dedupeKey);
        if (prevAt && now - prevAt < SHARE_DEDUPE_WINDOW_MS) {
          continue;
        }
        recentHandledRef.current.set(dedupeKey, now);

        if (recentHandledRef.current.size > 30) {
          for (const [k, ts] of recentHandledRef.current.entries()) {
            if (now - ts >= SHARE_DEDUPE_WINDOW_MS) {
              recentHandledRef.current.delete(k);
            }
          }
        }

        markShareIntentActivity();
        const result = await captureRef.current(rawPayload, 'share');

        // Navigate after persistence so cold-start <Stack> mount never races or drops a share
        setTimeout(() => {
          try {
            routerRef.current.navigate('/(tabs)');
          } catch {
            // Router may still be settling; post is already persisted and visible on tabs
          }
        }, 0);

        if (!result.ok) {
          const preview =
            rawPayload.length > 36 ? `${rawPayload.slice(0, 36)}…` : rawPayload;
          toastRef.current({
            message: `未識別為 Threads 連結（${preview}）`,
            actionLabel: '檢視內容',
            onAction: () => openAddRef.current(rawPayload),
          });
        }
      }
    } finally {
      isDrainingRef.current = false;
      if (pendingQueueRef.current.length > 0 && isHydratedRef.current) {
        void drainQueue();
      }
    }
  }, []);

  // Register native listener ONCE on initial mount (before hydration completes!)
  useEffect(() => {
    const nativeMod = getNativeShareModule();
    if (!nativeMod?.addListener) return;

    const enqueueNativeEvent = (rawValue: unknown) => {
      const candidates = extractCandidatesFromNativeValue(rawValue);
      const matched = pickThreadsPayloadFromCandidates(candidates);
      const fallback = candidates.filter(Boolean).join(' ').trim();
      const payload = matched || fallback;
      if (!payload) return;

      markShareIntentActivity();
      pendingQueueRef.current.push(payload);
      void drainQueue();
    };

    // 1. Subscribe FIRST so getShareIntent("") can never emit into an empty listener
    const changeSub = nativeMod.addListener('onChange', (event) => {
      enqueueNativeEvent(event?.value);
    });

    const pullPendingShare = (incomingUrl?: string | null) => {
      try {
        if (Platform.OS === 'android') {
          void nativeMod.getShareIntent?.('');
        } else if (Platform.OS === 'ios' && incomingUrl?.includes('dataUrl=')) {
          void nativeMod.getShareIntent?.(incomingUrl);
        }
      } catch {
        // Ignore transient native read errors
      }
    };

    // 2. Pull cold-start intent immediately AFTER listener is active
    void Linking.getInitialURL()
      .then((initialUrl) => pullPendingShare(initialUrl))
      .catch(() => pullPendingShare(null));

    // 3. Secondary safety pull on Android in case Activity intent settled right after first tick
    const retryTimer =
      Platform.OS === 'android'
        ? setTimeout(() => {
            try {
              const shareKey = getShareExtensionKey();
              if (!nativeMod.hasShareIntent || nativeMod.hasShareIntent(shareKey)) {
                pullPendingShare(null);
              }
            } catch {
              pullPendingShare(null);
            }
          }, 260)
        : null;

    // 4. Re-check on foreground resume (NEVER clear on background/inactive!)
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        pullPendingShare(null);
      }
    });

    // 5. Listen for iOS Share Extension deep links
    const linkingSub = Linking.addEventListener('url', ({ url }) => {
      pullPendingShare(url);
    });

    return () => {
      if (retryTimer) clearTimeout(retryTimer);
      changeSub.remove();
      appStateSub.remove();
      linkingSub.remove();
    };
  }, [drainQueue]);

  // Flush any buffered cold-start shares the instant SQLite hydration finishes
  useEffect(() => {
    if (isHydrated) {
      void drainQueue();
    }
  }, [isHydrated, drainQueue]);

  return null;
}

export function NativeShareBridge({ children }: { children: React.ReactNode }) {
  const enabled = isNativeShareSupported();
  return (
    <>
      {enabled ? <ShareIntentListener /> : null}
      {children}
    </>
  );
}
