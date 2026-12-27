export interface ParsedThreadsUrl {
  originalUrl: string;
  canonicalUrl: string;
  alternateUrl: string;
  authorHandle: string;
  postCode: string | null;
}

const URL_EXTRACT_REGEX =
  /(?:https?:\/\/)?(?:[a-z0-9-]+\.)*threads\.(?:net|com)\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+/gi;

const TRACKING_PARAMS = new Set([
  'xmt',
  'slof',
  'igshid',
  'igsh',
  'fbclid',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  's',
]);

function isThreadsHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === 'threads.net' ||
    host.endsWith('.threads.net') ||
    host === 'threads.com' ||
    host.endsWith('.threads.com')
  );
}

function scoreThreadsUrlSpecificity(candidate: string): number {
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return -1;
  }
  if (!isThreadsHostname(url.hostname)) return -1;
  const segments = url.pathname
    .split('/')
    .map((s) => decodeURIComponent(s).trim())
    .filter(Boolean);
  if (segments.length === 0) return 0;
  if (segments[0].startsWith('@') && segments[1] === 'post' && segments[2]) return 100;
  if (segments[0] === 't' && segments[1]) return 90;
  if (segments[0] === 'share' && segments.length >= 2) return 85;
  if ((segments[0] === 'post' || segments[0] === 'p') && segments[1]) return 80;
  if (segments[0].startsWith('@')) return 10;
  return 40;
}

/**
 * Extracts the most specific valid Threads URL from raw text (e.g., Share Sheet text or clipboard).
 * Prefers actual post URLs (/@user/post/CODE, /t/CODE, /share/...) over bare profile links (/@user).
 */
export function extractThreadsUrlFromText(input: string): string | null {
  if (!input) return null;
  const trimmed = input.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
  const matches = Array.from(trimmed.matchAll(URL_EXTRACT_REGEX));
  if (matches.length === 0) return null;

  let bestUrl: string | null = null;
  let bestScore = -1;

  for (const m of matches) {
    let candidate = m[0].replace(/[),.;!?。，！？、」』）】]+$/u, '');
    if (!/^https?:\/\//i.test(candidate)) {
      candidate = `https://${candidate}`;
    }
    const score = scoreThreadsUrlSpecificity(candidate);
    if (score > bestScore) {
      bestScore = score;
      bestUrl = candidate;
    }
  }

  return bestScore > 0 ? bestUrl : null;
}

/**
 * Parses and canonicalizes any Threads URL.
 * Supports:
 * - https://www.threads.net/@username/post/CODE?xmt=...
 * - https://www.threads.com/@username/post/CODE/media
 * - https://www.threads.com/share/CODE or /share/p/CODE
 * - https://threads.net/t/CODE
 * - https://www.threads.com/post/CODE
 * - https://threads.com/@username
 * - Any future path on *.threads.net or *.threads.com (graceful fallback)
 */
export function parseThreadsUrl(rawInput: string): ParsedThreadsUrl | null {
  const extracted = extractThreadsUrlFromText(rawInput);
  if (!extracted) return null;

  let url: URL;
  try {
    url = new URL(extracted);
  } catch {
    return null;
  }

  if (!isThreadsHostname(url.hostname)) {
    return null;
  }

  const segments = url.pathname
    .split('/')
    .map((s) => decodeURIComponent(s).trim())
    .filter(Boolean);

  if (segments.length === 0) {
    return null;
  }

  // Pattern 1: /@username/post/POST_CODE(/media...)
  if (segments[0].startsWith('@') && segments[1] === 'post' && segments[2]) {
    const authorHandle = segments[0].replace(/^@+/, '').toLowerCase();
    const postCode = segments[2];
    return {
      originalUrl: extracted,
      canonicalUrl: `https://www.threads.net/@${authorHandle}/post/${postCode}`,
      alternateUrl: `https://www.threads.com/@${authorHandle}/post/${postCode}`,
      authorHandle,
      postCode,
    };
  }

  // Pattern 2: /t/POST_CODE (short link without username)
  if (segments[0] === 't' && segments[1]) {
    const postCode = segments[1];
    return {
      originalUrl: extracted,
      canonicalUrl: `https://www.threads.net/t/${postCode}`,
      alternateUrl: `https://www.threads.com/t/${postCode}`,
      authorHandle: 'threads',
      postCode,
    };
  }

  // Pattern 3: /share/... (mobile share sheet short link, e.g., /share/ABC or /share/p/ABC)
  if (segments[0] === 'share' && segments.length >= 2) {
    const cleanPath = segments.join('/');
    const postCode = segments[segments.length - 1] ?? null;
    return {
      originalUrl: extracted,
      canonicalUrl: `https://www.threads.com/${cleanPath}`,
      alternateUrl: `https://www.threads.net/${cleanPath}`,
      authorHandle: 'threads',
      postCode,
    };
  }

  // Pattern 4: /post/POST_CODE or /p/POST_CODE
  if ((segments[0] === 'post' || segments[0] === 'p') && segments[1]) {
    const postCode = segments[1];
    return {
      originalUrl: extracted,
      canonicalUrl: `https://www.threads.com/${segments[0]}/${postCode}`,
      alternateUrl: `https://www.threads.net/${segments[0]}/${postCode}`,
      authorHandle: 'threads',
      postCode,
    };
  }

  // Pattern 5: /@username (profile link fallback)
  if (segments[0].startsWith('@')) {
    const authorHandle = segments[0].replace(/^@+/, '').toLowerCase();
    return {
      originalUrl: extracted,
      canonicalUrl: `https://www.threads.net/@${authorHandle}`,
      alternateUrl: `https://www.threads.com/@${authorHandle}`,
      authorHandle,
      postCode: null,
    };
  }

  // Pattern 6: Generic fallback for any other valid Threads path so new Meta URL formats never get rejected
  const cleanedSearch = new URLSearchParams();
  url.searchParams.forEach((value, key) => {
    if (!TRACKING_PARAMS.has(key.toLowerCase())) {
      cleanedSearch.set(key, value);
    }
  });
  const querySuffix = cleanedSearch.toString() ? `?${cleanedSearch.toString()}` : '';
  const cleanPath = `/${segments.join('/')}`;
  return {
    originalUrl: extracted,
    canonicalUrl: `https://www.threads.com${cleanPath}${querySuffix}`,
    alternateUrl: `https://www.threads.net${cleanPath}${querySuffix}`,
    authorHandle: 'threads',
    postCode: segments[segments.length - 1] ?? null,
  };
}

/**
 * Checks whether a string contains a valid Threads URL.
 */
export function isThreadsUrl(input: string): boolean {
  return parseThreadsUrl(input) !== null;
}

/**
 * Picks the highest-specificity Threads URL payload across multiple share intent fields
 * (so a /post/CODE URL always beats a bare /@username profile URL).
 */
export function pickThreadsPayloadFromCandidates(
  candidates: Array<string | null | undefined>
): string | null {
  let bestCandidate: string | null = null;
  let bestScore = -1;

  for (const item of candidates) {
    if (!item) continue;
    const extracted = extractThreadsUrlFromText(item);
    if (!extracted) continue;
    const score = scoreThreadsUrlSpecificity(extracted);
    if (score > bestScore) {
      bestScore = score;
      bestCandidate = extracted;
    }
  }
  if (bestCandidate) return bestCandidate;

  const combined = candidates.filter(Boolean).join('\n').trim();
  if (combined) {
    const extracted = extractThreadsUrlFromText(combined);
    if (extracted) return extracted;
  }
  return null;
}

/**
 * Extracts clean unique hashtags from Threads post text.
 * Supports Traditional/Simplified Chinese, Japanese, Korean, English, numbers, and underscores.
 */
export function extractHashtags(text: string): string[] {
  if (!text) return [];
  const regex = /(?:^|[\s\u3000(（[【「『。，、！？；：.,!?;:—–-])#([\p{L}\p{N}_]{1,32})/gu;
  const seen = new Set<string>();
  const results: string[] = [];

  for (const match of text.matchAll(regex)) {
    const raw = match[1]?.trim();
    if (!raw) continue;
    if (/^\d{1,2}$/.test(raw)) continue;
    const key = raw.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      results.push(raw);
    }
  }

  return results.slice(0, 8);
}

/**
 * Generates a short human-readable relative time label in Traditional Chinese.
 */
export function formatRelativeTimeZh(timestamp: number, now = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (diffSec < 60) return '剛剛';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} 分鐘前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} 小時前`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} 天前`;
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const currentYear = new Date(now).getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if (year === currentYear) {
    return `${month}月${day}日`;
  }
  return `${year}/${month}/${day}`;
}
