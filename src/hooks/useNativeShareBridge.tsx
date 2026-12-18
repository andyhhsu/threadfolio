import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { ShareIntentProvider, useShareIntentContext } from 'expo-share-intent';
import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { pickThreadsPayloadFromCandidates } from '@/src/services/threadsUrl';
import { useAppStore } from '@/src/store/useAppStore';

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
  const lastHandledRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isHydrated || !hasShareIntent) return;

    const candidates = [
      shareIntent.text,
      shareIntent.webUrl,
      shareIntent.meta?.title,
    ];
    const matchedPayload = pickThreadsPayloadFromCandidates(candidates);
    const fallbackRaw = candidates.filter(Boolean).join(' ').trim();
    const rawPayload = matchedPayload || fallbackRaw;

    if (!rawPayload || rawPayload === lastHandledRef.current) {
      resetShareIntent();
      return;
    }

    lastHandledRef.current = rawPayload;

    void (async () => {
      router.navigate('/(tabs)');
      const result = await captureThreadsUrl(rawPayload, 'share');
      if (!result.ok) {
        const preview =
          rawPayload.length > 36 ? `${rawPayload.slice(0, 36)}…` : rawPayload;
        showToast({
          message: `未識別為 Threads 連結（${preview}）`,
          actionLabel: '檢視內容',
          onAction: () => openAddModalWithText(rawPayload),
        });
      }
      resetShareIntent();
      setTimeout(() => {
        lastHandledRef.current = null;
      }, 1500);
    })();
  }, [
    isHydrated,
    hasShareIntent,
    shareIntent,
    captureThreadsUrl,
    resetShareIntent,
    showToast,
    openAddModalWithText,
  ]);

  return null;
}

export function NativeShareBridge({ children }: { children: React.ReactNode }) {
  const enabled = isNativeShareSupported();
  if (!enabled) {
    return <>{children}</>;
  }

  return (
    <ShareIntentProvider
      options={{
        debug: false,
        resetOnBackground: true,
        disabled: false,
      }}
    >
      <ShareIntentListener />
      {children}
    </ShareIntentProvider>
  );
}
