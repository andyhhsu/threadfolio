import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { ShareIntentProvider, useShareIntentContext } from 'expo-share-intent';
import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import {
  parseThreadsUrl,
  pickThreadsPayloadFromCandidates,
} from '@/src/services/threadsUrl';
import { useAppStore } from '@/src/store/useAppStore';

const SHARE_INTENT_OPTIONS = {
  debug: false,
  resetOnBackground: true,
  disabled: false,
} as const;

const SHARE_DEDUPE_WINDOW_MS = 6000;

function isNativeShareSupported(): boolean {
  if (Platform.OS === 'web') return false;
  // Expo Go does not include custom native share extension binaries
  if (Constants.appOwnership === 'expo') return false;
  return true;
}

function ShareIntentListener() {
  const router = useRouter();
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntentContext();
  const isHydrated = useAppStore((s) => s.isHydrated);
  const captureThreadsUrl = useAppStore((s) => s.captureThreadsUrl);
  const showToast = useAppStore((s) => s.showToast);
  const openAddModalWithText = useAppStore((s) => s.openAddModalWithText);

  // Store callbacks in refs so re-renders never re-trigger the share-intent effect
  const resetRef = useRef(resetShareIntent);
  resetRef.current = resetShareIntent;
  const routerRef = useRef(router);
  routerRef.current = router;
  const captureRef = useRef(captureThreadsUrl);
  captureRef.current = captureThreadsUrl;
  const toastRef = useRef(showToast);
  toastRef.current = showToast;
  const openAddRef = useRef(openAddModalWithText);
  openAddRef.current = openAddModalWithText;

  // Deduplicate by canonical URL across a 6s window to absorb Android double-intent delivery
  const recentHandledRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    if (!isHydrated || !hasShareIntent) return;

    const candidates = [
      shareIntent.webUrl,
      shareIntent.text,
      shareIntent.meta?.title,
    ];
    const matchedPayload = pickThreadsPayloadFromCandidates(candidates);
    const fallbackRaw = candidates.filter(Boolean).join(' ').trim();
    const rawPayload = matchedPayload || fallbackRaw;

    // Immediately clear native + JS share intent synchronously so AppState changes or re-renders
    // cannot re-deliver the same Android ACTION_SEND intent twice.
    resetRef.current(true);

    if (!rawPayload) {
      return;
    }

    const parsed = parseThreadsUrl(rawPayload);
    const dedupeKey = parsed?.canonicalUrl ?? rawPayload;
    const now = Date.now();
    const prevAt = recentHandledRef.current.get(dedupeKey);
    if (prevAt && now - prevAt < SHARE_DEDUPE_WINDOW_MS) {
      return;
    }
    recentHandledRef.current.set(dedupeKey, now);

    // Prune stale keys periodically
    if (recentHandledRef.current.size > 30) {
      for (const [k, ts] of recentHandledRef.current.entries()) {
        if (now - ts >= SHARE_DEDUPE_WINDOW_MS) {
          recentHandledRef.current.delete(k);
        }
      }
    }

    void (async () => {
      routerRef.current.navigate('/(tabs)');
      const result = await captureRef.current(rawPayload, 'share');
      if (!result.ok) {
        const preview =
          rawPayload.length > 36 ? `${rawPayload.slice(0, 36)}…` : rawPayload;
        toastRef.current({
          message: `未識別為 Threads 連結（${preview}）`,
          actionLabel: '檢視內容',
          onAction: () => openAddRef.current(rawPayload),
        });
      }
    })();
  }, [isHydrated, hasShareIntent, shareIntent]);

  return null;
}

export function NativeShareBridge({ children }: { children: React.ReactNode }) {
  const enabled = isNativeShareSupported();
  if (!enabled) {
    return <>{children}</>;
  }

  return (
    <ShareIntentProvider options={SHARE_INTENT_OPTIONS}>
      <ShareIntentListener />
      {children}
    </ShareIntentProvider>
  );
}
