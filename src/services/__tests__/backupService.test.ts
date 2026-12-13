import { describe, expect, it } from 'vitest';
import { MemoryThreadRepository } from '@/src/db/memoryRepository';
import {
  buildMarkdownArchive,
  parseBackupJson,
  serializeBackupJson,
} from '@/src/services/backupFormatter';

describe('backupService & repository round-trip', () => {
  it('exports valid JSON backup and imports with duplicate skipping', async () => {
    const sourceRepo = new MemoryThreadRepository({ persistToLocalStorage: false });
    await sourceRepo.init();

    const { post } = await sourceRepo.upsertPostFromUrl({
      canonicalUrl: 'https://www.threads.net/@writer/post/P001',
      originalUrl: 'https://www.threads.net/@writer/post/P001',
      postCode: 'P001',
      authorHandle: 'writer',
      authorName: '慢讀作者',
      contentText: '深度閱讀讓人平靜 #閱讀',
      note: '週末再重讀一次',
      isStarred: true,
      parseStatus: 'parsed',
    });
    const tag = await sourceRepo.createTag('閱讀', 'sage');
    await sourceRepo.attachTagToPost(post.id, tag.id);

    const payload = await sourceRepo.exportBackupPayload();
    const json = serializeBackupJson(payload);
    const parsed = parseBackupJson(json);

    expect(parsed.version).toBe(1);
    expect(parsed.posts).toHaveLength(1);
    expect(parsed.posts[0].tagNames).toEqual(['閱讀']);

    // Import into a fresh repo
    const targetRepo = new MemoryThreadRepository({ persistToLocalStorage: false });
    const firstImport = await targetRepo.importBackupPayload(parsed);
    expect(firstImport).toEqual({
      addedPosts: 1,
      skippedDuplicates: 0,
      addedTags: 1,
    });

    // Re-importing same backup skips duplicates safely
    const secondImport = await targetRepo.importBackupPayload(parsed);
    expect(secondImport.addedPosts).toBe(0);
    expect(secondImport.skippedDuplicates).toBe(1);

    const importedPosts = await targetRepo.queryPosts({});
    expect(importedPosts[0].tags.map((t) => t.name)).toEqual(['閱讀']);
    expect(importedPosts[0].note).toBe('週末再重讀一次');
  });

  it('builds a clean readable Markdown archive', async () => {
    const repo = new MemoryThreadRepository({ persistToLocalStorage: false });
    const { post } = await repo.upsertPostFromUrl({
      canonicalUrl: 'https://www.threads.net/@cafe/post/MD01',
      originalUrl: 'https://www.threads.net/@cafe/post/MD01',
      postCode: 'MD01',
      authorHandle: 'cafe',
      authorName: '咖啡迷',
      contentText: '推薦一家安靜手沖店',
      note: '有插座可工作',
      isStarred: true,
      parseStatus: 'parsed',
    });
    const tag = await repo.createTag('台北咖啡');
    await repo.attachTagToPost(post.id, tag.id);

    const posts = await repo.queryPosts({});
    const md = buildMarkdownArchive(posts, new Date('2026-12-09T05:00:00Z'));

    expect(md).toContain('# 脆箋');
    expect(md).toContain('## 咖啡迷 (@cafe) ★');
    expect(md).toContain('#台北咖啡');
    expect(md).toContain('> **個人筆記**：有插座可工作');
  });
});
