import { SqliteThreadRepository } from '@/src/db/sqliteRepository';
import type { ThreadRepository } from '@/src/db/types';

let repositoryInstance: ThreadRepository | null = null;

export function getRepository(): ThreadRepository {
  if (!repositoryInstance) {
    repositoryInstance = new SqliteThreadRepository();
  }
  return repositoryInstance;
}
