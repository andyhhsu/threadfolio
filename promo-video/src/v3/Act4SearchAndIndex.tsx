import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';
import { IvoryStudioStage } from './IvoryStudioStage';

const Mark: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span
    style={{
      backgroundColor: '#F8DED5',
      color: '#9A381D',
      fontWeight: 700,
      padding: '2px 8px',
      borderRadius: 8,
    }}
  >
    {children}
  </span>
);

/**
 * Scene 4 (0 - 192f / 8.0 - 11.2s): Instant Search ("布丁") + Auto Tag & Author Index
 * 0-108f:   Search typing "布" (30f / 8.5s) -> "丁" (46f / 8.77s) -> 2 matched cards pop (58f / 8.97s)
 * 108-192f: Auto-categorized Tags & Authors cascade
 */
export const Act4SearchAndIndex: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isIndexPhase = frame >= 108;

  const searchIn = spring({ frame, fps, config: { damping: 14, stiffness: 185 } });
  const typedText = frame < 30 ? '' : frame < 46 ? '布' : '布丁';
  const showCaret = frame < 60 && Math.floor(frame / 8) % 2 === 0;
  const resultsIn = spring({ frame: frame - 58, fps, config: { damping: 13, stiffness: 180 } });
  const result2In = spring({ frame: frame - 66, fps, config: { damping: 13, stiffness: 180 } });

  const idxHeaderIn = spring({ frame: frame - 108, fps, config: { damping: 14, stiffness: 190 } });

  const TAGS = [
    { name: '#台北咖啡', count: 8, bg: '#FCECE6', fg: '#9E4226', dot: '#C45D3E' },
    { name: '#設計靈感', count: 6, bg: '#EAEFF7', fg: '#32517A', dot: '#4A73A8' },
    { name: '#京都散步', count: 5, bg: '#EBF3EC', fg: '#38573B', dot: '#4A704D' },
    { name: '#AI工作流', count: 4, bg: '#F4EDF8', fg: '#5D3C7A', dot: '#8257A8' },
    { name: '#拉麵名單', count: 3, bg: '#FBF2E1', fg: '#8A5A19', dot: '#C78529' },
  ];

  const AUTHORS = [
    { char: '台', name: '台北巷弄咖啡誌', handle: '@taipei.coffee.notes', count: '6 篇' },
    { char: '林', name: '林森設計筆記', handle: '@ui.craft.studio', count: '5 篇' },
    { char: '京', name: '京都慢旅手札', handle: '@kyoto.slowtravel', count: '4 篇' },
  ];

  return (
    <IvoryStudioStage>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 64px' }}>
        {!isIndexPhase ? (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 28,
                color: PALETTE.terracotta,
                letterSpacing: 2,
                marginBottom: 14,
                opacity: searchIn,
              }}
            >
              關鍵字即時全文搜尋
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 68,
                color: PALETTE.inkPrimary,
                marginBottom: 42,
                textAlign: 'center',
                transform: `translateY(${interpolate(searchIn, [0, 1], [40, 0])}px)`,
                opacity: searchIn,
              }}
            >
              打兩個字，一秒找回
            </div>

            {/* Enlarged Crisp Search Capsule */}
            <div
              style={{
                width: '100%',
                backgroundColor: '#FFFFFF',
                borderRadius: 999,
                border: `3px solid ${PALETTE.terracotta}`,
                padding: '24px 36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 20px 48px rgba(196, 93, 62, 0.16)',
                marginBottom: 34,
                transform: `scale(${interpolate(searchIn, [0, 1], [0.92, 1])})`,
                opacity: searchIn,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ fontSize: 32 }}>🔍</span>
                <span
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: typedText ? 700 : 400,
                    fontSize: 34,
                    color: typedText ? PALETTE.inkPrimary : PALETTE.inkMuted,
                  }}
                >
                  {typedText || '搜尋貼文、筆記或作者…'}
                  {showCaret ? <span style={{ color: PALETTE.terracotta }}>|</span> : null}
                </span>
              </div>
              {frame >= 58 ? (
                <span
                  style={{
                    padding: '8px 20px',
                    borderRadius: 999,
                    backgroundColor: PALETTE.terracottaSoft,
                    color: PALETTE.terracotta,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 22,
                    opacity: resultsIn,
                  }}
                >
                  命中 2 篇
                </span>
              ) : null}
            </div>

            {/* Matched Card 1 */}
            <div
              style={{
                width: '100%',
                backgroundColor: '#FFFFFF',
                borderRadius: 32,
                border: `2px solid ${PALETTE.paperBorder}`,
                padding: '28px 32px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 20px 44px rgba(42,33,24,0.08)',
                marginBottom: 22,
                transform: `translateY(${interpolate(resultsIn, [0, 1], [54, 0])}px)`,
                opacity: resultsIn,
              }}
            >
              <div style={{ position: 'absolute', top: -1, right: 34 }}>
                <svg width="24" height="36" viewBox="0 0 13 20">
                  <polygon points="0,0 13,0 13,20 6.5,15.2 0,20" fill={PALETTE.terracotta} />
                </svg>
              </div>
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 26, color: PALETTE.inkPrimary, marginBottom: 10 }}>
                台北巷弄咖啡誌 <span style={{ fontWeight: 400, fontSize: 21, color: PALETTE.inkMuted }}>@taipei.coffee.notes</span>
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 26, lineHeight: 1.55, color: PALETTE.inkPrimary, marginBottom: 14 }}>
                大安區靜巷八席手沖吧台，微苦焦糖<Mark>布丁</Mark>收尾非常平衡。
              </div>
              <div
                style={{
                  backgroundColor: PALETTE.paperSurface,
                  borderLeft: `5px solid ${PALETTE.terracotta}`,
                  borderRadius: 10,
                  padding: '10px 16px',
                  fontFamily: FONT_SERIF,
                  fontSize: 22,
                  color: PALETTE.inkSecondary,
                }}
              >
                筆記：週末約朋友去，招牌<Mark>布丁</Mark>每天限量要早點到！
              </div>
            </div>

            {/* Matched Card 2 */}
            <div
              style={{
                width: '100%',
                backgroundColor: '#FFFFFF',
                borderRadius: 32,
                border: `2px solid ${PALETTE.paperBorder}`,
                padding: '26px 32px',
                boxShadow: '0 16px 38px rgba(42,33,24,0.06)',
                transform: `translateY(${interpolate(result2In, [0, 1], [54, 0])}px)`,
                opacity: result2In,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 26, color: PALETTE.inkPrimary, marginBottom: 8 }}>
                京都慢旅手札 <span style={{ fontWeight: 400, fontSize: 21, color: PALETTE.inkMuted }}>@kyoto.slowtravel</span>
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 25, lineHeight: 1.52, color: PALETTE.inkPrimary }}>
                鴨川旁昭和純喫茶，深焙咖啡配硬質手工<Mark>布丁</Mark>，窗外整片秋日銀杏。
              </div>
            </div>
          </div>
        ) : (
          /* Phase 2: Auto Tags & Authors Directory Cascade */
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 28,
                color: PALETTE.terracotta,
                letterSpacing: 2,
                marginBottom: 14,
                opacity: idxHeaderIn,
              }}
            >
              自動分類索引
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 66,
                color: PALETTE.inkPrimary,
                marginBottom: 42,
                textAlign: 'center',
                transform: `translateY(${interpolate(idxHeaderIn, [0, 1], [36, 0])}px)`,
                opacity: idxHeaderIn,
              }}
            >
              標籤與作者，整齊歸位
            </div>

            {/* Cascading Tag Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginBottom: 40 }}>
              {TAGS.map((tag, i) => {
                const s = spring({ frame: frame - 114 - i * 5, fps, config: { damping: 12, stiffness: 220 } });
                return (
                  <div
                    key={tag.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '16px 28px',
                      borderRadius: 999,
                      backgroundColor: tag.bg,
                      color: tag.fg,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 29,
                      boxShadow: '0 8px 20px rgba(42,33,24,0.06)',
                      transform: `scale(${interpolate(s, [0, 1], [0.7, 1])})`,
                      opacity: s,
                    }}
                  >
                    <span style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: tag.dot }} />
                    <span>{tag.name}</span>
                    <span style={{ opacity: 0.72, fontSize: 24 }}>{tag.count}</span>
                  </div>
                );
              })}
            </div>

            {/* Authors Directory Card */}
            <div
              style={{
                width: '100%',
                backgroundColor: '#FFFFFF',
                borderRadius: 34,
                border: `2px solid ${PALETTE.paperBorder}`,
                boxShadow: '0 22px 48px rgba(42,33,24,0.08)',
                overflow: 'hidden',
              }}
            >
              {AUTHORS.map((a, idx) => {
                const rowS = spring({ frame: frame - 130 - idx * 6, fps, config: { damping: 14, stiffness: 190 } });
                return (
                  <div
                    key={a.handle}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '26px 34px',
                      borderTop: idx > 0 ? `1.5px solid ${PALETTE.paperBorder}` : 'none',
                      transform: `translateX(${interpolate(rowS, [0, 1], [60, 0])}px)`,
                      opacity: rowS,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                      <div
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: 99,
                          backgroundColor: PALETTE.paperSurface,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontFamily: FONT_SERIF,
                          fontWeight: 700,
                          fontSize: 28,
                          color: PALETTE.terracotta,
                        }}
                      >
                        {a.char}
                      </div>
                      <div>
                        <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 28, color: PALETTE.inkPrimary }}>
                          {a.name}
                        </div>
                        <div style={{ fontFamily: FONT_SANS, fontSize: 21, color: PALETTE.inkMuted }}>
                          {a.handle}
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        padding: '8px 20px',
                        borderRadius: 999,
                        backgroundColor: PALETTE.paperSurface,
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: 22,
                        color: PALETTE.inkSecondary,
                      }}
                    >
                      {a.count} ›
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};
