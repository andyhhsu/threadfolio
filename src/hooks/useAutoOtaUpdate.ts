import * as Updates from 'expo-updates';
import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { isRecentlyHandlingShare } from '@/src/hooks/shareActivityGuard';
import { useAppStore } from '@/src/store/useAppStore';

const MIN_CHECK_INTERVAL_MS = 3 * 60 * 1000; // Re-check at most once every 3 minutes on foreground resume

/**
 * Automatically checks for, downloads, and applies EAS OTA updates on app launch
 * and foreground resume so users never need to tap "檢查版本更新" manually.
 * If the user is actively typing/editing a post, shows a 1-tap reload toast instead of interrupting.
 */
export function useAutoOtaUpdate(): void {
  const isCheckingRef = useRef(false);
  const lastCheckAtRef = useRef(0);

  useEffect(() => {
    if (Platform.OS === 'web' || !Updates.isEnabled) {
      return;
    }

    const runAutoCheck = async (force: boolean) => {
      if (isCheckingRef.current) return;
      const now = Date.now();
      if (!force && now - lastCheckAtRef.current < MIN_CHECK_INTERVAL_MS) {
        return;
      }

      isCheckingRef.current = true;
      lastCheckAtRef.current = now;
      try {
        const check = await Updates.checkForUpdateAsync();
        if (!check.isAvailable) return;

        const fetched = await Updates.fetchUpdateAsync();
        if (!fetched.isNew) return;

        const state = useAppStore.getState();
        const isUserBusy = Boolean(
          state.editingPost ||
            state.isAddModalOpen ||
            state.quickSavePost ||
            isRecentlyHandlingShare()
        );

        if (isUserBusy) {
          state.showToast({
            message: '已下載最新版，點此立即套用更新',
            actionLabel: '立即重啟',
            onAction: async () => {
              await Updates.reloadAsync();
            },
          });
        } else {
          await Updates.reloadAsync();
        }
      } catch {
        // Silently ignore offline or transient network failures
      } finally {
        isCheckingRef.current = false;
      }
    };

    // Wait 3.5s after cold launch so incoming Share Intents & first paint finish undisturbed
    const bootTimer = setTimeout(() => {
      void runAutoCheck(true);
    }, 3500);

    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void runAutoCheck(false);
      }
    });

    return () => {
      clearTimeout(bootTimer);
      sub.remove();
    };
  }, []);
}
