import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';

export const Scene2BrandReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const curtain = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const iconSpring = spring({ frame: frame - 8, fps, config: { damping: 13, stiffness: 120 } });
  const titleSpring = spring({ frame: frame - 22, fps, config: { damping: 16, stiffness: 125 } });
  const ruleWidth = interpolate(frame, [30, 58], [0, 120], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const subtitleSpring = spring({ frame: frame - 36, fps, config: { damping: 16, stiffness: 120 } });

  const floatY = Math.sin(frame * 0.08) * 6;
  const exitOpacity = interpolate(frame, [90, 105], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.paperBg,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: exitOpacity,
      }}
    >
      {/* Subtle warm editorial border frame */}
      <div
        style={{
          position: 'absolute',
          inset: 44,
          borderRadius: 42,
          border: `1.5px solid ${PALETTE.paperBorder}`,
          opacity: curtain,
        }}
      />

      {/* Soft warm radial paper glow */}
      <div
        style={{
          position: 'absolute',
          width: 780,
          height: 780,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(196,93,62,0.09) 0%, rgba(250,247,242,0) 70%)',
        }}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 80px',
          zIndex: 2,
        }}
      >
        {/* Real 脆箋 App Icon */}
        <div
          style={{
            width: 268,
            height: 268,
            borderRadius: 62,
            overflow: 'hidden',
            boxShadow:
              '0 32px 68px rgba(42, 33, 24, 0.16), 0 8px 20px rgba(42, 33, 24, 0.08)',
            border: `2px solid ${PALETTE.paperBorder}`,
            transform: `scale(${interpolate(iconSpring, [0, 1], [0.65, 1])}) translateY(${floatY}px)`,
            opacity: iconSpring,
            marginBottom: 52,
          }}
        >
          <Img
            src={staticFile('icon.png')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        {/* Brand Serif Title */}
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 122,
            color: PALETTE.inkPrimary,
            letterSpacing: 12,
            paddingLeft: 12,
            opacity: titleSpring,
            transform: `translateY(${interpolate(titleSpring, [0, 1], [32, 0])}px)`,
          }}
        >
          脆箋
        </div>

        {/* Thin terracotta editorial rule */}
        <div
          style={{
            width: ruleWidth,
            height: 4,
            borderRadius: 99,
            backgroundColor: PALETTE.terracotta,
            marginTop: 26,
            marginBottom: 34,
          }}
        />

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 400,
            fontSize: 42,
            color: PALETTE.inkPrimary,
            lineHeight: 1.5,
            opacity: subtitleSpring,
            transform: `translateY(${interpolate(subtitleSpring, [0, 1], [24, 0])}px)`,
          }}
        >
          專為 Threads 打造的極簡文章收藏
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 28,
            color: PALETTE.inkSecondary,
            marginTop: 22,
            letterSpacing: 3,
            opacity: subtitleSpring,
          }}
        >
          一鍵秒存 · 溫暖紙感 · 毫秒找回
        </div>
      </div>
    </AbsoluteFill>
  );
};
