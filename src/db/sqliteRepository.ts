import * as SQLite from 'expo-sqlite';
import { DATABASE_NAME, migrateDatabase } from '@/src/db/schema';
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
  ParseStatus,
  PostQueryFilters,
  PostStatus,
  SavedPost,
  Tag,
  TagColorKey,
  TagWithCount,
  UpsertPostResult,
} from '@/src/types/models';
import { generateId } from '@/src/utils/id';

interface PostRow {
  id: string;
  canonical_url: string;
  original_url: string;
  post_code: string | null;
  author_handle: string;
  author_name: string | null;
  author_avatar_url: string | null;
  content_text: string;
  thumbnail_url: string | null;
  suggested_hashtags: string;
  note: string;
  status: PostStatus;
  is_starred: number;
  parse_status: ParseStatus;
  created_at: number;
  updated_at: number;
}

interface TagRow {
  id: string;
  name: string;
  color_key: TagColorKey;
  created_at: number;
}

interface PostTagJoinRow extends TagRow {
  post_id: string;
}

const DEFAULT_PREFERENCES: AppPreferences = {
  themePreference: 'light',
  clipboardAutoDetect: false,
  openLinkBehavior: 'threads_app',
  companionsEnabled: true,
};

function parseHashtagsJson(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string')
      : [];
  } catch {
    return [];
  }
}

function escapeFtsTrigramQuery(raw: string): string {
  // Wrap in double quotes for literal trigram phrase match; escape internal quotes
  const safe = raw.replace(/"/g, '""');
  return `"${safe}"`;
}

export class SqliteThreadRepository implements ThreadRepository {
  private db: SQLite.SQLiteDatabase | null = null;
  private initPromise: Promise<void> | null = null;
  private hasFts = false;

  async init(): Promise<void> {
    if (this.db) return;
    if (!this.initPromise) {
      this.initPromise = (async () => {
        const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
        await migrateDatabase(db);
        const ftsCheck = await db.getFirstAsync<{ name: string }>(
          "SELECT name FROM sqlite_master WHERE type='table' AND name='posts_fts'"
        );
        this.hasFts = Boolean(ftsCheck?.name);
        this.db = db;
      })();
    }
    await this.initPromise;
  }

  private async getDb(): Promise<SQLite.SQLiteDatabase> {
    await this.init();
    if (!this.db) {
      throw new Error('SQLite database failed to initialize');
    }
    return this.db;
  }

  private async hydratePosts(rows: PostRow[]): Promise<SavedPost[]> {
    if (rows.length === 0) return [];
    const db = await this.getDb();
    const ids = rows.map((r) => r.id);
    const placeholders = ids.map(() => '?').join(', ');
    const tagRows = await db.getAllAsync<PostTagJoinRow>(
      `SELECT pt.post_id, t.id, t.name, t.color_key, t.created_at
       FROM post_tags pt
       INNER JOIN tags t ON t.id = pt.tag_id
       WHERE pt.post_id IN (${placeholders})
       ORDER BY t.name ASC`,
      ...ids
    );

    const tagsByPost = new Map<string, Tag[]>();
    for (const row of tagRows) {
      const list = tagsByPost.get(row.post_id) ?? [];
      list.push({
        id: row.id,
        name: row.name,
        colorKey: row.color_key,
        createdAt: row.created_at,
      });
      tagsByPost.set(row.post_id, list);
    }

    return rows.map((row) => ({
      id: row.id,
      canonicalUrl: row.canonical_url,
      originalUrl: row.original_url,
      postCode: row.post_code,
      authorHandle: row.author_handle,
      authorName: row.author_name,
      authorAvatarUrl: row.author_avatar_url,
      contentText: row.content_text,
      thumbnailUrl: row.thumbnail_url,
      suggestedHashtags: parseHashtagsJson(row.suggested_hashtags),
      note: row.note,
      status: row.status,
      isStarred: row.is_starred === 1,
      parseStatus: row.parse_status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      tags: tagsByPost.get(row.id) ?? [],
    }));
  }

  async upsertPostFromUrl(input: CreatePostInput): Promise<UpsertPostResult> {
    const db = await this.getDb();
    const existing = await this.getPostByCanonicalUrl(input.canonicalUrl);
    if (existing) {
      return { post: existing, isDuplicate: true };
    }

    const now = input.createdAt ?? Date.now();
    const id = generateId('post');
    await db.runAsync(
      `INSERT INTO posts (
        id, canonical_url, original_url, post_code,
        author_handle, author_name, author_avatar_url,
        content_text, thumbnail_url, suggested_hashtags,
        note, status, is_starred, parse_status,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      input.canonicalUrl,
      input.originalUrl,
      input.postCode,
      input.authorHandle,
      input.authorName ?? null,
      input.authorAvatarUrl ?? null,
      input.contentText ?? '',
      input.thumbnailUrl ?? null,
      JSON.stringify(input.suggestedHashtags ?? []),
      input.note ?? '',
      input.status ?? 'inbox',
      input.isStarred ? 1 : 0,
      input.parseStatus ?? 'pending',
      now,
      now
    );

    const created = await this.getPostById(id);
    if (!created) {
      throw new Error('Failed to load newly inserted post');
    }
    return { post: created, isDuplicate: false };
  }

  async getPostById(id: string): Promise<SavedPost | null> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<PostRow>('SELECT * FROM posts WHERE id = ?', id);
    if (!row) return null;
    const [post] = await this.hydratePosts([row]);
    return post ?? null;
  }

  async getPostByCanonicalUrl(canonicalUrl: string): Promise<SavedPost | null> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<PostRow>(
      'SELECT * FROM posts WHERE canonical_url = ?',
      canonicalUrl
    );
    if (!row) return null;
    const [post] = await this.hydratePosts([row]);
    return post ?? null;
  }

  async queryPosts(filters: PostQueryFilters = {}): Promise<SavedPost[]> {
    const db = await this.getDb();
    const clauses: string[] = [];
    const params: (string | number)[] = [];

    if (filters.tab === 'inbox') {
      clauses.push("p.status = 'inbox'");
    } else if (filters.tab === 'archived') {
      clauses.push("p.status = 'archived'");
    } else if (filters.tab === 'starred') {
      clauses.push('p.is_starred = 1');
    }

    if (filters.tagId) {
      clauses.push(
        'EXISTS (SELECT 1 FROM post_tags pt WHERE pt.post_id = p.id AND pt.tag_id = ?)'
      );
      params.push(filters.tagId);
    }

    if (filters.authorHandle) {
      clauses.push('LOWER(p.author_handle) = LOWER(?)');
      params.push(filters.authorHandle);
    }

    if (filters.notesOnly) {
      clauses.push("LENGTH(TRIM(p.note)) > 0");
    }

    const rawQuery = filters.searchQuery?.trim() ?? '';
    const tokens = rawQuery
      ? rawQuery
          .split(/\s+/)
          .map((t) => t.replace(/^[#@]+/, '').trim())
          .filter((t) => t.length > 0)
      : [];

    for (const token of tokens) {
      const likePattern = `%${token}%`;
      if (this.hasFts && token.length >= 3) {
        clauses.push(`(
          p.id IN (SELECT post_id FROM posts_fts WHERE posts_fts MATCH ?)
          OR EXISTS (
            SELECT 1 FROM post_tags pt
            INNER JOIN tags t ON t.id = pt.tag_id
            WHERE pt.post_id = p.id AND t.name LIKE ?
          )
        )`);
        params.push(escapeFtsTrigramQuery(token), likePattern);
      } else {
        clauses.push(`(
          p.content_text LIKE ?
          OR p.note LIKE ?
          OR p.author_handle LIKE ?
          OR COALESCE(p.author_name, '') LIKE ?
          OR EXISTS (
            SELECT 1 FROM post_tags pt
            INNER JOIN tags t ON t.id = pt.tag_id
            WHERE pt.post_id = p.id AND t.name LIKE ?
          )
        )`);
        params.push(likePattern, likePattern, likePattern, likePattern, likePattern);
      }
    }

    const orderBySql =
      filters.sortBy === 'oldest'
        ? 'p.created_at ASC'
        : filters.sortBy === 'updated'
          ? 'p.updated_at DESC'
          : 'p.created_at DESC';

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await db.getAllAsync<PostRow>(
      `SELECT p.* FROM posts p ${whereSql} ORDER BY ${orderBySql}`,
      ...params
    );
    return this.hydratePosts(rows);
  }

  async getFeedCounts(): Promise<FeedCounts> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<{
      inbox: number | null;
      total: number | null;
      starred: number | null;
      archived: number | null;
    }>(`
      SELECT
        SUM(CASE WHEN status = 'inbox' THEN 1 ELSE 0 END) AS inbox,
        COUNT(*) AS total,
        SUM(CASE WHEN is_starred = 1 THEN 1 ELSE 0 END) AS starred,
        SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) AS archived
      FROM posts
    `);

    return {
      inbox: row?.inbox ?? 0,
      all: row?.total ?? 0,
      starred: row?.starred ?? 0,
      archived: row?.archived ?? 0,
    };
  }

  async updatePostMetadata(
    id: string,
    input: UpdatePostMetadataInput
  ): Promise<SavedPost | null> {
    const db = await this.getDb();
    const current = await this.getPostById(id);
    if (!current) return null;

    const now = Date.now();
    await db.runAsync(
      `UPDATE posts SET
        author_handle = ?,
        author_name = ?,
        author_avatar_url = ?,
        content_text = ?,
        thumbnail_url = ?,
        suggested_hashtags = ?,
        parse_status = ?,
        updated_at = ?
      WHERE id = ?`,
      input.authorHandle ?? current.authorHandle,
      input.authorName !== undefined ? input.authorName : current.authorName,
      input.authorAvatarUrl !== undefined
        ? input.authorAvatarUrl
        : current.authorAvatarUrl,
      input.contentText !== undefined ? input.contentText : current.contentText,
      input.thumbnailUrl !== undefined ? input.thumbnailUrl : current.thumbnailUrl,
      JSON.stringify(input.suggestedHashtags ?? current.suggestedHashtags),
      input.parseStatus ?? current.parseStatus,
      now,
      id
    );

    return this.getPostById(id);
  }

  async updatePostNote(id: string, note: string): Promise<SavedPost | null> {
    const db = await this.getDb();
    await db.runAsync(
      'UPDATE posts SET note = ?, updated_at = ? WHERE id = ?',
      note,
      Date.now(),
      id
    );
    return this.getPostById(id);
  }

  async updatePostContent(id: string, contentText: string): Promise<SavedPost | null> {
    const db = await this.getDb();
    await db.runAsync(
      'UPDATE posts SET content_text = ?, parse_status = ?, updated_at = ? WHERE id = ?',
      contentText,
      'parsed',
      Date.now(),
      id
    );
    return this.getPostById(id);
  }

  async setPostStatus(id: string, status: PostStatus): Promise<SavedPost | null> {
    const db = await this.getDb();
    await db.runAsync(
      'UPDATE posts SET status = ?, updated_at = ? WHERE id = ?',
      status,
      Date.now(),
      id
    );
    return this.getPostById(id);
  }

  async toggleStar(id: string): Promise<SavedPost | null> {
    const db = await this.getDb();
    await db.runAsync(
      'UPDATE posts SET is_starred = CASE WHEN is_starred = 1 THEN 0 ELSE 1 END, updated_at = ? WHERE id = ?',
      Date.now(),
      id
    );
    return this.getPostById(id);
  }

  async deletePost(id: string): Promise<void> {
    const db = await this.getDb();
    await db.runAsync('DELETE FROM posts WHERE id = ?', id);
  }

  async listTagsWithCounts(): Promise<TagWithCount[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<TagRow & { post_count: number }>(`
      SELECT t.id, t.name, t.color_key, t.created_at, COUNT(pt.post_id) AS post_count
      FROM tags t
      LEFT JOIN post_tags pt ON pt.tag_id = t.id
      GROUP BY t.id
      ORDER BY post_count DESC, t.name ASC
    `);
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      colorKey: r.color_key,
      createdAt: r.created_at,
      postCount: r.post_count ?? 0,
    }));
  }

  async createTag(name: string, colorKey?: TagColorKey): Promise<Tag> {
    const db = await this.getDb();
    const cleaned = name.trim().replace(/^#+/, '');
    if (!cleaned) {
      throw new Error('標籤名稱不可為空白');
    }

    const existing = await db.getFirstAsync<TagRow>(
      'SELECT * FROM tags WHERE LOWER(name) = LOWER(?)',
      cleaned
    );
    if (existing) {
      return {
        id: existing.id,
        name: existing.name,
        colorKey: existing.color_key,
        createdAt: existing.created_at,
      };
    }

    const id = generateId('tag');
    const now = Date.now();
    const color = colorKey ?? pickTagColorForName(cleaned);
    await db.runAsync(
      'INSERT INTO tags (id, name, color_key, created_at) VALUES (?, ?, ?, ?)',
      id,
      cleaned,
      color,
      now
    );

    return { id, name: cleaned, colorKey: color, createdAt: now };
  }

  async renameTag(
    tagId: string,
    name: string,
    colorKey?: TagColorKey
  ): Promise<Tag | null> {
    const db = await this.getDb();
    const cleaned = name.trim().replace(/^#+/, '');
    if (!cleaned) return null;

    const current = await db.getFirstAsync<TagRow>(
      'SELECT * FROM tags WHERE id = ?',
      tagId
    );
    if (!current) return null;

    const nextColor = colorKey ?? current.color_key;
    await db.runAsync(
      'UPDATE tags SET name = ?, color_key = ? WHERE id = ?',
      cleaned,
      nextColor,
      tagId
    );

    return {
      id: tagId,
      name: cleaned,
      colorKey: nextColor,
      createdAt: current.created_at,
    };
  }

  async deleteTag(tagId: string): Promise<void> {
    const db = await this.getDb();
    await db.runAsync('DELETE FROM tags WHERE id = ?', tagId);
  }

  async attachTagToPost(postId: string, tagId: string): Promise<SavedPost | null> {
    const db = await this.getDb();
    await db.runAsync(
      'INSERT OR IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)',
      postId,
      tagId
    );
    await db.runAsync('UPDATE posts SET updated_at = ? WHERE id = ?', Date.now(), postId);
    return this.getPostById(postId);
  }

  async detachTagFromPost(postId: string, tagId: string): Promise<SavedPost | null> {
    const db = await this.getDb();
    await db.runAsync(
      'DELETE FROM post_tags WHERE post_id = ? AND tag_id = ?',
      postId,
      tagId
    );
    await db.runAsync('UPDATE posts SET updated_at = ? WHERE id = ?', Date.now(), postId);
    return this.getPostById(postId);
  }

  async toggleTagOnPost(postId: string, tagId: string): Promise<SavedPost | null> {
    const db = await this.getDb();
    const exists = await db.getFirstAsync<{ post_id: string }>(
      'SELECT post_id FROM post_tags WHERE post_id = ? AND tag_id = ?',
      postId,
      tagId
    );
    if (exists) {
      return this.detachTagFromPost(postId, tagId);
    }
    return this.attachTagToPost(postId, tagId);
  }

  async listAuthorsWithCounts(): Promise<AuthorSummary[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<{
      author_handle: string;
      author_name: string | null;
      author_avatar_url: string | null;
      post_count: number;
      latest_saved_at: number;
    }>(`
      SELECT
        author_handle,
        MAX(author_name) AS author_name,
        MAX(author_avatar_url) AS author_avatar_url,
        COUNT(*) AS post_count,
        MAX(created_at) AS latest_saved_at
      FROM posts
      GROUP BY LOWER(author_handle)
      ORDER BY post_count DESC, latest_saved_at DESC
    `);

    return rows.map((r) => ({
      authorHandle: r.author_handle,
      authorName: r.author_name,
      authorAvatarUrl: r.author_avatar_url,
      postCount: r.post_count,
      latestSavedAt: r.latest_saved_at,
    }));
  }

  async getPreferences(): Promise<AppPreferences> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<{ value: string }>(
      "SELECT value FROM app_settings WHERE key = 'preferences'"
    );
    if (!row) return { ...DEFAULT_PREFERENCES };
    try {
      return { ...DEFAULT_PREFERENCES, ...JSON.parse(row.value) };
    } catch {
      return { ...DEFAULT_PREFERENCES };
    }
  }

  async updatePreferences(partial: Partial<AppPreferences>): Promise<AppPreferences> {
    const db = await this.getDb();
    const merged = { ...(await this.getPreferences()), ...partial };
    await db.runAsync(
      "INSERT OR REPLACE INTO app_settings (key, value) VALUES ('preferences', ?)",
      JSON.stringify(merged)
    );
    return merged;
  }

  async getCompanionState(): Promise<CompanionState> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<{ value: string }>(
      "SELECT value FROM app_settings WHERE key = 'companion_state'"
    );
    if (!row) return createDefaultCompanionState();
    try {
      return normalizeCompanionState(JSON.parse(row.value));
    } catch {
      return createDefaultCompanionState();
    }
  }

  async saveCompanionState(state: CompanionState): Promise<CompanionState> {
    const db = await this.getDb();
    const normalized = normalizeCompanionState(state);
    await db.runAsync(
      "INSERT OR REPLACE INTO app_settings (key, value) VALUES ('companion_state', ?)",
      JSON.stringify(normalized)
    );
    return normalized;
  }

  async exportBackupPayload(): Promise<BackupPayloadV1> {
    const posts = await this.queryPosts({});
    const tagsWithCounts = await this.listTagsWithCounts();
    const companionState = await this.getCompanionState();
    return {
      version: 1,
      app: 'ThreadFolio',
      exportedAt: new Date().toISOString(),
      tags: tagsWithCounts.map(({ id, name, colorKey, createdAt }) => ({
        id,
        name,
        colorKey,
        createdAt,
      })),
      posts: posts.map(({ tags, ...rest }) => ({
        ...rest,
        tagNames: tags.map((t) => t.name),
      })),
      companionState,
    };
  }

  async importBackupPayload(payload: BackupPayloadV1): Promise<ImportSummary> {
    let addedTags = 0;
    let addedPosts = 0;
    let skippedDuplicates = 0;

    const existingTags = await this.listTagsWithCounts();
    const tagByLowerName = new Map<string, Tag>();
    for (const tag of existingTags) {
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
    if (!this.db) return;
    try {
      await this.db.execAsync('PRAGMA wal_checkpoint(TRUNCATE);');
    } catch {
      // Ignore checkpoint errors if database is busy
    }
  }

  async clearAllData(): Promise<void> {
    const db = await this.getDb();
    await db.execAsync(`
      DELETE FROM post_tags;
      DELETE FROM posts;
      DELETE FROM tags;
      DELETE FROM app_settings WHERE key = 'companion_state';
    `);
    await this.checkpoint();
  }
}
