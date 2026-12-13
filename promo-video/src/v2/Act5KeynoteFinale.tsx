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
import { KeynoteStage } from './KeynoteStage';

const BENTO_FEATURES = [
  { metric: '0 秒', title: '免註冊登入', desc: '打開即用無門檻' },
  { metric: '100%', title: '純本機 SQLite', desc: '支援 JSON / MD 備份' },
  { metric: '0 廣告', title: '零追蹤干擾', desc: '純粹安靜閱讀感' },
];

export const Act5KeynoteFinale: React.FC = () => {
  const frame = useCurrentFrame(); // 0..228 @ 60fps (3.8s)
  const { fps } = useVideoConfig();

  const iconIn = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 100 } });
  const titleIn = spring({ frame: frame - 16, fps, config: { damping: 16, stiffness: 105 } });
  const ctaIn = spring({ frame: frame - 54, fps, config: { damping: 13, stiffness: 120 } });
  const subCtaIn = spring({ frame: frame - 74, fps, config: { damping: 16, stiffness: 110 } });

  // Diagonal shimmer sweeping across the CTA button
  const ctaShimmer = interpolate(frame, [66, 156], [-40, 145], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pulse = 1 + Math.sin(Math.max(0, frame - 70) * 0.09) * 0.018;

  return (
    <KeynoteStage spotlightIntensity={1.3} warmth={1.25}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 64px',
        }}
      >
        {/* Subtle Luminous Outer Keynote Frame */}
        <div
          style={{
            position: 'absolute',
            inset: 44,
            borderRadius: 46,
            border: '1.5px solid rgba(236, 198, 152, 0.16)',
            pointerEvents: 'none',
          }}
        />

        {/* Floating 3D-Tilted App Icon */}
        <div
          style={{
            perspective: 1100,
            marginBottom: 40,
            opacity: iconIn,
            transform: `scale(${interpolate(iconIn, [0, 1], [0.7, 1])})`,
          }}
        >
          <div
            style={{
              width: 216,
              height: 216,
              borderRadius: 50,
              overflow: 'hidden',
              border: '2.5px solid rgba(255, 240, 218, 0.55)',
              boxShadow:
                '0 30px 70px rgba(196, 93, 62, 0.36), 0 10px 26px rgba(0,0,0,0.65)',
              transform: `rotateX(8deg) rotateY(${Math.sin(frame * 0.03) * 8}deg)`,
            }}
          >
            <Img
              src={staticFile('icon.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>

        {/* Chiseled Brand Name + Tagline */}
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 104,
            letterSpacing: 14,
            paddingLeft: 14,
            background: 'linear-gradient(180deg, #FFFDF9 0%, #E8D5BC 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            opacity: titleIn,
            transform: `translateY(${interpolate(titleIn, [0, 1], [28, 0])}px)`,
          }}
        >
          脆箋
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 42,
            color: '#E7DDD0',
            marginTop: 16,
            marginBottom: 56,
            letterSpacing: 2,
            opacity: titleIn,
          }}
        >
          把滑過的好文，好好留住。
        </div>

        {/* 3 Luminous Glass Bento Feature Cards */}
        <div
          style={{
            display: 'flex',
            gap: 20,
            width: '100%',
            marginBottom: 70,
          }}
        >
          {BENTO_FEATURES.map((b, idx) => {
            const cardIn = spring({
              frame: frame - 15 - idx * 9,
              fps,
              config: { damping: 15, stiffness: 125 },
            });
            return (
              <div
                key={b.title}
                style={{
                  flex: 1,
                  padding: '28px 18px',
                  borderRadius: 28,
                  background:
                    'linear-gradient(160deg, rgba(48, 41, 36, 0.78) 0%, rgba(24, 21, 18, 0.78) 100%)',
                  border: '1.5px solid rgba(242, 213, 168, 0.22)',
                  boxShadow: '0 20px 44px rgba(0, 0, 0, 0.45)',
                  textAlign: 'center',
                  opacity: cardIn,
                  transform: `translateY(${interpolate(cardIn, [0, 1], [34, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 38,
                    color: '#F2B885',
                    marginBottom: 10,
                  }}
                >
                  {b.metric}
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 25,
                    color: '#FFFDF9',
                    marginBottom: 6,
                  }}
                >
                  {b.title}
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 19,
                    color: 'rgba(216, 206, 192, 0.72)',
                  }}
                >
                  {b.desc}
                </div>
              </div>
            );
          })}
        </div>

        {/* Hero Glowing CTA Capsule with Metallic Light Shimmer */}
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            padding: '28px 56px',
            borderRadius: 999,
            background: 'linear-gradient(135deg, #D96B4B 0%, #B84C2E 100%)',
            border: '2px solid rgba(255, 226, 192, 0.55)',
            boxShadow:
              '0 22px 58px rgba(196, 93, 62, 0.48), 0 0 0 1px rgba(255,255,255,0.2) inset',
            transform: `scale(${interpolate(ctaIn, [0, 1], [0.85, 1]) * pulse})`,
            opacity: ctaIn,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 34,
              color: '#FFFDF9',
              letterSpacing: 1.5,
              position: 'relative',
              zIndex: 2,
            }}
          >
            即將上架 Google Play · 徵求早期體驗官
          </span>

          {/* Sweeping shimmer streak */}
          <div
            style={{
              position: 'absolute',
              top: -40,
              bottom: -40,
              width: 140,
              left: `${ctaShimmer}%`,
              transform: 'rotate(24deg)',
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,250,240,0.42) 50%, rgba(255,255,255,0) 100%)',
              pointerEvents: 'none',
            }}
          />
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 27,
            color: 'rgba(232, 213, 188, 0.78)',
            marginTop: 34,
            letterSpacing: 1.5,
            opacity: subCtaIn,
            transform: `translateY(${interpolate(subCtaIn, [0, 1], [16, 0])}px)`,
          }}
        >
          留言 +1 或私訊 · 搶先領取 Android 體驗版
        </div>
      </AbsoluteFill>
    </KeynoteStage>
  );
};
