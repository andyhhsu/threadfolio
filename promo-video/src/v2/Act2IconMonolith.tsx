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

const TILE_DEPTH_LAYERS = [-2, -4, -6, -8, -10, -12, -14, -16, -18, -20, -22, -24];

export const Act2IconMonolith: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Warm golden flash bloom on entry
  const bloomOpacity = interpolate(frame, [0, 8, 36], [0.85, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const monolithIn = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 85, mass: 1.1 },
  });

  // Continuous 3D heroic poise rotation
  const rotX = interpolate(monolithIn, [0, 1], [34, 11]) + Math.sin(frame * 0.025) * 2.5;
  const rotY = interpolate(monolithIn, [0, 1], [-42, 14]) + Math.cos(frame * 0.022) * 4;
  const rotZ = interpolate(monolithIn, [0, 1], [-8, -1.5]);
  const scale = interpolate(monolithIn, [0, 1], [0.45, 1]);

  // Specular light sheen gliding diagonally across the 3D icon face
  const sheenPos = interpolate(frame, [16, 115], [-60, 165], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const titleIn = spring({ frame: frame - 26, fps, config: { damping: 16, stiffness: 105 } });
  const subIn = spring({ frame: frame - 46, fps, config: { damping: 16, stiffness: 105 } });

  const exitOpacity = interpolate(frame, [182, 204], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <KeynoteStage spotlightIntensity={1.25} warmth={1.2}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: exitOpacity,
        }}
      >
        {/* Entry Golden Light Bloom */}
        <div
          style={{
            position: 'absolute',
            width: 960,
            height: 960,
            borderRadius: 999,
            background:
              'radial-gradient(circle, rgba(247, 211, 162, 0.72) 0%, rgba(196, 93, 62, 0.26) 38%, rgba(0,0,0,0) 70%)',
            opacity: bloomOpacity,
            pointerEvents: 'none',
          }}
        />

        {/* Orbiting Concentric Halo Ring behind 3D Monolith */}
        <div
          style={{
            position: 'absolute',
            top: 430,
            width: 560,
            height: 560,
            borderRadius: 999,
            border: '1.5px solid rgba(236, 198, 152, 0.18)',
            boxShadow: '0 0 80px rgba(196, 93, 62, 0.18)',
            transform: `perspective(1100px) rotateX(68deg) scale(${interpolate(
              monolithIn,
              [0, 1],
              [0.5, 1.08]
            )})`,
            opacity: monolithIn * 0.85,
          }}
        />

        {/* 3D Sculpted App Icon Monolith */}
        <div
          style={{
            perspective: 1400,
            marginBottom: 78,
          }}
        >
          <div
            style={{
              width: 316,
              height: 316,
              position: 'relative',
              transformStyle: 'preserve-3d',
              transform: `scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
            }}
          >
            {/* Deep Volumetric Shadow */}
            <div
              style={{
                position: 'absolute',
                inset: 14,
                borderRadius: 74,
                backgroundColor: 'rgba(196, 93, 62, 0.36)',
                filter: 'blur(44px)',
                transform: 'translateZ(-70px) translateY(34px)',
              }}
            />

            {/* Extruded Champagne-Titanium Side Bevels */}
            {TILE_DEPTH_LAYERS.map((z) => (
              <div
                key={z}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 74,
                  background:
                    'linear-gradient(135deg, #D5C6B0 0%, #8C7B68 50%, #C45D3E 100%)',
                  transform: `translateZ(${z}px)`,
                }}
              />
            ))}

            {/* Front Icon Face + Specular Sheen */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 74,
                overflow: 'hidden',
                border: '2.5px solid rgba(255, 246, 232, 0.65)',
                boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.6)',
                transform: 'translateZ(0px)',
              }}
            >
              <Img
                src={staticFile('icon.png')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />

              {/* Diagonal Keynote Light Sheen */}
              <div
                style={{
                  position: 'absolute',
                  top: -120,
                  bottom: -120,
                  width: 150,
                  left: `${sheenPos}%`,
                  transform: 'rotate(26deg)',
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,252,245,0.52) 50%, rgba(255,255,255,0) 100%)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Chiseled Keynote Title */}
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 132,
            letterSpacing: 18,
            paddingLeft: 18,
            background: 'linear-gradient(180deg, #FFFDF9 0%, #E8D5BC 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 12px 32px rgba(0,0,0,0.65))',
            opacity: titleIn,
            transform: `translateY(${interpolate(titleIn, [0, 1], [36, 0])}px)`,
          }}
        >
          脆箋
        </div>

        {/* Glowing Accent Line */}
        <div
          style={{
            width: interpolate(titleIn, [0, 1], [0, 150]),
            height: 4,
            borderRadius: 99,
            background: 'linear-gradient(90deg, transparent, #E07A5F, transparent)',
            boxShadow: '0 0 18px #E07A5F',
            marginTop: 26,
            marginBottom: 34,
          }}
        />

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 44,
            color: '#F4EFE6',
            letterSpacing: 2,
            textAlign: 'center',
            opacity: subIn,
            transform: `translateY(${interpolate(subIn, [0, 1], [24, 0])}px)`,
          }}
        >
          讓每一篇值得留下的串文，瞬間歸位。
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 26,
            color: '#E07A5F',
            marginTop: 22,
            letterSpacing: 2.2,
            opacity: subIn,
          }}
        >
          Crafted for Threads Readers
        </div>
      </AbsoluteFill>
    </KeynoteStage>
  );
};
