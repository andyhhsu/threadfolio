import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { ensureFontsLoaded } from '../fonts';
import { Act1ChaosHook } from './Act1ChaosHook';
import { Act2IconMonolith } from './Act2IconMonolith';
import { Act3MacroShare } from './Act3MacroShare';
import { Act4ParallaxCards } from './Act4ParallaxCards';
import { Act5KeynoteFinale } from './Act5KeynoteFinale';

export const V2_DURATION_FRAMES = 1260; // 21.0 seconds @ 60fps

export const PromoVideoV2: React.FC = () => {
  ensureFontsLoaded();

  return (
    <AbsoluteFill style={{ backgroundColor: '#090807' }}>
      <Audio src={staticFile('keynote-audio.wav')} volume={0.95} />

      {/* Act 1: 0.0s - 3.4s (Frames 0 - 204) */}
      <Sequence from={0} durationInFrames={204}>
        <Act1ChaosHook />
      </Sequence>

      {/* Act 2: 3.4s - 6.8s (Frames 204 - 408) */}
      <Sequence from={204} durationInFrames={204}>
        <Act2IconMonolith />
      </Sequence>

      {/* Act 3: 6.8s - 12.4s (Frames 408 - 744) */}
      <Sequence from={408} durationInFrames={336}>
        <Act3MacroShare />
      </Sequence>

      {/* Act 4: 12.4s - 17.2s (Frames 744 - 1032) */}
      <Sequence from={744} durationInFrames={288}>
        <Act4ParallaxCards />
      </Sequence>

      {/* Act 5: 17.2s - 21.0s (Frames 1032 - 1260) */}
      <Sequence from={1032} durationInFrames={228}>
        <Act5KeynoteFinale />
      </Sequence>
    </AbsoluteFill>
  );
};
