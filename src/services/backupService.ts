import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { ThreadRepository } from '@/src/db/types';
import {
  buildMarkdownArchive,
  formatBackupDateStamp,
  parseBackupJson,
  serializeBackupJson,
} from '@/src/services/backupFormatter';
import type { ImportSummary } from '@/src/types/models';

export {
  buildMarkdownArchive,
  formatBackupDateStamp,
  parseBackupJson,
  serializeBackupJson,
};

function downloadFileOnWeb(filename: string, content: string, mimeType: string): void {
  if (typeof document === 'undefined') return;
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function saveAndShareTextFile(
  filename: string,
  content: string,
  mimeType: string
): Promise<void> {
  if (Platform.OS === 'web') {
    downloadFileOnWeb(filename, content, mimeType);
    return;
  }

  const file = new File(Paths.cache, filename);
  file.create({ overwrite: true });
  file.write(content);

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error('此裝置不支援系統分享匯出功能');
  }

  await Sharing.shareAsync(file.uri, {
    mimeType,
    dialogTitle: `匯出 ${filename}`,
  });
}

export async function exportJsonBackup(repo: ThreadRepository): Promise<string> {
  const payload = await repo.exportBackupPayload();
  const filename = `threadfolio-backup-${formatBackupDateStamp()}.json`;
  const json = serializeBackupJson(payload);
  await saveAndShareTextFile(filename, json, 'application/json');
  return filename;
}

export async function exportMarkdownArchive(repo: ThreadRepository): Promise<string> {
  const posts = await repo.queryPosts({});
  const filename = `threadfolio-archive-${formatBackupDateStamp()}.md`;
  const markdown = buildMarkdownArchive(posts);
  await saveAndShareTextFile(filename, markdown, 'text/markdown');
  return filename;
}

export async function pickAndImportJsonBackup(
  repo: ThreadRepository
): Promise<ImportSummary | null> {
  if (Platform.OS === 'web') {
    return new Promise((resolve, reject) => {
      if (typeof document === 'undefined') {
        resolve(null);
        return;
      }
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json';
      input.onchange = async () => {
        const picked = input.files?.[0];
        if (!picked) {
          resolve(null);
          return;
        }
        try {
          const text = await picked.text();
          const payload = parseBackupJson(text);
          const summary = await repo.importBackupPayload(payload);
          resolve(summary);
        } catch (err) {
          reject(err);
        }
      };
      input.click();
    });
  }

  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain'],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled || !result.assets?.[0]) {
    return null;
  }

  const file = new File(result.assets[0].uri);
  const raw = await file.text();
  const payload = parseBackupJson(raw);
  return repo.importBackupPayload(payload);
}
