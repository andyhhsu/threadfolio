import * as Clipboard from 'expo-clipboard';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { useAppStore } from '@/src/store/useAppStore';

/**
 * Watches app foreground transitions on iOS & Android to detect newly copied Threads URLs.
 * On Web, browsers gate silent clipboard reads behind explicit user gesture permissions,
 * so we skip background polling on Web and provide the explicit "貼上剪貼簿" button instead.
 */
export function useClipboardWatcher() {
  const isHydrated = useAppStore((s) => s.isHydrated);
  const clipboardAutoDetect = useAppStore((s) => s.preferences.clipboardAutoDetect);
  const evaluateClipboardText = useAppStore((s) => s.evaluateClipboardText);

  useEffect(() => {
    if (!isHydrated || !clipboardAutoDetect || Platform.OS === 'web') {
      return;
    }

    const inspectClipboard = async () => {
      try {
        const hasText = await Clipboard.hasStringAsync();
        if (!hasText) return;
        const text = await Clipboard.getStringAsync();
        if (text) {
          await evaluateClipboardText(text);
        }
      } catch {
        // Silently ignore OS clipboard restrictions
      }
    };

    void inspectClipboard();

    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void inspectClipboard();
      }
    });

    return () => {
      sub.remove();
    };
  }, [isHydrated, clipboardAutoDetect, evaluateClipboardText]);
}
