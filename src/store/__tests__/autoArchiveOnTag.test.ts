import { describe, expect, it, vi } from 'vitest';
import { MemoryThreadRepository } from '@/src/db/memoryRepository';

const testRepo = new MemoryThreadRepository({ persistToLocalStorage: false });

vi.mock('@/src/db', () => ({
  getRepository: () => testRepo,
}));

vi.mock('@/src/utils/haptics', () => ({
  triggerLightHaptic: () => {},
  triggerMediumHaptic: () => {},
  triggerSuccessHaptic: () => {},
  triggerSelectionHaptic: () => {},
}));

import { useAppStore } from '@/src/store/useAppStore';

describe('auto-archive inbox posts when tagged', () => {
  it('moves an inbox post to archived when a new or existing tag is attached', async () => {
    await testRepo.init();
    const first = await testRepo.upsertPostFromUrl({
      canonicalUrl: 'https://www.threads.com/@auto/post/A1',
      originalUrl: 'https://www.threads.com/@auto/post/A1',
      postCode: 'A1',
      authorHandle: 'auto',
      contentText: '測試加標籤自動歸檔',
      parseStatus: 'parsed',
    });
    expect(first.post.status).toBe('inbox');

    await useAppStore.getState().createAndAttachTag(first.post.id, '好店');
    const updatedFirst = await testRepo.getPostById(first.post.id);
    expect(updatedFirst?.status).toBe('archived');
    expect(updatedFirst?.tags.map((t) => t.name)).toEqual(['好店']);

    // Second post tagged via toggleTagOnPost with existing tag
    const second = await testRepo.upsertPostFromUrl({
      canonicalUrl: 'https://www.threads.com/@auto/post/A2',
      originalUrl: 'https://www.threads.com/@auto/post/A2',
      postCode: 'A2',
      authorHandle: 'auto',
      contentText: '第二篇貼文',
      parseStatus: 'parsed',
    });
    const existingTagId = updatedFirst!.tags[0].id;
    await useAppStore.getState().toggleTagOnPost(second.post.id, existingTagId);
    const updatedSecond = await testRepo.getPostById(second.post.id);
    expect(updatedSecond?.status).toBe('archived');

    // Removing the tag later does not unexpectedly yank it back to inbox
    await useAppStore.getState().toggleTagOnPost(second.post.id, existingTagId);
    const afterDetach = await testRepo.getPostById(second.post.id);
    expect(afterDetach?.tags).toHaveLength(0);
    expect(afterDetach?.status).toBe('archived');
  });

  it('prioritizes 3-day-old posts for random revisit (+2 points) and extracts hashtags from Web manual contentText', async () => {
    await testRepo.clearAllData();
    await useAppStore.getState().bootstrap();

    const fourDaysAgo = Date.now() - 4 * 24 * 60 * 60 * 1000;
    const oldSaved = await testRepo.upsertPostFromUrl({
      canonicalUrl: 'https://www.threads.com/@cafe/post/OLD1',
      originalUrl: 'https://www.threads.com/@cafe/post/OLD1',
      postCode: 'OLD1',
      authorHandle: 'cafe',
      contentText: '四天前存的赤峰街焦糖布丁',
      parseStatus: 'parsed',
      createdAt: fourDaysAgo,
    });

    const webManual = await useAppStore
      .getState()
      .captureThreadsUrl('https://www.threads.com/@web/post/NEW1', 'manual', {
        contentText: '電腦書籤列秒收測試 #台北咖啡 #探店',
      });
    expect(webManual.ok).toBe(true);
    expect(webManual.post?.suggestedHashtags).toEqual(['台北咖啡', '探店']);

    const picked = await useAppStore.getState().pickRandomRevisitPost(null);
    expect(picked).not.toBeNull();
    expect(picked?.post.id).toBe(oldSaved.post.id);
    expect(picked?.pointsAwarded).toBe(2);

    // Excluding oldSaved picks the other post
    const nextPicked = await useAppStore.getState().pickRandomRevisitPost(oldSaved.post.id);
    expect(nextPicked?.post.id).toBe(webManual.post?.id);
  });

  it('absorbs rapid Android share-intent double-delivery without showing a false duplicate warning', async () => {
    await useAppStore.getState().clearAllData();
    useAppStore.getState().clearToast();

    const first = await useAppStore
      .getState()
      .captureThreadsUrl('https://www.threads.com/@writer/post/DoubleFire01?xmt=aaa', 'share', {
        contentText: '分享測試內文',
      });
    expect(first.ok).toBe(true);
    expect(first.isDuplicate).toBe(false);

    // Immediate second OS share delivery with different tracking query param
    const second = await useAppStore
      .getState()
      .captureThreadsUrl('https://www.threads.net/@writer/post/DoubleFire01?xmt=bbb', 'share', {
        contentText: '分享測試內文',
      });
    expect(second.ok).toBe(true);
    expect(second.isDuplicate).toBe(false);
    expect(useAppStore.getState().undoToast).toBeNull();
  });
});
