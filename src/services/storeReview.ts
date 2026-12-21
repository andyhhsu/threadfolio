export const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.threadfolio.app';

const isWebOrNode =
  (typeof window !== 'undefined' && typeof document !== 'undefined') ||
  typeof navigator === 'undefined' ||
  navigator.product !== 'ReactNative';

/**
 * Gently triggers the native OS in-app review prompt (Google Play In-App Review / iOS SKStoreReviewController).
 * Completely safe no-op on Web, Node (Vitest), or older native binaries lacking the module.
 */
export async function requestGentleStoreReview(): Promise<boolean> {
  if (isWebOrNode) return false;
  try {
    const StoreReview = await import('expo-store-review');
    const available = await StoreReview.isAvailableAsync();
    if (!available) return false;
    await StoreReview.requestReview();
    return true;
  } catch {
    return false;
  }
}

/**
 * Explicit user-initiated rating action from Settings:
 * tries native in-app review first, then falls back to opening the Google Play Store listing.
 */
export async function openStoreRatingPage(): Promise<'in_app' | 'store_url' | 'failed'> {
  if (!isWebOrNode) {
    try {
      const StoreReview = await import('expo-store-review');
      const available = await StoreReview.isAvailableAsync();
      if (available) {
        await StoreReview.requestReview();
        return 'in_app';
      }
    } catch {
      // Fall through to opening the store URL directly
    }
  }

  try {
    if (typeof window !== 'undefined' && typeof window.open === 'function') {
      window.open(PLAY_STORE_URL, '_blank', 'noopener,noreferrer');
      return 'store_url';
    }
    const Linking = await import('expo-linking');
    await Linking.openURL(PLAY_STORE_URL);
    return 'store_url';
  } catch {
    return 'failed';
  }
}
