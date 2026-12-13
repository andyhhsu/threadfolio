import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { ensureFontsLoaded } from './fonts';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2BrandReveal } from './scenes/Scene2BrandReveal';
import { Scene3QuickSave } from './scenes/Scene3QuickSave';
import { Scene4GesturesAndDark } from './scenes/Scene4GesturesAndDark';
import { Scene5OutroCTA } from './scenes/Scene5OutroCTA';

export const TOTAL_DURATION_FRAMES = 630; // 21 seconds @ 30fps

export const PromoVideo: React.FC = () => {
  ensureFontsLoaded();

  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF7F2' }}>
      <Sequence from={0} durationInFrames={105}>
        <Scene1Hook />
      </Sequence>

      <Sequence from={100} durationInFrames={105}>
        <Scene2BrandReveal />
      </Sequence>

      <Sequence from={200} durationInFrames={165}>
        <Scene3QuickSave />
      </Sequence>

      <Sequence from={360} durationInFrames={145}>
        <Scene4GesturesAndDark />
      </Sequence>

      <Sequence from={500} durationInFrames={130}>
        <Scene5OutroCTA />
      </Sequence>
    </AbsoluteFill>
  );
};
