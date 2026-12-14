import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';
import { IvoryStudioStage } from './IvoryStudioStage';

/**
 * Scene 6 (0 - 120f / 13.0 - 15.0s): Universal Sunlit Warm Ivory Finale
 */
export const Act6IvoryFinale: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconIn = spring({ frame: frame - 2, fps, config: { damping: 14, stiffness: 170 } });
  const textIn = spring({ frame: frame - 12, fps, config: { damping: 14, stiffness: 165 } });
  const ctaIn = spring({ frame: frame - 24, fps, config: { damping: 13, stiffness: 180 } });
  const ctaPulse = 1 + Math.sin((frame - 36) * 0.14) * 0.018 * (frame > 36 ? 1 : 0);

  return (
    <IvoryStudioStage accentIntensity={1.25}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 68px' }}>
        {/* App Icon */}
        <div
          style={{
            width: 224,
            height: 224,
            borderRadius: 54,
            overflow: 'hidden',
            backgroundColor: '#FAF7F2',
            border: '2px solid #E4D9C8',
            boxShadow: '0 28px 60px rgba(42, 33, 24, 0.16), 0 8px 20px rgba(196, 93, 62, 0.12)',
            transform: `scale(${interpolate(iconIn, [0, 1], [0.74, 1])})`,
            opacity: iconIn,
            marginBottom: 40,
          }}
        >
          <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        {/* Brand Name */}
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 112,
            letterSpacing: 14,
            paddingLeft: 14,
            color: PALETTE.inkPrimary,
            transform: `translateY(${interpolate(textIn, [0, 1], [32, 0])}px)`,
            opacity: textIn,
          }}
        >
          脆箋
        </div>

        {/* Tagline */}
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 39,
            color: PALETTE.inkSecondary,
            marginTop: 18,
            marginBottom: 60,
            textAlign: 'center',
            opacity: textIn,
          }}
        >
          把滑過的 Threads 好文，好好留住。
        </div>

        {/* Universal Evergreen CTA Pill */}
        <div
          style={{
            padding: '26px 58px',
            borderRadius: 999,
            backgroundColor: PALETTE.terracotta,
            boxShadow: '0 20px 44px rgba(196, 93, 62, 0.34)',
            transform: `scale(${interpolate(ctaIn, [0, 1], [0.84, 1]) * ctaPulse})`,
            opacity: ctaIn,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 36,
              color: '#FFFDF9',
              letterSpacing: 1.5,
            }}
          >
            Google Play 免費下載
          </span>
        </div>

        {/* Trust Footer Chips */}
        <div
          style={{
            display: 'flex',
            gap: 20,
            marginTop: 42,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 25,
            color: PALETTE.inkMuted,
            opacity: ctaIn,
          }}
        >
          <span>免登入帳號</span>
          <span>·</span>
          <span>零廣告</span>
          <span>·</span>
          <span>純本機儲存</span>
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};
