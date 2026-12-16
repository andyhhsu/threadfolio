// Use native system Noto Sans CJK / Noto Serif CJK on Android and PingFang TC on iOS
// to avoid bundling ~51 MB of redundant CJK TTF files inside the app binary & OTA bundles.
export const EDITORIAL_FONT_MAP: Record<string, number> = {};
