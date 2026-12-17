import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
let swRegistered = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

export function initWebPwaRuntime(): void {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;

  if (!swRegistered && 'serviceWorker' in navigator) {
    swRegistered = true;
    const register = () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Silently ignore SW registration errors in dev or restricted contexts
      });
    };
    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register, { once: true });
    }
  }

  const w = window as unknown as { __cuijianPwaBound?: boolean };
  if (!w.__cuijianPwaBound) {
    w.__cuijianPwaBound = true;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e as BeforeInstallPromptEvent;
      notifyListeners();
    });
    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      notifyListeners();
    });
  }
}

export function usePwaInstall() {
  const [, setTick] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    initWebPwaRuntime();
    const handler = () => setTick((t) => t + 1);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  const isWeb = Platform.OS === 'web';
  const isStandalone =
    isWeb &&
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)')?.matches === true ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true);

  const isIosSafari =
    isWeb &&
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !/CriOS|FxiOS/.test(navigator.userAgent);

  const canPromptInstall = isWeb && !isStandalone && deferredInstallPrompt !== null;

  const triggerInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredInstallPrompt) return 'unavailable';
    try {
      await deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        deferredInstallPrompt = null;
        notifyListeners();
      }
      return choice.outcome;
    } catch {
      return 'unavailable';
    }
  }, []);

  return {
    isWeb,
    isStandalone,
    isIosSafari,
    canPromptInstall,
    triggerInstall,
  };
}
