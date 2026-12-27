import { extractHashtags, parseThreadsUrl } from '@/src/services/threadsUrl';
import { cleanAuthorDisplayName } from '@/src/utils/authorDisplay';
import { sanitizePostText } from '@/src/utils/postText';

export interface ParsedThreadsMetadata {
  authorHandle: string;
  authorName: string | null;
  authorAvatarUrl: string | null;
  contentText: string;
  thumbnailUrl: string | null;
  suggestedHashtags: string[];
  succeeded: boolean;
}

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export const DEFAULT_WEB_OG_PROXY_BASE =
  (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_THREADS_PROXY_URL
    ? process.env.EXPO_PUBLIC_THREADS_PROXY_URL
    : 'https://threadfolio-og-proxy.aa3764159.workers.dev'
  ).replace(/\/+$/, '');

export function rewriteWebThumbnailUrl(
  thumbnailUrl: string | null,
  proxyBase: string = DEFAULT_WEB_OG_PROXY_BASE
): string | null {
  if (!thumbnailUrl || !proxyBase) return thumbnailUrl;
  try {
    const u = new URL(thumbnailUrl);
    const host = u.hostname.toLowerCase();
    if (
      u.protocol === 'https:' &&
      (host.endsWith('.cdninstagram.com') || host.endsWith('.fbcdn.net'))
    ) {
      return `${proxyBase.replace(/\/+$/, '')}/img?url=${encodeURIComponent(thumbnailUrl)}`;
    }
  } catch {
    // Keep original URL if malformed
  }
  return thumbnailUrl;
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  middot: '·',
  mdash: '—',
  ndash: '–',
  hellip: '…',
};

export function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&([a-zA-Z]+);/g, (full, name: string) => {
      return NAMED_ENTITIES[name.toLowerCase()] ?? full;
    });
}

function extractMetaContent(html: string, attrName: 'property' | 'name', key: string): string | null {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patternA = new RegExp(
    `<meta[^>]*${attrName}=["']${escapedKey}["'][^>]*content=["']([^"']*)["'][^>]*>`,
    'i'
  );
  const patternB = new RegExp(
    `<meta[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${escapedKey}["'][^>]*>`,
    'i'
  );
  const match = html.match(patternA) ?? html.match(patternB);
  if (!match?.[1]) return null;
  return decodeHtmlEntities(match[1]).trim();
}

function cleanAuthorTitle(ogTitle: string | null, fallbackHandle: string): {
  authorName: string | null;
  authorHandle: string;
} {
  if (!ogTitle) {
    return { authorName: null, authorHandle: fallbackHandle };
  }

  // Common Threads formats (English & Chinese, ASCII & full-width parentheses):
  // "Display Name (@handle) on Threads"
  // "Threads 上的 Victor Coo（@victorcoo_lvup）"
  // "@handle on Threads"
  const parenMatch = ogTitle.match(/^(.+?)\s*[（(]@([A-Za-z0-9._]+)[）)]/);
  if (parenMatch) {
    const handle = parenMatch[2].toLowerCase();
    return {
      authorName: cleanAuthorDisplayName(parenMatch[1], handle),
      authorHandle: handle,
    };
  }

  const atOnlyMatch = ogTitle.match(/^@([A-Za-z0-9._]+)/);
  if (atOnlyMatch) {
    return {
      authorName: null,
      authorHandle: atOnlyMatch[1].toLowerCase(),
    };
  }

  return {
    authorName: cleanAuthorDisplayName(ogTitle, fallbackHandle),
    authorHandle: fallbackHandle,
  };
}

function cleanPostDescription(raw: string | null): string {
  if (!raw) return '';
  let text = raw.trim();

  // Strip generic Meta login-wall or site boilerplate
  const lower = text.toLowerCase();
  if (
    lower.startsWith('join threads to share ideas') ||
    lower.startsWith('say more with threads') ||
    lower.includes('log in to see photos, videos')
  ) {
    return '';
  }

  // Threads OG descriptions sometimes include leading metrics like "1.2K likes • 45 replies — "
  text = text.replace(
    /^(?:\d+(?:[.,]\d+)?[KMB]?\s+(?:likes?|replies|reposts?|views?)\s*[•·,]\s*)*\d+(?:[.,]\d+)?[KMB]?\s+(?:likes?|replies|reposts?|views?)\s*[•·—–-]\s*/i,
    ''
  );

  return sanitizePostText(text);
}

function isPlaceholderImage(url: string | null): boolean {
  if (!url) return true;
  const lower = url.toLowerCase();
  // Filter generic Threads favicon/app logo fallbacks when there is no post media
  return (
    lower.includes('threads_logo') ||
    lower.includes('rsrc.php') ||
    lower.endsWith('.ico')
  );
}

export function extractThreadsMetadataFromHtml(
  html: string,
  fallbackHandle: string
): ParsedThreadsMetadata {
  const ogTitle =
    extractMetaContent(html, 'property', 'og:title') ??
    extractMetaContent(html, 'name', 'twitter:title');
  const ogDescription =
    extractMetaContent(html, 'property', 'og:description') ??
    extractMetaContent(html, 'name', 'twitter:description') ??
    extractMetaContent(html, 'name', 'description');
  const ogImage =
    extractMetaContent(html, 'property', 'og:image') ??
    extractMetaContent(html, 'name', 'twitter:image');

  const { authorName, authorHandle } = cleanAuthorTitle(ogTitle, fallbackHandle);
  let contentText = cleanPostDescription(ogDescription);

  // Try JSON-LD fallback if OG description was empty
  if (!contentText) {
    const jsonLdMatches = html.matchAll(
      /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
    );
    for (const match of jsonLdMatches) {
      try {
        const parsed = JSON.parse(match[1]);
        const candidate =
          parsed?.articleBody ?? parsed?.text ?? parsed?.description ?? '';
        if (typeof candidate === 'string' && candidate.trim().length > 0) {
          contentText = sanitizePostText(decodeHtmlEntities(candidate.trim()));
          break;
        }
      } catch {
        // Ignore malformed JSON-LD block
      }
    }
  }

  const thumbnailUrl = ogImage && !isPlaceholderImage(ogImage) ? ogImage : null;
  const suggestedHashtags = extractHashtags(contentText);
  const succeeded = Boolean(contentText || thumbnailUrl || authorName);

  return {
    authorHandle,
    authorName,
    authorAvatarUrl: null,
    contentText,
    thumbnailUrl,
    suggestedHashtags,
    succeeded,
  };
}

async function fetchHtmlWithTimeout(
  url: string,
  fetchFn: FetchLike,
  timeoutMs = 6500
): Promise<{ html: string; finalUrl: string } | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchFn(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-TW,zh;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    });
    if (!response.ok) return null;
    const html = await response.text();
    return { html, finalUrl: response.url || url };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchViaStatelessProxy(
  targetUrl: string,
  proxyBase: string,
  fetchFn: FetchLike,
  timeoutMs = 6500
): Promise<{ html: string; finalUrl: string } | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const endpoint = `${proxyBase.replace(/\/+$/, '')}/og?url=${encodeURIComponent(targetUrl)}`;
    const response = await fetchFn(endpoint, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as {
      ok?: boolean;
      html?: string;
      finalUrl?: string;
    };
    if (!payload?.ok || typeof payload.html !== 'string') return null;
    return {
      html: payload.html,
      finalUrl: typeof payload.finalUrl === 'string' && payload.finalUrl ? payload.finalUrl : targetUrl,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches lightweight Threads metadata:
 * - On Android / iOS native: fetches directly on-device without a backend proxy.
 * - On Web PWA (where browser CORS blocks threads.net/threads.com): routes through
 *   ThreadFolio's stateless zero-storage Cloudflare Worker.
 */
export async function fetchThreadsMetadata(
  rawUrl: string,
  options?: {
    fetchFn?: FetchLike;
    timeoutMs?: number;
    useWebProxy?: boolean;
    webProxyBase?: string;
  }
): Promise<ParsedThreadsMetadata> {
  const parsed = parseThreadsUrl(rawUrl);
  const fallbackHandle = parsed?.authorHandle ?? 'threads';
  const fetchFn: FetchLike = options?.fetchFn ?? fetch;
  const timeoutMs = options?.timeoutMs ?? 6500;
  const isBrowserWeb =
    typeof window !== 'undefined' && typeof window.document !== 'undefined';
  const useWebProxy = options?.useWebProxy ?? isBrowserWeb;
  const proxyBase = options?.webProxyBase ?? DEFAULT_WEB_OG_PROXY_BASE;

  if (!parsed) {
    return {
      authorHandle: fallbackHandle,
      authorName: null,
      authorAvatarUrl: null,
      contentText: '',
      thumbnailUrl: null,
      suggestedHashtags: [],
      succeeded: false,
    };
  }

  const candidates = [parsed.canonicalUrl, parsed.alternateUrl];
  for (const targetUrl of candidates) {
    const fetched = useWebProxy
      ? await fetchViaStatelessProxy(targetUrl, proxyBase, fetchFn, timeoutMs)
      : await fetchHtmlWithTimeout(targetUrl, fetchFn, timeoutMs);
    if (!fetched) continue;

    // If a /share/... or /t/... URL redirected to /@real_author/post/..., recover the real handle
    const redirected = parseThreadsUrl(fetched.finalUrl);
    const resolvedFallbackHandle =
      redirected && redirected.authorHandle !== 'threads'
        ? redirected.authorHandle
        : fallbackHandle;

    const metadata = extractThreadsMetadataFromHtml(fetched.html, resolvedFallbackHandle);
    if (metadata.succeeded) {
      return useWebProxy
        ? {
            ...metadata,
            thumbnailUrl: rewriteWebThumbnailUrl(metadata.thumbnailUrl, proxyBase),
          }
        : metadata;
    }
  }

  return {
    authorHandle: fallbackHandle,
    authorName: null,
    authorAvatarUrl: null,
    contentText: '',
    thumbnailUrl: null,
    suggestedHashtags: [],
    succeeded: false,
  };
}
