import { describe, expect, it } from 'vitest';
import {
  decodeHtmlEntities,
  extractThreadsMetadataFromHtml,
  fetchThreadsMetadata,
  rewriteWebThumbnailUrl,
} from '@/src/services/threadsParser';

describe('threadsParser', () => {
  it('decodes named and numeric HTML entities including Chinese and emoji', () => {
    const raw = '咖啡 &amp; 甜點 &#x2615; &#21488;&#21271; &mdash; 超推';
    expect(decodeHtmlEntities(raw)).toBe('咖啡 & 甜點 ☕ 台北 — 超推');
  });

  it('extracts OpenGraph metadata, strips metric prefix, and collects hashtags', () => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <meta property="og:title" content="林森設計筆記 (@ui.craft.studio) on Threads" />
          <meta property="og:description" content="1.2K likes • 42 replies — 減少一次不必要跳轉就是流暢感的關鍵。#設計靈感 #UX思考" />
          <meta property="og:image" content="https://cdn.example.com/post-thumb.jpg" />
        </head>
        <body></body>
      </html>
    `;

    const result = extractThreadsMetadataFromHtml(html, 'fallback');
    expect(result.succeeded).toBe(true);
    expect(result.authorName).toBe('林森設計筆記');
    expect(result.authorHandle).toBe('ui.craft.studio');
    expect(result.contentText).toBe(
      '減少一次不必要跳轉就是流暢感的關鍵。#設計靈感 #UX思考'
    );
    expect(result.thumbnailUrl).toBe('https://cdn.example.com/post-thumb.jpg');
    expect(result.suggestedHashtags).toEqual(['設計靈感', 'UX思考']);
  });

  it('falls back to alternate domain when primary domain returns login wall', async () => {
    const calledUrls: string[] = [];
    const mockFetch = async (url: string): Promise<Response> => {
      calledUrls.push(url);
      if (url.includes('threads.net')) {
        return new Response(
          '<html><head><meta property="og:description" content="Join Threads to share ideas" /></head></html>',
          { status: 200 }
        );
      }
      return new Response(
        '<html><head><meta property="og:title" content="小美 (@mei.notes) on Threads" /><meta property="og:description" content="京都鴨川清晨太美了 #京都" /></head></html>',
        { status: 200 }
      );
    };

    const result = await fetchThreadsMetadata(
      'https://www.threads.net/@mei.notes/post/AbC123',
      { fetchFn: mockFetch }
    );

    expect(calledUrls).toHaveLength(2);
    expect(calledUrls[0]).toContain('threads.net');
    expect(calledUrls[1]).toContain('threads.com');
    expect(result.succeeded).toBe(true);
    expect(result.authorName).toBe('小美');
    expect(result.contentText).toBe('京都鴨川清晨太美了 #京都');
    expect(result.suggestedHashtags).toEqual(['京都']);
  });

  it('degrades gracefully without throwing when network fails', async () => {
    const mockFetch = async (): Promise<Response> => {
      throw new Error('Network offline');
    };

    const result = await fetchThreadsMetadata(
      'https://www.threads.net/@offline.user/post/Off999',
      { fetchFn: mockFetch }
    );

    expect(result.succeeded).toBe(false);
    expect(result.authorHandle).toBe('offline.user');
    expect(result.contentText).toBe('');
  });

  it('fetches via stateless Cloudflare Worker proxy on Web and rewrites Instagram CDN thumbnails', async () => {
    const calledEndpoints: string[] = [];
    const mockFetch = async (url: string): Promise<Response> => {
      calledEndpoints.push(url);
      return new Response(
        JSON.stringify({
          ok: true,
          finalUrl: 'https://www.threads.net/@web.reader/post/Web777',
          html: '<html><head><meta property="og:title" content="Threads 上的 阿哲（@web.reader）" /><meta property="og:description" content="網頁版貼上連結也能秒抓內文 #PWA" /><meta property="og:image" content="https://scontent-tpe1-1.cdninstagram.com/v/t51.2885-15/cover.jpg" /></head></html>',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const result = await fetchThreadsMetadata(
      'https://www.threads.com/@web.reader/post/Web777',
      {
        fetchFn: mockFetch,
        useWebProxy: true,
        webProxyBase: 'https://proxy.example.workers.dev',
      }
    );

    expect(calledEndpoints[0]).toContain('https://proxy.example.workers.dev/og?url=');
    expect(result.succeeded).toBe(true);
    expect(result.authorName).toBe('阿哲');
    expect(result.authorHandle).toBe('web.reader');
    expect(result.contentText).toBe('網頁版貼上連結也能秒抓內文 #PWA');
    expect(result.suggestedHashtags).toEqual(['PWA']);
    expect(result.thumbnailUrl).toBe(
      `https://proxy.example.workers.dev/img?url=${encodeURIComponent(
        'https://scontent-tpe1-1.cdninstagram.com/v/t51.2885-15/cover.jpg'
      )}`
    );
    expect(
      rewriteWebThumbnailUrl('https://other-cdn.example.com/pic.jpg', 'https://proxy.example.workers.dev')
    ).toBe('https://other-cdn.example.com/pic.jpg');
  });

  it('strips Unicode [OBJ] (U+FFFC) and BOM artifacts while preserving line breaks and emojis', () => {
    const html = `
      <html>
        <head>
          <meta property="og:title" content="四寶一家 (@mylife__0109) on Threads" />
          <meta property="og:description" content="第一屆《手機裡必備app》大賽&#10;選手如下：\uFFFC ❤️‍🔥\uFEFF" />
        </head>
      </html>
    `;
    const result = extractThreadsMetadataFromHtml(html, 'mylife__0109');
    expect(result.contentText).toBe('第一屆《手機裡必備app》大賽\n選手如下： ❤️‍🔥');
    expect(result.contentText).not.toContain('\uFFFC');
    expect(result.contentText).not.toContain('\uFEFF');
  });
});
