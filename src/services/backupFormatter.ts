import { normalizeCompanionState } from '@/src/services/companions';
import type { BackupPayloadV1, SavedPost } from '@/src/types/models';

export function formatBackupDateStamp(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function serializeBackupJson(payload: BackupPayloadV1): string {
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(raw: string): BackupPayloadV1 {
  const parsed = JSON.parse(raw) as Partial<BackupPayloadV1>;
  if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.posts)) {
    throw new Error('備份檔案格式不符（需為 ThreadFolio JSON v1）');
  }
  return {
    version: 1,
    app: 'ThreadFolio',
    exportedAt: parsed.exportedAt ?? new Date().toISOString(),
    tags: Array.isArray(parsed.tags) ? parsed.tags : [],
    posts: parsed.posts,
    ...(parsed.companionState
      ? { companionState: normalizeCompanionState(parsed.companionState) }
      : {}),
  };
}

export function buildMarkdownArchive(posts: SavedPost[], exportedAt = new Date()): string {
  const lines: string[] = [
    '# 脆箋 — Threads 文章收藏彙整',
    '',
    `> 匯出時間：${exportedAt.toLocaleString('zh-TW')}｜共 ${posts.length} 篇收藏`,
    '',
    '---',
    '',
  ];

  for (const post of posts) {
    const authorLabel = post.authorName
      ? `${post.authorName} (@${post.authorHandle})`
      : `@${post.authorHandle}`;
    const starBadge = post.isStarred ? ' ★' : '';
    const statusBadge = post.status === 'archived' ? '（已歸檔）' : '';
    const dateStr = new Date(post.createdAt).toLocaleDateString('zh-TW');

    lines.push(`## ${authorLabel}${starBadge}${statusBadge}`);
    lines.push('');
    lines.push(`- **原文連結**：${post.canonicalUrl}`);
    lines.push(`- **收藏日期**：${dateStr}`);
    if (post.tags.length > 0) {
      lines.push(`- **標籤**：${post.tags.map((t) => `#${t.name}`).join(' ')}`);
    }
    lines.push('');

    if (post.contentText.trim()) {
      lines.push(post.contentText.trim());
      lines.push('');
    }

    if (post.note.trim()) {
      lines.push(`> **個人筆記**：${post.note.trim().replace(/\n/g, '\n> ')}`);
      lines.push('');
    }

    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}
