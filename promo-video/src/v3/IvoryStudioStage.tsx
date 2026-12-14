import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

interface IvoryStudioStageProps {
  children: React.ReactNode;
  accentIntensity?: number;
}

/**
 * Sunlit Apple-style Morning Warm Ivory Studio Stage:
 * Soft parchment gradient, subtle architectural grid hairlines,
 * warm morning light beam drifting slowly, zero visual clutter.
 */
export const IvoryStudioStage: React.FC<IvoryStudioStageProps> = ({
  children,
  accentIntensity = 1,
}) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 45) * 38;
  const driftY = Math.cos(frame / 60) * 24;

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #FCF9F4 0%, #F6F0E5 54%, #EFE6D7 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle morning window light bloom */}
      <div
        style={{
          position: 'absolute',
          left: -180 + driftX,
          top: -220 + driftY,
          width: 1120,
          height: 1120,
          borderRadius: 999,
          background: `radial-gradient(circle, rgba(255,254,250,0.96) 0%, rgba(196,93,62,${0.065 * accentIntensity}) 44%, rgba(250,247,242,0) 72%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -240 - driftX * 0.7,
          bottom: -240,
          width: 960,
          height: 960,
          borderRadius: 999,
          background: `radial-gradient(circle, rgba(196,93,62,${0.095 * accentIntensity}) 0%, rgba(245,239,228,0) 68%)`,
        }}
      />

      {/* Ultra-fine editorial registration grid */}
      <div
        style={{
          position: 'absolute',
          inset: 44,
          borderRadius: 34,
          border: '1px solid rgba(190, 173, 148, 0.34)',
          pointerEvents: 'none',
        }}
      />
      {/* Corner editorial ticks */}
      <div
        style={{
          position: 'absolute',
          top: 68,
          left: 72,
          right: 72,
          display: 'flex',
          justifyContent: 'space-between',
          opacity: interpolate(frame, [0, 15], [0, 0.52], { extrapolateRight: 'clamp' }),
          fontFamily: 'sans-serif',
          fontSize: 18,
          letterSpacing: 3,
          color: '#8D8172',
          pointerEvents: 'none',
        }}
      >
        <span>脆箋 · ISSUE 01</span>
        <span>For Threads</span>
      </div>

      {children}
    </AbsoluteFill>
  );
};
