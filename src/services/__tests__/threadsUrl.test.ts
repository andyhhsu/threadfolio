import { describe, expect, it } from 'vitest';
import {
  extractHashtags,
  extractThreadsUrlFromText,
  formatRelativeTimeZh,
  isThreadsUrl,
  parseThreadsUrl,
  pickThreadsPayloadFromCandidates,
} from '@/src/services/threadsUrl';

describe('threadsUrl utilities', () => {
  it('canonicalizes threads.net and threads.com URLs with tracking params into identical canonicalUrl', () => {
    const netUrl =
      'https://www.threads.net/@taipei.coffee/post/C9AbCdEf123?xmt=AQGz123&slof=1';
    const comUrl =
      'https://threads.com/@Taipei.Coffee/post/C9AbCdEf123/media?igshid=xyz';

    const parsedA = parseThreadsUrl(netUrl);
    const parsedB = parseThreadsUrl(comUrl);

    expect(parsedA).not.toBeNull();
    expect(parsedB).not.toBeNull();
    expect(parsedA?.canonicalUrl).toBe(
      'https://www.threads.net/@taipei.coffee/post/C9AbCdEf123'
    );
    expect(parsedB?.canonicalUrl).toBe(parsedA?.canonicalUrl);
    expect(parsedA?.alternateUrl).toBe(
      'https://www.threads.com/@taipei.coffee/post/C9AbCdEf123'
    );
    expect(parsedA?.authorHandle).toBe('taipei.coffee');
    expect(parsedA?.postCode).toBe('C9AbCdEf123');
  });

  it('extracts a Threads URL embedded inside shared Chinese text', () => {
    const raw =
      '這篇咖啡店推薦太讚了！快看 https://www.threads.net/@cafe_lover/post/XYZ987?xmt=123，週末去喝。';
    expect(extractThreadsUrlFromText(raw)).toBe(
      'https://www.threads.net/@cafe_lover/post/XYZ987?xmt=123'
    );
    expect(isThreadsUrl(raw)).toBe(true);
  });

  it('supports mobile /share/ links, /t/ links, protocol-less URLs, and rejects non-Threads domains', () => {
    const shortParsed = parseThreadsUrl('https://threads.net/t/CuShort99?xmt=abc');
    expect(shortParsed?.canonicalUrl).toBe('https://www.threads.net/t/CuShort99');
    expect(shortParsed?.postCode).toBe('CuShort99');

    const shareParsed = parseThreadsUrl(
      'https://www.threads.com/share/C9ShareXYZ?xmt=AQGz1'
    );
    expect(shareParsed?.canonicalUrl).toBe('https://www.threads.com/share/C9ShareXYZ');
    expect(shareParsed?.postCode).toBe('C9ShareXYZ');

    const noProto = parseThreadsUrl('看看這篇：www.threads.com/@demo/post/NoProto1');
    expect(noProto?.canonicalUrl).toBe('https://www.threads.net/@demo/post/NoProto1');

    const picked = pickThreadsPayloadFromCandidates([
      '快看這篇 Threads 貼文 https://www.threads.com/share/p/ABC123',
      null,
    ]);
    expect(picked).toContain('threads.com/share/p/ABC123');

    expect(parseThreadsUrl('https://example.com/@user/post/123')).toBeNull();
    expect(isThreadsUrl('https://instagram.com/p/abc')).toBe(false);
  });

  it('extracts unique Chinese and English hashtags cleanly', () => {
    const text =
      '大安區手沖推薦 #台北咖啡 #手沖\n這家布丁超好吃 (#台北咖啡 #Cafe_TW #AI工具 #1)';
    expect(extractHashtags(text)).toEqual(['台北咖啡', '手沖', 'Cafe_TW', 'AI工具']);
  });

  it('prefers specific post URLs over bare profile links when share text contains multiple Threads URLs', () => {
    const shareText =
      '看看 https://www.threads.com/@author_a 在 Threads 的貼文：https://www.threads.com/@author_a/post/RealPost888?xmt=1';
    expect(extractThreadsUrlFromText(shareText)).toBe(
      'https://www.threads.com/@author_a/post/RealPost888?xmt=1'
    );

    const picked = pickThreadsPayloadFromCandidates([
      'https://www.threads.com/@author_a',
      'https://www.threads.com/@author_a/post/RealPost999?xmt=2',
    ]);
    expect(picked).toBe('https://www.threads.com/@author_a/post/RealPost999?xmt=2');
  });

  it('formats relative time in Traditional Chinese', () => {
    const now = Date.UTC(2026, 11, 9, 12, 0, 0);
    expect(formatRelativeTimeZh(now - 20_000, now)).toBe('剛剛');
    expect(formatRelativeTimeZh(now - 5 * 60_000, now)).toBe('5 分鐘前');
    expect(formatRelativeTimeZh(now - 3 * 3_600_000, now)).toBe('3 小時前');
    expect(formatRelativeTimeZh(now - 2 * 86_400_000, now)).toBe('2 天前');
  });
});
