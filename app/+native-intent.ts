import { getShareExtensionKey } from 'expo-share-intent';

/**
 * Intercepts OS share extension deep links and routes directly to the main feed
 * so the 3-second floating QuickSaveBar appears seamlessly without a jarring transition screen.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    const shareKey = getShareExtensionKey();
    if (path && shareKey && path.includes(shareKey)) {
      return '/';
    }
  } catch {
    // Fallback cleanly when share module is unavailable (e.g. Expo Go / Web)
  }
  return path;
}
