import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { Act1KineticHook } from './Act1KineticHook';
import { Act2PaperReveal } from './Act2PaperReveal';
import { Act3KineticShare } from './Act3KineticShare';
import { Act4SearchAndIndex } from './Act4SearchAndIndex';
import { Act5TrustBeat } from './Act5TrustBeat';
import { Act6IvoryFinale } from './Act6IvoryFinale';

/**
 * 15.0 seconds @ 60fps = 900 frames
 * Apple-style Warm Ivory Kinetic Editorial Promo Video (V3)
 */
export const V3_DURATION_FRAMES = 900;

export const PromoVideoV3: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF7F2' }}>
      <Audio src={staticFile('kinetic-audio-v3.wav')} volume={0.95} />

      {/* 0.0 - 2.5s: Kinetic Pain-Point Slam + Terracotta Curtain Wipe */}
      <Sequence from={0} durationInFrames={150}>
        <Act1KineticHook />
      </Sequence>

      {/* 2.5 - 4.5s: Sunlit Ivory Brand Hero Reveal */}
      <Sequence from={150} durationInFrames={120}>
        <Act2PaperReveal />
      </Sequence>

      {/* 4.5 - 8.0s: Share Sheet Tap -> 3-Second QuickSaveBar Auto-Archive */}
      <Sequence from={270} durationInFrames={210}>
        <Act3KineticShare />
      </Sequence>

      {/* 8.0 - 11.2s: Instant Search ("布丁") + Auto Tags & Authors Index */}
      <Sequence from={480} durationInFrames={192}>
        <Act4SearchAndIndex />
      </Sequence>

      {/* 11.2 - 13.0s: Trust Triple-Beat Slam (免登入 / 零廣告 / 純本機) */}
      <Sequence from={672} durationInFrames={108}>
        <Act5TrustBeat />
      </Sequence>

      {/* 13.0 - 15.0s: Evergreen Sunlit Finale */}
      <Sequence from={780} durationInFrames={120}>
        <Act6IvoryFinale />
      </Sequence>
    </AbsoluteFill>
  );
};
