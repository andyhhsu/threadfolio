import { Platform } from 'react-native';
import type { TagColorKey } from '@/src/types/models';

export interface EditorialColors {
  bgCanvas: string;
  bgCard: string;
  bgSurface: string;
  bgElevated: string;
  bgToast: string;
  toastText: string;
  toastAction: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnAccent: string;
  accent: string;
  accentSoft: string;
  star: string;
  starSoft: string;
  sage: string;
  sageSoft: string;
  danger: string;
  dangerSoft: string;
  goldFoil: string;
  goldFoilText: string;
  goldFoilBorder: string;
  pine: string;
  pineSoft: string;
  pineBorder: string;
  pineText: string;
  switchThumb: string;
  overlay: string;
  shadowColor: string;
}

export const LIGHT_COLORS: EditorialColors = {
  bgCanvas: '#FAF7F2',
  bgCard: '#FFFFFF',
  bgSurface: '#F2ECE1',
  bgElevated: '#FFFDF9',
  bgToast: '#24201C',
  toastText: '#FAF7F2',
  toastAction: '#F0A28A',
  borderSubtle: '#E8DFD1',
  borderStrong: '#D6C9B6',
  textPrimary: '#1F1D1A',
  textSecondary: '#665F56',
  textMuted: '#72695E',
  textOnAccent: '#FFFDF9',
  accent: '#C45D3E',
  accentSoft: '#F8E9E3',
  star: '#C58624',
  starSoft: '#FBF1DD',
  sage: '#4F6F52',
  sageSoft: '#E7EFE8',
  danger: '#B8423B',
  dangerSoft: '#F9E6E5',
  goldFoil: '#D4A853',
  goldFoilText: '#B88326',
  goldFoilBorder: '#EAD9B5',
  pine: '#2E593F',
  pineSoft: '#EAF3EC',
  pineBorder: '#B7D4C0',
  pineText: '#244A34',
  switchThumb: '#FFFDF9',
  overlay: 'rgba(26, 22, 18, 0.42)',
  shadowColor: '#2A2118',
};

export const DARK_COLORS: EditorialColors = {
  bgCanvas: '#161412',
  bgCard: '#211E1B',
  bgSurface: '#2B2723',
  bgElevated: '#282420',
  bgToast: '#F4EFE6',
  toastText: '#161412',
  toastAction: '#C45D3E',
  borderSubtle: '#35302B',
  borderStrong: '#4A433B',
  textPrimary: '#F4EFE6',
  textSecondary: '#ABA397',
  textMuted: '#9B9286',
  textOnAccent: '#161412',
  accent: '#E07A5F',
  accentSoft: '#3A2620',
  star: '#E2A84B',
  starSoft: '#372E1E',
  sage: '#7CA380',
  sageSoft: '#223124',
  danger: '#E06B64',
  dangerSoft: '#3A2220',
  goldFoil: '#E0B866',
  goldFoilText: '#F0CB75',
  goldFoilBorder: '#4A3C22',
  pine: '#2A563C',
  pineSoft: '#1E3327',
  pineBorder: '#3B664C',
  pineText: '#9ED1AF',
  switchThumb: '#F4EFE6',
  overlay: 'rgba(11, 10, 9, 0.66)',
  shadowColor: '#0B0A09',
};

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

export const FONTS = {
  serifRegular: Platform.select({
    web: '"Noto Serif TC", Georgia, "Times New Roman", serif',
    ios: 'PingFangTC-Regular',
    default: 'serif',
  })!,
  serifSemiBold: Platform.select({
    web: '"Noto Serif TC", Georgia, "Times New Roman", serif',
    ios: 'PingFangTC-Semibold',
    default: 'serif',
  })!,
  serifBold: Platform.select({
    web: '"Noto Serif TC", Georgia, "Times New Roman", serif',
    ios: 'PingFangTC-Semibold',
    default: 'serif',
  })!,
  sansRegular: Platform.select({
    web: '"Noto Sans TC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    ios: 'PingFangTC-Regular',
    default: 'sans-serif',
  })!,
  sansMedium: Platform.select({
    web: '"Noto Sans TC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    ios: 'PingFangTC-Medium',
    default: 'sans-serif-medium',
  })!,
  sansBold: Platform.select({
    web: '"Noto Sans TC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    ios: 'PingFangTC-Semibold',
    default: 'sans-serif',
  })!,
};

export const RADII = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};
