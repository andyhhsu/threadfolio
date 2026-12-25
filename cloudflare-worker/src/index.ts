/**
 * Stateless, zero-storage OpenGraph forwarder for ThreadFolio (脆箋) Web PWA.
 *
 * Security & Privacy Guarantees:
 * - Strictly allowlists public Threads post hosts (threads.net / threads.com) for `/og`
 *   and Meta image CDNs (*.cdninstagram.com / *.fbcdn.net) for `/img`.
 * - Never stores, persists, or logs user URLs, IP addresses, or post text.
 * - Streams HTML up to 256 KB (stopping early at `</head>`) and streams images directly
 *   without buffering unbounded bodies in Worker memory.
 */

const ALLOWED_THREADS_HOSTS = new Set([
  'threads.net',
  'www.threads.net',
  'threads.com',
  'www.threads.com',
]);

const ALLOWED_ORIGIN_EXACT = new Set([
  'https://andyhhsu.github.io',
]);

const MAX_HTML_BYTES = 262_144; // 256 KB cap for <head> + JSON-LD extraction
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB cap

function resolveCorsOrigin(requestOrigin: string | null): string {
  if (!requestOrigin) return 'https://andyhhsu.github.io';
  if (ALLOWED_ORIGIN_EXACT.has(requestOrigin)) return requestOrigin;
  try {
    const parsed = new URL(requestOrigin);
    if (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1'
    ) {
      return requestOrigin;
    }
  } catch {
    // Ignore malformed Origin header
  }
  return 'https://andyhhsu.github.io';
}

function buildCorsHeaders(request: Request): Record<string, string> {
  const origin = resolveCorsOrigin(request.headers.get('Origin'));
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Accept, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function isAllowedImageHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower.endsWith('.cdninstagram.com') ||
    lower.endsWith('.fbcdn.net')
  );
}

async function readBoundedHeadHtml(response: Response, maxBytes: number): Promise<string> {
  if (!response.body) return '';
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: false });
  const chunks: string[] = [];
  let totalBytes = 0;

  try {
    while (totalBytes < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      const remaining = maxBytes - totalBytes;
      const slice = value.byteLength > remaining ? value.subarray(0, remaining) : value;
      totalBytes += slice.byteLength;
      const decoded = decoder.decode(slice, { stream: true });
      chunks.push(decoded);

      // Stop reading as soon as </head> is reached if no JSON-LD is needed beyond head
      if (decoded.toLowerCase().includes('</head>') && totalBytes >= 32_768) {
        await reader.cancel();
        break;
      }
    }
    if (totalBytes >= maxBytes) {
      await reader.cancel();
    }
  } finally {
    reader.releaseLock();
  }

  chunks.push(decoder.decode());
  return chunks.join('');
}

async function handleOgFetch(targetRaw: string, cors: Record<string, string>): Promise<Response> {
  let target: URL;
  try {
    target = new URL(targetRaw);
  } catch {
    return Response.json(
      { ok: false, error: 'Invalid URL' },
      { status: 400, headers: cors }
    );
  }

  if (target.protocol !== 'https:' || !ALLOWED_THREADS_HOSTS.has(target.hostname.toLowerCase())) {
    return Response.json(
      { ok: false, error: 'Host not permitted' },
      { status: 403, headers: cors }
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const upstream = await fetch(target.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-TW,zh;q=0.9,en-US;q=0.8,en;q=0.7',
        'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
      },
    });

    if (!upstream.ok) {
      return Response.json(
        { ok: false, status: upstream.status },
        { status: 502, headers: cors }
      );
    }

    const html = await readBoundedHeadHtml(upstream, MAX_HTML_BYTES);
    return Response.json(
      {
        ok: true,
        html,
        finalUrl: upstream.url || target.toString(),
      },
      {
        status: 200,
        headers: {
          ...cors,
          'Cache-Control': 'public, max-age=1800',
        },
      }
    );
  } catch {
    console.error(JSON.stringify({ event: 'og_upstream_timeout_or_error' }));
    return Response.json(
      { ok: false, error: 'Upstream fetch failed' },
      { status: 504, headers: cors }
    );
  } finally {
    clearTimeout(timer);
  }
}

async function handleImageStream(targetRaw: string, cors: Record<string, string>): Promise<Response> {
  let target: URL;
  try {
    target = new URL(targetRaw);
  } catch {
    return new Response('Invalid image URL', { status: 400, headers: cors });
  }

  if (target.protocol !== 'https:' || !isAllowedImageHost(target.hostname)) {
    return new Response('Image host not permitted', { status: 403, headers: cors });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const upstream = await fetch(target.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
      },
    });

    if (!upstream.ok || !upstream.body) {
      return new Response('Upstream image unavailable', { status: 502, headers: cors });
    }

    const contentType = upstream.headers.get('content-type') ?? '';
    if (!contentType.toLowerCase().startsWith('image/')) {
      await upstream.body.cancel();
      return new Response('Unsupported media type', { status: 415, headers: cors });
    }

    const contentLength = Number.parseInt(upstream.headers.get('content-length') ?? '0', 10);
    if (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_BYTES) {
      await upstream.body.cancel();
      return new Response('Image exceeds maximum size', { status: 413, headers: cors });
    }

    // Stream response body directly without buffering in Worker memory
    return new Response(upstream.body, {
      status: 200,
      headers: {
        ...cors,
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
        'Cross-Origin-Resource-Policy': 'cross-origin',
      },
    });
  } catch {
    console.error(JSON.stringify({ event: 'img_upstream_timeout_or_error' }));
    return new Response('Upstream image timeout', { status: 504, headers: cors });
  } finally {
    clearTimeout(timer);
  }
}

export default {
  async fetch(request: Request): Promise<Response> {
    const cors = buildCorsHeaders(request);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    if (request.method !== 'GET') {
      return Response.json(
        { ok: false, error: 'Method not allowed' },
        { status: 405, headers: cors }
      );
    }

    try {
      const reqUrl = new URL(request.url);

      if (reqUrl.pathname === '/health') {
        return Response.json(
          { ok: true, service: 'threadfolio-og-proxy' },
          { status: 200, headers: cors }
        );
      }

      if (reqUrl.pathname === '/og') {
        const targetRaw = reqUrl.searchParams.get('url') ?? '';
        if (!targetRaw) {
          return Response.json(
            { ok: false, error: 'Missing url query parameter' },
            { status: 400, headers: cors }
          );
        }
        return await handleOgFetch(targetRaw, cors);
      }

      if (reqUrl.pathname === '/img') {
        const targetRaw = reqUrl.searchParams.get('url') ?? '';
        if (!targetRaw) {
          return new Response('Missing url query parameter', { status: 400, headers: cors });
        }
        return await handleImageStream(targetRaw, cors);
      }

      return Response.json(
        { ok: false, error: 'Not found' },
        { status: 404, headers: cors }
      );
    } catch {
      console.error(JSON.stringify({ event: 'worker_unhandled_exception' }));
      return Response.json(
        { ok: false, error: 'Internal server error' },
        { status: 500, headers: cors }
      );
    }
  },
};
