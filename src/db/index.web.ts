import { MemoryThreadRepository } from '@/src/db/memoryRepository';
import type { ThreadRepository } from '@/src/db/types';

let repositoryInstance: ThreadRepository | null = null;

export function getRepository(): ThreadRepository {
  if (!repositoryInstance) {
    repositoryInstance = new MemoryThreadRepository({ persistToLocalStorage: true });
  }
  return repositoryInstance;
}
