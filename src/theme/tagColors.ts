import type { TagColorKey } from '@/src/types/models';

export interface TagColorSwatch {
  key: TagColorKey;
  label: string;
  lightBg: string;
  lightText: string;
  darkBg: string;
  darkText: string;
  dot: string;
}

export const TAG_PALETTE: TagColorSwatch[] = [
  {
    key: 'terracotta',
    label: '陶土紅',
    lightBg: '#F6E5DE',
    lightText: '#9E4226',
    darkBg: '#3D251E',
    darkText: '#F09A82',
    dot: '#C45D3E',
  },
  {
    key: 'sage',
    label: '鼠尾草',
    lightBg: '#E6EFE7',
    lightText: '#38573B',
    darkBg: '#223325',
    darkText: '#95BF99',
    dot: '#4F6F52',
  },
  {
    key: 'amber',
    label: '暖琥珀',
    lightBg: '#F8EDD6',
    lightText: '#8C5C14',
    darkBg: '#392E1A',
    darkText: '#ECC06F',
    dot: '#C58624',
  },
  {
    key: 'indigo',
    label: '靛青墨',
    lightBg: '#E6EAF4',
    lightText: '#384C7A',
    darkBg: '#232B3D',
    darkText: '#9CB3E8',
    dot: '#4E679E',
  },
  {
    key: 'plum',
    label: '梅子紫',
    lightBg: '#F1E6F0',
    lightText: '#6F3D6B',
    darkBg: '#362335',
    darkText: '#D5A0D1',
    dot: '#8E5389',
  },
  {
    key: 'ochre',
    label: '暖栗棕',
    lightBg: '#EFE7DD',
    lightText: '#6B4C32',
    darkBg: '#352B21',
    darkText: '#D2B394',
    dot: '#8D6748',
  },
  {
    key: 'mist',
    label: '霧海藍',
    lightBg: '#E3EFF1',
    lightText: '#2F6069',
    darkBg: '#1F3135',
    darkText: '#8DC6D0',
    dot: '#44828E',
  },
  {
    key: 'slate',
    label: '石板灰',
    lightBg: '#EAE8E4',
    lightText: '#4F4C46',
    darkBg: '#2E2C29',
    darkText: '#BDB7AE',
    dot: '#6F6A62',
  },
];

export const TAG_COLOR_MAP: Record<TagColorKey, TagColorSwatch> = TAG_PALETTE.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<TagColorKey, TagColorSwatch>
);

export function getTagSwatch(key: TagColorKey, isDark: boolean) {
  const swatch = TAG_COLOR_MAP[key] ?? TAG_PALETTE[0];
  return {
    bg: isDark ? swatch.darkBg : swatch.lightBg,
    text: isDark ? swatch.darkText : swatch.lightText,
    dot: swatch.dot,
  };
}

export function pickTagColorForName(name: string): TagColorKey {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return TAG_PALETTE[hash % TAG_PALETTE.length].key;
}
