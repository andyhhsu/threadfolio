/**
 * Cleans boilerplate prefixes/suffixes from Threads OG author titles
 * (e.g. "Threads 上的 Victor Coo（@victorcoo_lvup）" -> "Victor Coo").
 */
export function cleanAuthorDisplayName(
  rawName: string | null | undefined,
  authorHandle?: string | null
): string | null {
  if (!rawName) return null;
  let cleaned = rawName.trim();
  if (!cleaned) return null;

  // Strip localized Threads prefixes ("Threads 上的 ", "Threads上的")
  cleaned = cleaned.replace(/^Threads\s*上的\s*/i, '');

  // Strip English/global Threads suffixes ("on Threads", "• Threads", "| Threads")
  cleaned = cleaned.replace(/\s*(?:on\s+Threads|[•·|—–-]\s*Threads).*$/i, '').trim();

  // Strip trailing handle in full-width or ASCII parentheses: "（@handle）" or "(@handle)"
  cleaned = cleaned.replace(/\s*[（(]\s*@?[A-Za-z0-9._]+\s*[）)]\s*$/g, '').trim();

  // Reject generic boilerplate or empty strings
  const lower = cleaned.toLowerCase();
  if (
    !cleaned ||
    lower === 'threads' ||
    lower.includes('log in') ||
    lower.includes('登入')
  ) {
    return null;
  }

  // If the cleaned name is just "@handle" or identical to handle, return null so UI avoids duplicate lines
  const normalizedHandle = (authorHandle || '').replace(/^@/, '').trim().toLowerCase();
  if (normalizedHandle && cleaned.replace(/^@/, '').toLowerCase() === normalizedHandle) {
    return null;
  }

  return cleaned;
}

/**
 * Extracts a clean 1-character monogram from the sanitized author display name (or handle fallback).
 */
export function getAuthorMonogram(
  rawName: string | null | undefined,
  authorHandle: string
): string {
  const cleaned = cleanAuthorDisplayName(rawName, authorHandle);
  const source = (cleaned || authorHandle || 'T').replace(/^@/, '').trim();
  // Prefer the first letter/digit/CJK character so punctuation/emoji doesn't become the avatar monogram
  const charMatch = source.match(/[\p{L}\p{N}]/u);
  const ch = charMatch ? charMatch[0] : source.slice(0, 1) || 'T';
  return ch.toUpperCase();
}
