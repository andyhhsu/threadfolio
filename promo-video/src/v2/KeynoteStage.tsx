import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

interface KeynoteStageProps {
  children: React.ReactNode;
  spotlightIntensity?: number;
  warmth?: number;
}

export const KeynoteStage: React.FC<KeynoteStageProps> = ({
  children,
  spotlightIntensity = 1,
  warmth = 1,
}) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.018) * 90;
  const driftY = Math.cos(frame * 0.014) * 55;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#090807',
        overflow: 'hidden',
      }}
    >
      {/* Top volumetric champagne-gold key spotlight */}
      <div
        style={{
          position: 'absolute',
          top: -280 + driftY * 0.4,
          left: '50%',
          width: 1500,
          height: 1350,
          transform: `translateX(calc(-50% + ${driftX * 0.5}px))`,
          background: `radial-gradient(ellipse at 50% 22%, rgba(236, 196, 148, ${
            0.18 * spotlightIntensity
          }) 0%, rgba(196, 93, 62, ${
            0.11 * warmth * spotlightIntensity
          }) 36%, rgba(9, 8, 7, 0) 72%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Secondary warm terracotta rim glow */}
      <div
        style={{
          position: 'absolute',
          bottom: -240 - driftY * 0.5,
          left: '50%',
          width: 1400,
          height: 1100,
          transform: `translateX(calc(-50% - ${driftX * 0.7}px))`,
          background: `radial-gradient(circle, rgba(196, 93, 62, ${
            0.16 * warmth * spotlightIntensity
          }) 0%, rgba(9, 8, 7, 0) 68%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Subtle 3D studio perspective grid floor (Linear / Apple stage feel) */}
      <div
        style={{
          position: 'absolute',
          left: -260,
          right: -260,
          bottom: -360,
          height: 980,
          perspective: 900,
          pointerEvents: 'none',
          opacity: 0.26 * spotlightIntensity,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: 'rotateX(74deg)',
            backgroundImage: `
              linear-gradient(to right, rgba(236, 206, 170, 0.14) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(236, 206, 170, 0.14) 1px, transparent 1px)
            `,
            backgroundSize: '84px 84px',
            maskImage:
              'radial-gradient(ellipse at 50% 35%, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 68%)',
            WebkitMaskImage:
              'radial-gradient(ellipse at 50% 35%, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 68%)',
          }}
        />
      </div>

      {/* Subtle floating studio dust motes */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const baseX = 140 + ((i * 157) % 800);
        const baseY = 260 + ((i * 251) % 1380);
        const y = baseY - ((frame * (0.45 + (i % 3) * 0.2)) % 360);
        const x = baseX + Math.sin(frame * 0.02 + i * 1.7) * 28;
        const alpha = 0.16 + 0.14 * Math.sin(frame * 0.04 + i);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 4 + (i % 3) * 2,
              height: 4 + (i % 3) * 2,
              borderRadius: 99,
              backgroundColor: i % 2 === 0 ? '#F2D5A8' : '#E07A5F',
              opacity: alpha * spotlightIntensity,
              boxShadow: '0 0 12px rgba(242, 213, 168, 0.6)',
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {/* Main Content */}
      {children}

      {/* Soft cinematic edge vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.58) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
