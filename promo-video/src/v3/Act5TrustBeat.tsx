import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';

/**
 * Scene 5 (0 - 108f / 11.2 - 13.0s): Apple "Don't Blink" Trust Triple-Beat Slam
 * 0-36f:   免登入帳號 (Ivory + Sage)
 * 36-72f:  完全零廣告 (Terracotta Editorial Punch)
 * 72-108f: 純本機儲存 (Warm Charcoal Night-Read Contrast Punch)
 */
export const Act5TrustBeat: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beat = frame < 36 ? 0 : frame < 72 ? 1 : 2;
  const localFrame = frame - beat * 36;
  const pop = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 260 } });

  const configs = [
    {
      bg: '#FAF7F2',
      badgeBg: PALETTE.sageSoft,
      badgeFg: '#2F4D32',
      badge: '✓ 零盜帳風險',
      title: '免登入帳號',
      titleColor: PALETTE.inkPrimary,
      sub: '不用輸入 Threads 或 IG 密碼',
      subColor: PALETTE.inkSecondary,
    },
    {
      bg: PALETTE.terracotta,
      badgeBg: 'rgba(255,253,249,0.2)',
      badgeFg: '#FFFDF9',
      badge: '✓ 純粹安靜',
      title: '完全零廣告',
      titleColor: '#FFFDF9',
      sub: '無插頁廣告・無第三方行為追蹤',
      subColor: 'rgba(255,253,249,0.88)',
    },
    {
      bg: '#1A1714',
      badgeBg: 'rgba(224,122,95,0.22)',
      badgeFg: '#F3B69D',
      badge: '✓ 支援米白／夜讀雙主題',
      title: '純本機儲存',
      titleColor: '#FAF7F2',
      sub: '資料 100% 留你手機・隨時一鍵備份',
      subColor: '#B8AEA2',
    },
  ];

  const cfg = configs[beat];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: cfg.bg,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 72px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          transform: `scale(${interpolate(pop, [0, 1], [1.2, 1])})`,
          opacity: pop,
        }}
      >
        <div
          style={{
            padding: '12px 32px',
            borderRadius: 999,
            backgroundColor: cfg.badgeBg,
            color: cfg.badgeFg,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: 2,
            marginBottom: 34,
          }}
        >
          {cfg.badge}
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 130,
            color: cfg.titleColor,
            letterSpacing: 4,
            lineHeight: 1.12,
          }}
        >
          {cfg.title}
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 36,
            color: cfg.subColor,
            marginTop: 28,
          }}
        >
          {cfg.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};
