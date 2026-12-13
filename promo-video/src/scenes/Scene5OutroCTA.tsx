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

const TRUST_PILLS = ['免註冊登入', '純本機隱私', '零廣告干擾'];

export const Scene5OutroCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconIn = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 120 } });
  const taglineIn = spring({ frame: frame - 18, fps, config: { damping: 16, stiffness: 120 } });
  const ctaIn = spring({ frame: frame - 34, fps, config: { damping: 13, stiffness: 140 } });
  const footerIn = spring({ frame: frame - 48, fps, config: { damping: 16, stiffness: 120 } });

  const ctaPulse = 1 + Math.sin(Math.max(0, frame - 45) * 0.14) * 0.025;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.paperBg,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Editorial inner frame */}
      <div
        style={{
          position: 'absolute',
          inset: 44,
          borderRadius: 42,
          border: `1.5px solid ${PALETTE.paperBorder}`,
        }}
      />

      {/* Warm paper radial accent */}
      <div
        style={{
          position: 'absolute',
          width: 820,
          height: 820,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(196,93,62,0.11) 0%, rgba(250,247,242,0) 70%)',
        }}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 76px',
          zIndex: 2,
        }}
      >
        {/* 3 Privacy & Simplicity Trust Badges */}
        <div
          style={{
            display: 'flex',
            gap: 18,
            marginBottom: 74,
          }}
        >
          {TRUST_PILLS.map((label, idx) => {
            const p = spring({
              frame: frame - idx * 6,
              fps,
              config: { damping: 15, stiffness: 140 },
            });
            return (
              <div
                key={label}
                style={{
                  padding: '12px 26px',
                  borderRadius: 999,
                  backgroundColor: '#FFFFFF',
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  boxShadow: '0 6px 20px rgba(42,33,24,0.06)',
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 24,
                  color: PALETTE.inkPrimary,
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [22, 0])}px)`,
                }}
              >
                <span style={{ color: PALETTE.sage, marginRight: 8 }}>✓</span>
                {label}
              </div>
            );
          })}
        </div>

        {/* Real 脆箋 App Icon */}
        <div
          style={{
            width: 220,
            height: 220,
            borderRadius: 52,
            overflow: 'hidden',
            boxShadow:
              '0 28px 60px rgba(42, 33, 24, 0.16), 0 6px 18px rgba(42, 33, 24, 0.08)',
            border: `2px solid ${PALETTE.paperBorder}`,
            transform: `scale(${interpolate(iconIn, [0, 1], [0.75, 1])})`,
            opacity: iconIn,
            marginBottom: 42,
          }}
        >
          <Img
            src={staticFile('icon.png')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 96,
            color: PALETTE.inkPrimary,
            letterSpacing: 10,
            paddingLeft: 10,
            opacity: taglineIn,
            transform: `translateY(${interpolate(taglineIn, [0, 1], [24, 0])}px)`,
          }}
        >
          脆箋
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 400,
            fontSize: 42,
            color: PALETTE.inkSecondary,
            marginTop: 20,
            marginBottom: 68,
            opacity: taglineIn,
          }}
        >
          把滑過的好文，好好留住。
        </div>

        {/* Prominent CTA Badge */}
        <div
          style={{
            padding: '26px 52px',
            borderRadius: 999,
            backgroundColor: PALETTE.terracotta,
            boxShadow: '0 18px 42px rgba(196, 93, 62, 0.34)',
            transform: `scale(${interpolate(ctaIn, [0, 1], [0.82, 1]) * ctaPulse})`,
            opacity: ctaIn,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 34,
              color: '#FFFDF9',
              letterSpacing: 1.2,
            }}
          >
            即將上架 Google Play · 徵求早期體驗官
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 27,
            color: PALETTE.inkMuted,
            marginTop: 34,
            letterSpacing: 1,
            opacity: footerIn,
            transform: `translateY(${interpolate(footerIn, [0, 1], [16, 0])}px)`,
          }}
        >
          歡迎留言或私訊，搶先體驗 Android 版本
        </div>
      </div>
    </AbsoluteFill>
  );
};
