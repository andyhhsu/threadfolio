import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'threadfolio.db';
export const CURRENT_SCHEMA_VERSION = 2;

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
  `);

  const versionRow = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion >= CURRENT_SCHEMA_VERSION) {
    return;
  }

  if (currentVersion < 1) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS posts (
        id TEXT PRIMARY KEY NOT NULL,
        canonical_url TEXT UNIQUE NOT NULL,
        original_url TEXT NOT NULL,
        post_code TEXT,
        author_handle TEXT NOT NULL,
        author_name TEXT,
        author_avatar_url TEXT,
        content_text TEXT NOT NULL DEFAULT '',
        thumbnail_url TEXT,
        suggested_hashtags TEXT NOT NULL DEFAULT '[]',
        note TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'inbox',
        is_starred INTEGER NOT NULL DEFAULT 0,
        parse_status TEXT NOT NULL DEFAULT 'pending',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_posts_status_created ON posts(status, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_posts_starred_created ON posts(is_starred, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_posts_author ON posts(author_handle);

      CREATE TABLE IF NOT EXISTS tags (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT UNIQUE NOT NULL COLLATE NOCASE,
        color_key TEXT NOT NULL DEFAULT 'terracotta',
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS post_tags (
        post_id TEXT NOT NULL,
        tag_id TEXT NOT NULL,
        PRIMARY KEY (post_id, tag_id),
        FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_post_tags_tag ON post_tags(tag_id);

      CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
    `);

    // Create FTS5 virtual table with trigram tokenizer for CJK support.
    // Falls back cleanly if FTS5 trigram is unavailable on a specific runtime.
    try {
      await db.execAsync(`
        CREATE VIRTUAL TABLE IF NOT EXISTS posts_fts USING fts5(
          post_id UNINDEXED,
          author_handle,
          author_name,
          content_text,
          note,
          tokenize = 'trigram'
        );

        CREATE TRIGGER IF NOT EXISTS posts_ai AFTER INSERT ON posts BEGIN
          INSERT INTO posts_fts(post_id, author_handle, author_name, content_text, note)
          VALUES (new.id, new.author_handle, COALESCE(new.author_name, ''), new.content_text, new.note);
        END;

        CREATE TRIGGER IF NOT EXISTS posts_ad AFTER DELETE ON posts BEGIN
          DELETE FROM posts_fts WHERE post_id = old.id;
        END;

        CREATE TRIGGER IF NOT EXISTS posts_au AFTER UPDATE ON posts BEGIN
          DELETE FROM posts_fts WHERE post_id = old.id;
          INSERT INTO posts_fts(post_id, author_handle, author_name, content_text, note)
          VALUES (new.id, new.author_handle, COALESCE(new.author_name, ''), new.content_text, new.note);
        END;
      `);
    } catch {
      // Non-fatal: repository search seamlessly uses indexed LIKE fallback
    }
  }

  if (currentVersion < 2) {
    // One-time cleanup: move any already-tagged inbox posts into archived
    await db.execAsync(`
      UPDATE posts
      SET status = 'archived'
      WHERE status = 'inbox'
        AND EXISTS (SELECT 1 FROM post_tags WHERE post_tags.post_id = posts.id);
    `);
  }

  await db.execAsync(`PRAGMA user_version = ${CURRENT_SCHEMA_VERSION};`);
}
