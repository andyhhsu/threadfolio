import { Platform } from 'react-native';

export const ENVELOPE_DRAW_RIV = './rive/envelope-draw.riv';

export const RIVE_COMPANION_SRC: Readonly<Record<string, string>> = {
  'christmas-penguin': './rive/companion-penguin.riv',
  'coffee-shiba': './rive/companion-shiba.riv',
};

export function hasRiveCompanion(companionId: string | null | undefined): boolean {
  if (Platform.OS !== 'web' || !companionId) return false;
  return Boolean(RIVE_COMPANION_SRC[companionId]);
}

export function resolveRiveAssetUrl(relativePath: string): string {
  if (typeof window !== 'undefined' && window.location?.href) {
    try {
      return new URL(relativePath, window.location.href).toString();
    } catch {
      return relativePath;
    }
  }
  return relativePath;
}
