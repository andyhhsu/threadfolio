/**
 * Removes Unicode Object Replacement Characters (\uFFFC, rendered as dotted [OBJ] boxes on Android/iOS
 * when Threads posts contain embedded media/cards) and stray BOM characters while preserving
 * intentional line breaks and compound emoji ZWJ sequences.
 */
export function sanitizePostText(raw: string | null | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/\uFFFC/g, '')
    .replace(/\uFEFF/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
