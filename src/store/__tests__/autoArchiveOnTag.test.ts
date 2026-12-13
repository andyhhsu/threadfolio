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
});
