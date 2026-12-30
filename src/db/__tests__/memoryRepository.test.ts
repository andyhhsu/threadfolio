import { describe, expect, it } from 'vitest';
import { MemoryThreadRepository } from '@/src/db/memoryRepository';

describe('MemoryThreadRepository CJK search, dedupe, and organization', () => {
  it('supports 1-2 char and 3+ char Traditional Chinese search across body, notes, authors, and tags', async () => {
    const repo = new MemoryThreadRepository({ persistToLocalStorage: false });
    await repo.init();

    const first = await repo.upsertPostFromUrl({
      canonicalUrl: 'https://www.threads.net/@ramen.club/post/R01',
      originalUrl: 'https://www.threads.net/@ramen.club/post/R01',
      postCode: 'R01',
      authorHandle: 'ramen.club',
      authorName: '拉麵特派員',
      contentText: '中山站雞白湯濃厚順口',
      note: '週二公休',
      parseStatus: 'parsed',
    });

    const second = await repo.upsertPostFromUrl({
      canonicalUrl: 'https://www.threads.net/@ux.notes/post/U02',
      originalUrl: 'https://www.threads.net/@ux.notes/post/U02',
      postCode: 'U02',
      authorHandle: 'ux.notes',
      authorName: '介面研究所',
      contentText: '卡片微互動設計原則',
      note: '適合參考做底部抽屜',
      parseStatus: 'parsed',
    });

    const foodTag = await repo.createTag('美食');
    await repo.attachTagToPost(first.post.id, foodTag.id);

    // 2-character Chinese search
    expect(await repo.queryPosts({ searchQuery: '拉麵' })).toHaveLength(1);
    expect(await repo.queryPosts({ searchQuery: '美食' })).toHaveLength(1);

    // Multi-keyword space-separated AND search across body, notes, and tags
    expect(await repo.queryPosts({ searchQuery: '中山 週二' })).toHaveLength(1);
    expect(await repo.queryPosts({ searchQuery: '#美食 濃厚' })).toHaveLength(1);
    expect(await repo.queryPosts({ searchQuery: '中山 底部抽屜' })).toHaveLength(0);

    // Default preferences: warm ivory light theme + privacy-safe clipboard off
    const defaultPrefs = await repo.getPreferences();
    expect(defaultPrefs.themePreference).toBe('light');
    expect(defaultPrefs.clipboardAutoDetect).toBe(false);

    // 3+ character Chinese search in personal note
    const noteMatch = await repo.queryPosts({ searchQuery: '底部抽屜' });
    expect(noteMatch).toHaveLength(1);
    expect(noteMatch[0].id).toBe(second.post.id);

    // Author grouping
    const authors = await repo.listAuthorsWithCounts();
    expect(authors).toHaveLength(2);
    expect(authors.map((a) => a.authorHandle).sort()).toEqual(['ramen.club', 'ux.notes']);

    // Duplicate prevention
    const dup = await repo.upsertPostFromUrl({
      canonicalUrl: 'https://www.threads.net/@ramen.club/post/R01',
      originalUrl: 'https://www.threads.com/@ramen.club/post/R01?xmt=1',
      postCode: 'R01',
      authorHandle: 'ramen.club',
    });
    expect(dup.isDuplicate).toBe(true);
    expect(dup.post.id).toBe(first.post.id);

    // Notes-only & sort order
    await repo.upsertPostFromUrl({
      canonicalUrl: 'https://www.threads.net/@no.note/post/N03',
      originalUrl: 'https://www.threads.net/@no.note/post/N03',
      postCode: 'N03',
      authorHandle: 'no.note',
      contentText: '沒有筆記的貼文',
      note: '',
      createdAt: 1000,
    });
    const notesOnly = await repo.queryPosts({ notesOnly: true });
    expect(notesOnly).toHaveLength(2);

    const oldestFirst = await repo.queryPosts({ sortBy: 'oldest' });
    expect(oldestFirst[0].authorHandle).toBe('no.note');

    await repo.clearAllData();
    expect(await repo.queryPosts({})).toHaveLength(0);
  });
});
