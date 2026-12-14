import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';
import { IvoryStudioStage } from './IvoryStudioStage';

/**
 * Scene 2 (0 - 120f / 2.5 - 4.5s): Crisp Terracotta Curtain Part -> Brand Hero Reveal
 */
export const Act2PaperReveal: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Curtain sweeps off to left (0 - 16f)
  const curtainExitX = interpolate(frame, [0, 16], [0, -1240], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const iconSpring = spring({ frame: frame - 8, fps, config: { damping: 13, stiffness: 160 } });
  const titleSpring = spring({ frame: frame - 18, fps, config: { damping: 14, stiffness: 170 } });
  const subSpring = spring({ frame: frame - 30, fps, config: { damping: 15, stiffness: 150 } });
  const ringScale = interpolate(frame, [10, 80], [0.85, 1.12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <IvoryStudioStage accentIntensity={1.2}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 72px' }}>
        {/* Architectural hairline halo behind icon */}
        <div
          style={{
            position: 'absolute',
            width: 520,
            height: 520,
            borderRadius: 999,
            border: '1.5px solid rgba(196, 93, 62, 0.18)',
            transform: `scale(${ringScale})`,
            opacity: iconSpring,
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: 680,
            height: 680,
            borderRadius: 999,
            border: '1px solid rgba(190, 173, 148, 0.28)',
            transform: `scale(${ringScale * 0.96})`,
            opacity: iconSpring * 0.8,
          }}
        />

        {/* Real 脆箋 App Icon */}
        <div
          style={{
            width: 254,
            height: 254,
            borderRadius: 62,
            overflow: 'hidden',
            backgroundColor: '#FAF7F2',
            border: '2px solid #E4D9C8',
            boxShadow: '0 32px 68px rgba(42, 33, 24, 0.16), 0 8px 20px rgba(196, 93, 62, 0.12)',
            transform: `scale(${interpolate(iconSpring, [0, 1], [0.65, 1])}) translateY(${interpolate(
              iconSpring,
              [0, 1],
              [50, 0]
            )}px)`,
            opacity: iconSpring,
            marginBottom: 48,
          }}
        >
          <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        {/* Brand Name */}
        <div style={{ overflow: 'hidden' }}>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 132,
              letterSpacing: 16,
              paddingLeft: 16,
              color: PALETTE.inkPrimary,
              transform: `translateY(${interpolate(titleSpring, [0, 1], [120, 0])}px)`,
              opacity: titleSpring,
            }}
          >
            脆箋
          </div>
        </div>

        {/* Crisp Terracotta Rule */}
        <div
          style={{
            width: interpolate(subSpring, [0, 1], [0, 120]),
            height: 5,
            borderRadius: 99,
            backgroundColor: PALETTE.terracotta,
            marginTop: 22,
            marginBottom: 28,
          }}
        />

        {/* Tagline */}
        <div
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 40,
            color: PALETTE.terracotta,
            letterSpacing: 2,
            transform: `translateY(${interpolate(subSpring, [0, 1], [28, 0])}px)`,
            opacity: subSpring,
          }}
        >
          Threads 好文，一鍵留住
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 34,
            color: PALETTE.inkSecondary,
            marginTop: 14,
            opacity: subSpring,
          }}
        >
          為你的靈感打造一座私人紙本藏書閣
        </div>
      </AbsoluteFill>

      {/* Departing Terracotta Curtain */}
      {frame < 20 ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: curtainExitX,
            width: 1200,
            backgroundColor: PALETTE.terracotta,
            zIndex: 20,
          }}
        />
      ) : null}
    </IvoryStudioStage>
  );
};
