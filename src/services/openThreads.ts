import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import type { OpenLinkBehavior } from '@/src/types/models';

/**
 * Opens the original Threads post.
 * Default behavior opens the Universal Link directly (which launches the Threads app on iOS/Android),
 * falling back smoothly to the in-app browser if unavailable.
 */
export async function openThreadsPost(
  url: string,
  behavior: OpenLinkBehavior = 'threads_app'
): Promise<void> {
  if (!url) return;

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
    return;
  }

  if (behavior === 'in_app_browser') {
    await WebBrowser.openBrowserAsync(url, {
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.AUTOMATIC,
    });
    return;
  }

  try {
    await Linking.openURL(url);
  } catch {
    await WebBrowser.openBrowserAsync(url);
  }
}
