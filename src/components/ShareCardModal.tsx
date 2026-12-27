import { Asset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Download, Share2, Sun, Moon, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, {
  ClipPath,
  Defs,
  G,
  Image as SvgImage,
  Line,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { COMPANION_IMAGES } from '@/src/services/companionAssets';
import {
  COMPANION_BY_ID,
  getIntimacyInfo,
  getUnlockedQuotes,
  RARITY_META,
} from '@/src/services/companions';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { SavedPost } from '@/src/types/models';
import { triggerLightHaptic, triggerSuccessHaptic } from '@/src/utils/haptics';
import { sanitizePostText } from '@/src/utils/postText';

export type ShareCardTarget =
  | {
      kind: 'companion';
      companionId: string;
      ownedCount: number;
    }
  | {
      kind: 'post';
      post: SavedPost;
      activeCompanionId: string | null;
    };

interface ShareCardModalProps {
  visible: boolean;
  target: ShareCardTarget | null;
  onClose: () => void;
  onExported?: (msg: string) => void;
}

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < len ? bytes[i + 1] : 0;
    const b2 = i + 2 < len ? bytes[i + 2] : 0;
    const trip = (b0 << 16) | (b1 << 8) | b2;
    out += B64_CHARS[(trip >> 18) & 63];
    out += B64_CHARS[(trip >> 12) & 63];
    out += i + 1 < len ? B64_CHARS[(trip >> 6) & 63] : '=';
    out += i + 2 < len ? B64_CHARS[trip & 63] : '=';
  }
  return out;
}

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/^data:[^;]+;base64,/, '').replace(/[^A-Za-z0-9+/=]/g, '');
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const byteLen = Math.max(0, (clean.length * 3) / 4 - padding);
  const out = new Uint8Array(byteLen);
  let ptr = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = B64_CHARS.indexOf(clean[i]);
    const c1 = B64_CHARS.indexOf(clean[i + 1]);
    const c2 = clean[i + 2] === '=' ? 0 : B64_CHARS.indexOf(clean[i + 2]);
    const c3 = clean[i + 3] === '=' ? 0 : B64_CHARS.indexOf(clean[i + 3]);
    const trip = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3;
    if (ptr < byteLen) out[ptr++] = (trip >> 16) & 255;
    if (ptr < byteLen) out[ptr++] = (trip >> 8) & 255;
    if (ptr < byteLen) out[ptr++] = trip & 255;
  }
  return out;
}

function wrapEditorialLines(raw: string, maxUnits: number, maxLines: number): string[] {
  const cleaned = raw.replace(/\r/g, '').trim();
  if (!cleaned) return [];

  const paragraphs = cleaned.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      if (lines.length > 0 && lines[lines.length - 1] !== '') {
        lines.push('');
      }
      if (lines.length >= maxLines) break;
      continue;
    }

    let current = '';
    let units = 0;
    for (const ch of Array.from(trimmed)) {
      const code = ch.codePointAt(0) ?? 0;
      const w = code > 0x2e7f ? 1 : 0.56;
      if (units + w > maxUnits && current.length > 0) {
        lines.push(current);
        current = ch;
        units = w;
        if (lines.length >= maxLines) break;
      } else {
        current += ch;
        units += w;
      }
    }
    if (lines.length >= maxLines) {
      const last = lines[maxLines - 1] ?? '';
      lines[maxLines - 1] = last.slice(0, Math.max(1, last.length - 1)) + '…';
      return lines.slice(0, maxLines);
    }
    if (current) {
      lines.push(current);
      if (lines.length >= maxLines && paragraphs.indexOf(para) < paragraphs.length - 1) {
        lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…';
        return lines.slice(0, maxLines);
      }
    }
  }

  return lines.slice(0, maxLines);
}

async function resolveCompanionPortraitDataUri(companionId: string | null): Promise<string | null> {
  if (!companionId) return null;
  const rawMod = COMPANION_IMAGES[companionId];
  if (!rawMod) return null;

  try {
    if (Platform.OS === 'web') {
      let uri = '';
      if (typeof rawMod === 'string') {
        uri = rawMod;
      } else if (typeof rawMod === 'object' && rawMod !== null && 'uri' in rawMod) {
        uri = String((rawMod as { uri: string }).uri);
      } else if (typeof rawMod === 'number') {
        uri = Asset.fromModule(rawMod).uri;
      }
      if (!uri) return null;
      const res = await fetch(uri);
      const blob = await res.blob();
      return await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    }

    if (typeof rawMod === 'number') {
      const asset = Asset.fromModule(rawMod);
      await asset.downloadAsync();
      const localUri = asset.localUri ?? asset.uri;
      if (!localUri) return null;
      const ab = await new File(localUri).arrayBuffer();
      return `data:image/jpeg;base64,${bytesToBase64(new Uint8Array(ab))}`;
    }
  } catch {
    return null;
  }
  return null;
}

export const ShareCardModal: React.FC<ShareCardModalProps> = ({
  visible,
  target,
  onClose,
  onExported,
}) => {
  const { colors, fonts, radii, isDark } = useEditorialTheme();
  const [cardDark, setCardDark] = useState(isDark);
  const [portraitUri, setPortraitUri] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const svgRef = useRef<Svg | null>(null);
  const webWrapRef = useRef<React.ComponentRef<typeof View> | null>(null);

  useEffect(() => {
    if (visible) {
      setCardDark(isDark);
    }
  }, [visible, isDark]);

  const companionIdForArt =
    target?.kind === 'companion'
      ? target.companionId
      : target?.kind === 'post'
        ? target.activeCompanionId
        : null;

  useEffect(() => {
    let active = true;
    if (!visible || !companionIdForArt) {
      setPortraitUri(null);
      return;
    }
    void resolveCompanionPortraitDataUri(companionIdForArt).then((uri) => {
      if (active) setPortraitUri(uri);
    });
    return () => {
      active = false;
    };
  }, [visible, companionIdForArt]);

  const palette = useMemo(
    () =>
      cardDark
        ? {
            outer: '#151311',
            paper: '#201D1A',
            surface: '#2A2622',
            border: '#3B342D',
            ink: '#F5EFE6',
            sub: '#B5ACA0',
            muted: '#9B9286',
            accent: '#E07A5F',
            accentSoft: '#3A2620',
          }
        : {
            outer: '#EFE9DE',
            paper: '#FAF7F2',
            surface: '#FFFFFF',
            border: '#E2D8C8',
            ink: '#1F1D1A',
            sub: '#645D54',
            muted: '#72695E',
            accent: '#C45D3E',
            accentSoft: '#F8E9E3',
          },
    [cardDark]
  );

  if (!visible || !target) return null;

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    triggerLightHaptic();

    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const filename =
      target.kind === 'companion'
        ? `cuijian-companion-${target.companionId}-${stamp}.png`
        : `cuijian-quote-${stamp}.png`;

    try {
      if (Platform.OS === 'web') {
        const hostNode = webWrapRef.current as unknown as HTMLElement | null;
        const svgEl = hostNode?.querySelector?.('svg');
        if (!svgEl) throw new Error('找不到圖卡畫布');

        const clone = svgEl.cloneNode(true) as SVGSVGElement;
        clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        clone.setAttribute('width', '1080');
        clone.setAttribute('height', '1350');
        const xml = new XMLSerializer().serializeToString(clone);
        const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;

        const pngBlob = await new Promise<Blob>((resolve, reject) => {
          const img = new window.Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = 1080;
            canvas.height = 1350;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              reject(new Error('無法初始化畫布'));
              return;
            }
            ctx.drawImage(img, 0, 0, 1080, 1350);
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error('輸出 PNG 失敗'))),
              'image/png',
              1
            );
          };
          img.onerror = () => reject(new Error('載入圖卡影像失敗'));
          img.src = svgDataUrl;
        });

        // Try native Web Share on iPhone / mobile browsers first
        const nav = window.navigator as Navigator & {
          canShare?: (data?: ShareData) => boolean;
        };
        const fileObj = new window.File([pngBlob], filename, { type: 'image/png' });
        if (
          /iPhone|iPad|iPod|Android/i.test(nav.userAgent) &&
          nav.canShare?.({ files: [fileObj] })
        ) {
          await nav.share({
            files: [fileObj],
            title: '脆箋 · Threads 私人書籤',
          });
          onExported?.('已開啟分享選單');
        } else {
          const dlUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = dlUrl;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(dlUrl);
          onExported?.('已下載高解析分享圖卡（1080×1350）');
        }
        onClose();
        return;
      }

      // Native Android / iOS via react-native-svg toDataURL
      const svgInstance = svgRef.current as unknown as {
        toDataURL?: (cb: (b64: string) => void, opts?: { width?: number; height?: number }) => void;
      } | null;

      if (!svgInstance?.toDataURL) {
        throw new Error('此裝置暫不支援圖卡匯出');
      }

      const b64 = await new Promise<string>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('圖卡算圖逾時')), 8000);
        svgInstance.toDataURL!(
          (data) => {
            clearTimeout(timer);
            if (data) resolve(data);
            else reject(new Error('空白圖卡資料'));
          },
          { width: 1080, height: 1350 }
        );
      });

      const outFile = new File(Paths.cache, filename);
      outFile.create({ overwrite: true });
      outFile.write(base64ToBytes(b64));

      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        throw new Error('此裝置不支援系統分享');
      }
      triggerSuccessHaptic();
      await Sharing.shareAsync(outFile.uri, {
        mimeType: 'image/png',
        dialogTitle: '分享脆箋圖卡至 Threads / 限時動態',
      });
      onExported?.('圖卡已匯出');
      onClose();
    } catch (err) {
      onExported?.(err instanceof Error ? err.message : '匯出分享卡失敗');
    } finally {
      setExporting(false);
    }
  };

  const renderSvgContent = () => {
    if (target.kind === 'companion') {
      const def = COMPANION_BY_ID[target.companionId];
      if (!def) return null;
      const rMeta = RARITY_META[def.rarity];
      const intimacy = getIntimacyInfo(Math.max(1, target.ownedCount));
      const quotes = getUnlockedQuotes(def.id, Math.max(1, target.ownedCount));
      const quoteLines = wrapEditorialLines(`「${quotes[0] ?? def.quotes[0]}」`, 18.5, 3);

      return (
        <>
          <Defs>
            <ClipPath id="companionClip">
              <Rect x="250" y="250" width="580" height="580" rx="58" ry="58" />
            </ClipPath>
          </Defs>

          {/* Outer Desk Backdrop & Inner Handmade Washi Sheet */}
          <Rect x="0" y="0" width="1080" height="1350" fill={palette.outer} />
          <Rect
            x="56"
            y="56"
            width="968"
            height="1238"
            rx="54"
            ry="54"
            fill={palette.paper}
            stroke={rMeta.ringColor}
            strokeWidth="4"
          />
          <Rect
            x="76"
            y="76"
            width="928"
            height="1198"
            rx="42"
            ry="42"
            fill="none"
            stroke={palette.border}
            strokeWidth="2"
          />

          {/* Signature Terracotta Bookmark Ribbon */}
          <Polygon
            points="870,56 934,56 934,158 902,134 870,158"
            fill={palette.accent}
          />

          {/* Top Editorial Eyebrow */}
          <SvgText
            x="540"
            y="146"
            fill={palette.muted}
            fontSize="24"
            fontWeight="700"
            letterSpacing="4"
            textAnchor="middle"
          >
            脆箋 · 紙藝小夥伴圖鑑
          </SvgText>

          {/* Rarity + Limited Pill */}
          <Rect
            x={def.limitedTag ? '320' : '415'}
            y="174"
            width={def.limitedTag ? '440' : '250'}
            height="50"
            rx="25"
            ry="25"
            fill={def.limitedTag ? '#2E593F' : cardDark ? rMeta.badgeBgDark : rMeta.badgeBgLight}
          />
          <SvgText
            x="540"
            y="208"
            fill={
              def.limitedTag
                ? '#FFFDF9'
                : cardDark
                  ? rMeta.badgeTextDark
                  : rMeta.badgeTextLight
            }
            fontSize="24"
            fontWeight="700"
            textAnchor="middle"
          >
            {def.limitedTag
              ? `${def.limitedTag} · ${rMeta.label} ${'★'.repeat(intimacy.stars)}`
              : `${rMeta.label} · ${intimacy.label} ${'★'.repeat(intimacy.stars)}`}
          </SvgText>

          {/* Portrait Plinth */}
          <Rect
            x="244"
            y="244"
            width="592"
            height="592"
            rx="64"
            ry="64"
            fill={palette.surface}
            stroke={rMeta.ringColor}
            strokeWidth="5"
          />
          {portraitUri ? (
            <SvgImage
              x="250"
              y="250"
              width="580"
              height="580"
              href={portraitUri}
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#companionClip)"
            />
          ) : null}

          {/* Name & Title */}
          <SvgText
            x="540"
            y="916"
            fill={palette.ink}
            fontSize="58"
            fontWeight="700"
            textAnchor="middle"
          >
            {def.name}・{def.nickname}
          </SvgText>
          <SvgText
            x="540"
            y="972"
            fill={palette.accent}
            fontSize="30"
            fontWeight="700"
            textAnchor="middle"
          >
            {def.title}
          </SvgText>

          {/* Quote Box */}
          <Rect
            x="130"
            y="1014"
            width="820"
            height="168"
            rx="28"
            ry="28"
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth="2"
          />
          {quoteLines.map((ln, idx) => (
            <SvgText
              key={idx}
              x="540"
              y={1074 + idx * 44}
              fill={palette.ink}
              fontSize="30"
              fontWeight="500"
              textAnchor="middle"
            >
              {ln}
            </SvgText>
          ))}

          {/* Bottom Colophon */}
          <Line
            x1="150"
            y1="1216"
            x2="930"
            y2="1216"
            stroke={palette.border}
            strokeWidth="2"
          />
          <SvgText
            x="540"
            y="1254"
            fill={palette.muted}
            fontSize="24"
            fontWeight="700"
            textAnchor="middle"
          >
            脆箋 — 免登入・零廣告・純本機 Threads 私人書籤
          </SvgText>
        </>
      );
    }

    // Mode 2: Post Editorial Quote Card
    const { post } = target;
    const excerptSource =
      sanitizePostText(post.contentText) ||
      '在 Threads 遇見值得細細留存的文字，收納於私人紙箋書庫。';
    const bodyLines = wrapEditorialLines(excerptSource, 18.2, post.note.trim() ? 8 : 11);
    const noteLines = post.note.trim() ? wrapEditorialLines(post.note.trim(), 19.5, 4) : [];
    const tagLine =
      post.tags.length > 0
        ? post.tags
            .slice(0, 4)
            .map((t) => `#${t.name}`)
            .join('   ')
        : '';
    const dateStr = new Date(post.createdAt).toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });

    const bodyStartY = 304;
    const bodyLineHeight = 56;
    const afterBodyY = bodyStartY + Math.max(1, bodyLines.length) * bodyLineHeight + 28;
    const noteBoxHeight = noteLines.length > 0 ? 58 + noteLines.length * 44 : 0;

    return (
      <>
        <Defs>
          <ClipPath id="miniBuddyClip">
            <Rect x="820" y="1144" width="96" height="96" rx="24" ry="24" />
          </ClipPath>
        </Defs>

        <Rect x="0" y="0" width="1080" height="1350" fill={palette.outer} />
        <Rect
          x="56"
          y="56"
          width="968"
          height="1238"
          rx="54"
          ry="54"
          fill={palette.paper}
          stroke={palette.border}
          strokeWidth="3"
        />

        {/* Signature Terracotta Bookmark Ribbon */}
        <Polygon
          points="864,56 930,56 930,164 897,138 864,164"
          fill={palette.accent}
        />

        {/* Author & Date Header */}
        <Rect
          x="128"
          y="138"
          width="74"
          height="74"
          rx="37"
          ry="37"
          fill={palette.accentSoft}
        />
        <SvgText
          x="165"
          y="187"
          fill={palette.accent}
          fontSize="36"
          fontWeight="700"
          textAnchor="middle"
        >
          {(post.authorName || post.authorHandle || 'T').replace(/^@/, '').slice(0, 1).toUpperCase()}
        </SvgText>
        <SvgText x="224" y="170" fill={palette.ink} fontSize="34" fontWeight="700">
          {post.authorName || `@${post.authorHandle}`}
        </SvgText>
        <SvgText x="224" y="206" fill={palette.muted} fontSize="24" fontWeight="500">
          @{post.authorHandle} · 收藏於 {dateStr}
        </SvgText>

        <Line
          x1="128"
          y1="242"
          x2="952"
          y2="242"
          stroke={palette.border}
          strokeWidth="2"
        />

        {/* Editorial Body Lines */}
        {bodyLines.map((ln, idx) => (
          <SvgText
            key={idx}
            x="132"
            y={bodyStartY + idx * bodyLineHeight}
            fill={palette.ink}
            fontSize="38"
            fontWeight="600"
          >
            {ln}
          </SvgText>
        ))}

        {/* Personal Note Pull-Quote Block */}
        {noteLines.length > 0 ? (
          <G>
            <Rect
              x="132"
              y={afterBodyY}
              width="816"
              height={noteBoxHeight}
              rx="24"
              ry="24"
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth="2"
            />
            <Rect
              x="132"
              y={afterBodyY}
              width="12"
              height={noteBoxHeight}
              rx="6"
              ry="6"
              fill={palette.accent}
            />
            {noteLines.map((ln, idx) => (
              <SvgText
                key={idx}
                x="168"
                y={afterBodyY + 52 + idx * 44}
                fill={palette.sub}
                fontSize="30"
                fontWeight="700"
              >
                {idx === 0 ? `✎ ${ln}` : ln}
              </SvgText>
            ))}
          </G>
        ) : null}

        {/* Tags Pill Text */}
        {tagLine ? (
          <SvgText
            x="132"
            y="1126"
            fill={palette.accent}
            fontSize="28"
            fontWeight="700"
          >
            {tagLine}
          </SvgText>
        ) : null}

        {/* Bottom Brand Colophon + Active Companion Seal */}
        <Line
          x1="128"
          y1="1156"
          x2={portraitUri ? '796' : '952'}
          y2="1156"
          stroke={palette.border}
          strokeWidth="2"
        />
        <SvgText x="132" y="1202" fill={palette.ink} fontSize="34" fontWeight="700">
          脆箋
        </SvgText>
        <SvgText x="218" y="1201" fill={palette.muted} fontSize="24" fontWeight="600">
          · Threads 專屬私人書籤
        </SvgText>
        <SvgText x="132" y="1238" fill={palette.muted} fontSize="21" fontWeight="500">
          免登入帳號 · 完全零廣告 · 純本機儲存
        </SvgText>

        {portraitUri ? (
          <>
            <Rect
              x="816"
              y="1140"
              width="104"
              height="104"
              rx="26"
              ry="26"
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth="3"
            />
            <SvgImage
              x="820"
              y="1144"
              width="96"
              height="96"
              href={portraitUri}
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#miniBuddyClip)"
            />
          </>
        ) : null}
      </>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={onClose}
        />

        <View
          style={[
            styles.modalCard,
            {
              backgroundColor: colors.bgCanvas,
              borderColor: colors.borderSubtle,
              borderRadius: radii.xl,
            },
          ]}
        >
          {/* Top Bar */}
          <View style={styles.topRow}>
            <Text
              style={[
                styles.modalTitle,
                { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
              ]}
            >
              {target.kind === 'companion' ? '小夥伴圖卡' : '和紙書摘卡'}
            </Text>

            <View style={styles.topRightActions}>
              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  setCardDark((d) => !d);
                }}
                style={[
                  styles.themeToggle,
                  { backgroundColor: colors.bgSurface, borderRadius: radii.pill },
                ]}
              >
                {cardDark ? (
                  <Moon size={14} color={colors.accent} />
                ) : (
                  <Sun size={14} color={colors.star} />
                )}
                <Text
                  style={[
                    styles.themeToggleText,
                    { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                  ]}
                >
                  {cardDark ? '夜讀卡' : '米白卡'}
                </Text>
              </Pressable>

              <Pressable
                onPress={onClose}
                hitSlop={10}
                style={[styles.closeBtn, { backgroundColor: colors.bgSurface }]}
              >
                <X size={16} color={colors.textSecondary} />
              </Pressable>
            </View>
          </View>

          {/* Live 4:5 Vector Card Preview */}
          <View ref={webWrapRef} collapsable={false} style={styles.previewWrap}>
            <View
              style={[
                styles.svgShadowFrame,
                { borderColor: colors.borderSubtle, borderRadius: 18 },
              ]}
            >
              <Svg
                ref={svgRef}
                width={296}
                height={370}
                viewBox="0 0 1080 1350"
              >
                {renderSvgContent()}
              </Svg>
            </View>
          </View>

          <Text
            style={[
              styles.hintText,
              { color: colors.textMuted, fontFamily: fonts.sansRegular },
            ]}
          >
            輸出 1080×1350 PNG，適用於 Threads 與限時動態
          </Text>

          <Pressable
            disabled={exporting}
            onPress={() => void handleExport()}
            style={({ pressed }) => [
              styles.exportBtn,
              {
                backgroundColor: colors.accent,
                borderRadius: radii.pill,
                opacity: pressed || exporting ? 0.84 : 1,
              },
            ]}
          >
            {exporting ? (
              <ActivityIndicator size="small" color={colors.textOnAccent} />
            ) : Platform.OS === 'web' ? (
              <Download size={16} color={colors.textOnAccent} />
            ) : (
              <Share2 size={16} color={colors.textOnAccent} />
            )}
            <Text
              style={[
                styles.exportBtnText,
                { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
              ]}
            >
              {exporting
                ? '繪製圖卡中…'
                : Platform.OS === 'web'
                  ? '下載圖卡'
                  : '分享圖卡'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
  },
  topRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17.5,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  themeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  themeToggleText: {
    fontSize: 12,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  svgShadowFrame: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  hintText: {
    fontSize: 11.5,
    textAlign: 'center',
    marginBottom: 12,
  },
  exportBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
  },
  exportBtnText: {
    fontSize: 14.5,
  },
});
