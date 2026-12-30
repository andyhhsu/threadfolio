import type {
  CreatePostInput,
  FeedCounts,
  ThreadRepository,
  UpdatePostMetadataInput,
} from '@/src/db/types';
import {
  createDefaultCompanionState,
  normalizeCompanionState,
} from '@/src/services/companions';
import { pickTagColorForName } from '@/src/theme/tagColors';
import type {
  AppPreferences,
  AuthorSummary,
  BackupPayloadV1,
  CompanionState,
  ImportSummary,
  PostQueryFilters,
  PostStatus,
  SavedPost,
  Tag,
  TagColorKey,
  TagWithCount,
  UpsertPostResult,
} from '@/src/types/models';
import { generateId } from '@/src/utils/id';

const STORAGE_KEY = 'threadfolio_local_store_v1';

const DEFAULT_PREFERENCES: AppPreferences = {
  themePreference: 'light',
  clipboardAutoDetect: false,
  openLinkBehavior: 'threads_app',
  companionsEnabled: true,
};

interface PersistedState {
  posts: Array<Omit<SavedPost, 'tags'> & { tagIds: string[] }>;
  tags: Tag[];
  preferences: AppPreferences;
  companionState?: CompanionState;
}

function getWebStorage(): Storage | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export class MemoryThreadRepository implements ThreadRepository {
  private state: PersistedState = {
    posts: [],
    tags: [],
    preferences: { ...DEFAULT_PREFERENCES },
  };
  private initialized = false;
  private persistToLocalStorage: boolean;

  constructor(options?: { persistToLocalStorage?: boolean }) {
    this.persistToLocalStorage = options?.persistToLocalStorage ?? true;
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    if (!this.persistToLocalStorage) return;

    const storage = getWebStorage();
    if (!storage) return;

    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      this.state = {
        posts: Array.isArray(parsed.posts) ? parsed.posts : [],
        tags: Array.isArray(parsed.tags) ? parsed.tags : [],
        preferences: {
          ...DEFAULT_PREFERENCES,
          ...(parsed.preferences ?? {}),
        },
        companionState: parsed.companionState
          ? normalizeCompanionState(parsed.companionState)
          : undefined,
      };
    } catch {
      // Ignore corrupt storage
    }
  }

  private persist(): void {
    if (!this.persistToLocalStorage) return;
    const storage = getWebStorage();
    if (!storage) return;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore quota errors
    }
  }

  private hydrate(raw: PersistedState['posts'][number]): SavedPost {
    const tagMap = new Map(this.state.tags.map((t) => [t.id, t]));
    const { tagIds, ...rest } = raw;
    const tags = tagIds
      .map((id) => tagMap.get(id))
      .filter((t): t is Tag => Boolean(t))
      .sort((a, b) => a.name.localeCompare(b.name));
    return { ...rest, tags };
  }

  async upsertPostFromUrl(input: CreatePostInput): Promise<UpsertPostResult> {
    await this.init();
    const existing = this.state.posts.find(
      (p) => p.canonicalUrl === input.canonicalUrl
    );
    if (existing) {
      return { post: this.hydrate(existing), isDuplicate: true };
    }

    const now = input.createdAt ?? Date.now();
    const record: PersistedState['posts'][number] = {
      id: generateId('post'),
      canonicalUrl: input.canonicalUrl,
      originalUrl: input.originalUrl,
      postCode: input.postCode,
      authorHandle: input.authorHandle,
      authorName: input.authorName ?? null,
      authorAvatarUrl: input.authorAvatarUrl ?? null,
      contentText: input.contentText ?? '',
      thumbnailUrl: input.thumbnailUrl ?? null,
      suggestedHashtags: input.suggestedHashtags ?? [],
      note: input.note ?? '',
      status: input.status ?? 'inbox',
      isStarred: Boolean(input.isStarred),
      parseStatus: input.parseStatus ?? 'pending',
      createdAt: now,
      updatedAt: now,
      tagIds: [],
    };
    this.state.posts.unshift(record);
    this.persist();
    return { post: this.hydrate(record), isDuplicate: false };
  }

  async getPostById(id: string): Promise<SavedPost | null> {
    await this.init();
    const found = this.state.posts.find((p) => p.id === id);
    return found ? this.hydrate(found) : null;
  }

  async getPostByCanonicalUrl(canonicalUrl: string): Promise<SavedPost | null> {
    await this.init();
    const found = this.state.posts.find((p) => p.canonicalUrl === canonicalUrl);
    return found ? this.hydrate(found) : null;
  }

  async queryPosts(filters: PostQueryFilters = {}): Promise<SavedPost[]> {
    await this.init();
    const rawQuery = filters.searchQuery?.trim().toLowerCase() ?? '';
    const tokens = rawQuery
      ? rawQuery
          .split(/\s+/)
          .map((t) => t.replace(/^[#@]+/, '').trim())
          .filter((t) => t.length > 0)
      : [];
    return this.state.posts
      .map((p) => this.hydrate(p))
      .filter((post) => {
        if (filters.tab === 'inbox' && post.status !== 'inbox') return false;
        if (filters.tab === 'archived' && post.status !== 'archived') return false;
        if (filters.tab === 'starred' && !post.isStarred) return false;
        if (filters.tagId && !post.tags.some((t) => t.id === filters.tagId)) {
          return false;
        }
        if (
          filters.authorHandle &&
          post.authorHandle.toLowerCase() !== filters.authorHandle.toLowerCase()
        ) {
          return false;
        }
        if (filters.notesOnly && post.note.trim().length === 0) {
          return false;
        }
        if (tokens.length > 0) {
          const haystack = [
            post.contentText,
            post.note,
            post.authorHandle,
            post.authorName ?? '',
            ...post.tags.map((t) => t.name),
          ]
            .join('\n')
            .toLowerCase();
          return tokens.every((tok) => haystack.includes(tok));
        }
        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'oldest') return a.createdAt - b.createdAt;
        if (filters.sortBy === 'updated') return b.updatedAt - a.updatedAt;
        return b.createdAt - a.createdAt;
      });
  }

  async getFeedCounts(): Promise<FeedCounts> {
    await this.init();
    let inbox = 0;
    let starred = 0;
    let archived = 0;
    for (const p of this.state.posts) {
      if (p.status === 'inbox') inbox += 1;
      if (p.status === 'archived') archived += 1;
      if (p.isStarred) starred += 1;
    }
    return {
      inbox,
      all: this.state.posts.length,
      starred,
      archived,
    };
  }

  async updatePostMetadata(
    id: string,
    input: UpdatePostMetadataInput
  ): Promise<SavedPost | null> {
    await this.init();
    const target = this.state.posts.find((p) => p.id === id);
    if (!target) return null;
    if (input.authorHandle !== undefined) target.authorHandle = input.authorHandle;
    if (input.authorName !== undefined) target.authorName = input.authorName;
    if (input.authorAvatarUrl !== undefined) {
      target.authorAvatarUrl = input.authorAvatarUrl;
    }
    if (input.contentText !== undefined) target.contentText = input.contentText;
    if (input.thumbnailUrl !== undefined) target.thumbnailUrl = input.thumbnailUrl;
    if (input.suggestedHashtags !== undefined) {
      target.suggestedHashtags = input.suggestedHashtags;
    }
    if (input.parseStatus !== undefined) target.parseStatus = input.parseStatus;
    target.updatedAt = Date.now();
    this.persist();
    return this.hydrate(target);
  }

  async updatePostNote(id: string, note: string): Promise<SavedPost | null> {
    await this.init();
    const target = this.state.posts.find((p) => p.id === id);
    if (!target) return null;
    target.note = note;
    target.updatedAt = Date.now();
    this.persist();
    return this.hydrate(target);
  }

  async updatePostContent(id: string, contentText: string): Promise<SavedPost | null> {
    await this.init();
    const target = this.state.posts.find((p) => p.id === id);
    if (!target) return null;
    target.contentText = contentText;
    target.parseStatus = 'parsed';
    target.updatedAt = Date.now();
    this.persist();
    return this.hydrate(target);
  }

  async setPostStatus(id: string, status: PostStatus): Promise<SavedPost | null> {
    await this.init();
    const target = this.state.posts.find((p) => p.id === id);
    if (!target) return null;
    target.status = status;
    target.updatedAt = Date.now();
    this.persist();
    return this.hydrate(target);
  }

  async toggleStar(id: string): Promise<SavedPost | null> {
    await this.init();
    const target = this.state.posts.find((p) => p.id === id);
    if (!target) return null;
    target.isStarred = !target.isStarred;
    target.updatedAt = Date.now();
    this.persist();
    return this.hydrate(target);
  }

  async deletePost(id: string): Promise<void> {
    await this.init();
    this.state.posts = this.state.posts.filter((p) => p.id !== id);
    this.persist();
  }

  async listTagsWithCounts(): Promise<TagWithCount[]> {
    await this.init();
    const counts = new Map<string, number>();
    for (const post of this.state.posts) {
      for (const tagId of post.tagIds) {
        counts.set(tagId, (counts.get(tagId) ?? 0) + 1);
      }
    }
    return this.state.tags
      .map((t) => ({ ...t, postCount: counts.get(t.id) ?? 0 }))
      .sort((a, b) => b.postCount - a.postCount || a.name.localeCompare(b.name));
  }

  async createTag(name: string, colorKey?: TagColorKey): Promise<Tag> {
    await this.init();
    const cleaned = name.trim().replace(/^#+/, '');
    if (!cleaned) {
      throw new Error('標籤名稱不可為空白');
    }
    const existing = this.state.tags.find(
      (t) => t.name.toLowerCase() === cleaned.toLowerCase()
    );
    if (existing) return existing;

    const created: Tag = {
      id: generateId('tag'),
      name: cleaned,
      colorKey: colorKey ?? pickTagColorForName(cleaned),
      createdAt: Date.now(),
    };
    this.state.tags.push(created);
    this.persist();
    return created;
  }

  async renameTag(
    tagId: string,
    name: string,
    colorKey?: TagColorKey
  ): Promise<Tag | null> {
    await this.init();
    const cleaned = name.trim().replace(/^#+/, '');
    if (!cleaned) return null;
    const target = this.state.tags.find((t) => t.id === tagId);
    if (!target) return null;
    target.name = cleaned;
    if (colorKey) target.colorKey = colorKey;
    this.persist();
    return { ...target };
  }

  async deleteTag(tagId: string): Promise<void> {
    await this.init();
    this.state.tags = this.state.tags.filter((t) => t.id !== tagId);
    for (const post of this.state.posts) {
      post.tagIds = post.tagIds.filter((id) => id !== tagId);
    }
    this.persist();
  }

  async attachTagToPost(postId: string, tagId: string): Promise<SavedPost | null> {
    await this.init();
    const target = this.state.posts.find((p) => p.id === postId);
    if (!target) return null;
    if (!target.tagIds.includes(tagId)) {
      target.tagIds.push(tagId);
      target.updatedAt = Date.now();
      this.persist();
    }
    return this.hydrate(target);
  }

  async detachTagFromPost(postId: string, tagId: string): Promise<SavedPost | null> {
    await this.init();
    const target = this.state.posts.find((p) => p.id === postId);
    if (!target) return null;
    target.tagIds = target.tagIds.filter((id) => id !== tagId);
    target.updatedAt = Date.now();
    this.persist();
    return this.hydrate(target);
  }

  async toggleTagOnPost(postId: string, tagId: string): Promise<SavedPost | null> {
    await this.init();
    const target = this.state.posts.find((p) => p.id === postId);
    if (!target) return null;
    if (target.tagIds.includes(tagId)) {
      return this.detachTagFromPost(postId, tagId);
    }
    return this.attachTagToPost(postId, tagId);
  }

  async listAuthorsWithCounts(): Promise<AuthorSummary[]> {
    await this.init();
    const map = new Map<string, AuthorSummary>();
    for (const post of this.state.posts) {
      const key = post.authorHandle.toLowerCase();
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          authorHandle: post.authorHandle,
          authorName: post.authorName,
          authorAvatarUrl: post.authorAvatarUrl,
          postCount: 1,
          latestSavedAt: post.createdAt,
        });
      } else {
        existing.postCount += 1;
        if (!existing.authorName && post.authorName) {
          existing.authorName = post.authorName;
        }
        if (!existing.authorAvatarUrl && post.authorAvatarUrl) {
          existing.authorAvatarUrl = post.authorAvatarUrl;
        }
        if (post.createdAt > existing.latestSavedAt) {
          existing.latestSavedAt = post.createdAt;
        }
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => b.postCount - a.postCount || b.latestSavedAt - a.latestSavedAt
    );
  }

  async getPreferences(): Promise<AppPreferences> {
    await this.init();
    return { ...this.state.preferences };
  }

  async updatePreferences(partial: Partial<AppPreferences>): Promise<AppPreferences> {
    await this.init();
    this.state.preferences = { ...this.state.preferences, ...partial };
    this.persist();
    return { ...this.state.preferences };
  }

  async getCompanionState(): Promise<CompanionState> {
    await this.init();
    if (!this.state.companionState) {
      this.state.companionState = createDefaultCompanionState();
    }
    return normalizeCompanionState(this.state.companionState);
  }

  async saveCompanionState(state: CompanionState): Promise<CompanionState> {
    await this.init();
    const normalized = normalizeCompanionState(state);
    this.state.companionState = normalized;
    this.persist();
    return normalized;
  }

  async exportBackupPayload(): Promise<BackupPayloadV1> {
    const posts = await this.queryPosts({});
    const tags = await this.listTagsWithCounts();
    const companionState = await this.getCompanionState();
    return {
      version: 1,
      app: 'ThreadFolio',
      exportedAt: new Date().toISOString(),
      tags: tags.map(({ id, name, colorKey, createdAt }) => ({
        id,
        name,
        colorKey,
        createdAt,
      })),
      posts: posts.map(({ tags: postTags, ...rest }) => ({
        ...rest,
        tagNames: postTags.map((t) => t.name),
      })),
      companionState,
    };
  }

  async importBackupPayload(payload: BackupPayloadV1): Promise<ImportSummary> {
    await this.init();
    let addedTags = 0;
    let addedPosts = 0;
    let skippedDuplicates = 0;

    const tagByLowerName = new Map<string, Tag>();
    for (const tag of this.state.tags) {
      tagByLowerName.set(tag.name.toLowerCase(), tag);
    }

    for (const incomingTag of payload.tags ?? []) {
      const key = incomingTag.name.trim().toLowerCase();
      if (!key || tagByLowerName.has(key)) continue;
      const created = await this.createTag(incomingTag.name, incomingTag.colorKey);
      tagByLowerName.set(key, created);
      addedTags += 1;
    }

    for (const incomingPost of payload.posts ?? []) {
      const result = await this.upsertPostFromUrl({
        canonicalUrl: incomingPost.canonicalUrl,
        originalUrl: incomingPost.originalUrl ?? incomingPost.canonicalUrl,
        postCode: incomingPost.postCode ?? null,
        authorHandle: incomingPost.authorHandle || 'threads',
        authorName: incomingPost.authorName ?? null,
        authorAvatarUrl: incomingPost.authorAvatarUrl ?? null,
        contentText: incomingPost.contentText ?? '',
        thumbnailUrl: incomingPost.thumbnailUrl ?? null,
        suggestedHashtags: incomingPost.suggestedHashtags ?? [],
        note: incomingPost.note ?? '',
        status: incomingPost.status ?? 'inbox',
        isStarred: Boolean(incomingPost.isStarred),
        parseStatus: incomingPost.parseStatus ?? 'parsed',
        createdAt: incomingPost.createdAt ?? Date.now(),
      });

      if (result.isDuplicate) {
        skippedDuplicates += 1;
        continue;
      }

      addedPosts += 1;
      for (const tagName of incomingPost.tagNames ?? []) {
        const key = tagName.trim().toLowerCase();
        if (!key) continue;
        let tag = tagByLowerName.get(key);
        if (!tag) {
          tag = await this.createTag(tagName);
          tagByLowerName.set(key, tag);
          addedTags += 1;
        }
        await this.attachTagToPost(result.post.id, tag.id);
      }
    }

    if (payload.companionState) {
      const current = await this.getCompanionState();
      const incoming = normalizeCompanionState(payload.companionState);
      const mergedOwned = { ...current.owned };
      for (const [id, rec] of Object.entries(incoming.owned)) {
        const existing = mergedOwned[id];
        if (!existing || rec.count > existing.count) {
          mergedOwned[id] = existing
            ? {
                ...rec,
                firstObtainedAt: Math.min(existing.firstObtainedAt, rec.firstObtainedAt),
                lastObtainedAt: Math.max(existing.lastObtainedAt, rec.lastObtainedAt),
              }
            : rec;
        }
      }
      await this.saveCompanionState({
        ...current,
        points: Math.max(current.points, incoming.points),
        totalEarnedPoints: Math.max(current.totalEarnedPoints, incoming.totalEarnedPoints),
        drawsCount: Math.max(current.drawsCount, incoming.drawsCount),
        pityCounter: Math.max(current.pityCounter, incoming.pityCounter),
        activeCompanionId: current.activeCompanionId ?? incoming.activeCompanionId,
        owned: mergedOwned,
      });
    }

    return { addedPosts, skippedDuplicates, addedTags };
  }

  async checkpoint(): Promise<void> {
    this.persist();
  }

  async clearAllData(): Promise<void> {
    await this.init();
    this.state.posts = [];
    this.state.tags = [];
    this.state.companionState = createDefaultCompanionState();
    this.persist();
  }
}
