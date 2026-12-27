import React from 'react';
import { Composition, Still } from 'remotion';
import { PromoVideo, TOTAL_DURATION_FRAMES } from './PromoVideo';
import { FeatureGraphic1024x500 } from './store/FeatureGraphic';
import { StoreScreenshot1080x1920 } from './store/StoreScreenshots';
import { PromoVideoV2, V2_DURATION_FRAMES } from './v2/PromoVideoV2';
import { PromoVideoV3, V3_DURATION_FRAMES } from './v3/PromoVideoV3';
import { CuijianV4ACompanionHero, V4A_DURATION_FRAMES } from './v4/V4A_CompanionHero';
import { CuijianV4BProductFlow, V4B_DURATION_FRAMES } from './v4/V4B_ProductFlow';
import { CuijianV5ALaunchCinema, V5A_DURATION_FRAMES } from './v5/V5A_LaunchCinema';
import { CuijianV5BLaunchBeat, V5B_DURATION_FRAMES } from './v5/V5B_LaunchBeat';
import { CuijianPlayStore16x9, V5_PLAY_16X9_FRAMES } from './v5/V5_PlayStore16x9';
import { CuijianV6WashiDesk25D, V6_WASHI_25D_FRAMES } from './v6/V6_WashiDesk25D';
import { CuijianV7Social9x16, V7_SOCIAL_9X16_FRAMES } from './v7/V7_LaunchSocial9x16';
import { CuijianV7PlayStore16x9, V7_PLAY_16X9_FRAMES } from './v7/V7_PlayStore16x9';

const ShotQuickSave: React.FC = () => <StoreScreenshot1080x1920 variant="quicksave" />;
const ShotDesk: React.FC = () => <StoreScreenshot1080x1920 variant="desk" />;
const ShotSearch: React.FC = () => <StoreScreenshot1080x1920 variant="search" />;
const ShotIndex: React.FC = () => <StoreScreenshot1080x1920 variant="index" />;
const ShotRevisit: React.FC = () => <StoreScreenshot1080x1920 variant="revisit" />;
const ShotPrivacy: React.FC = () => <StoreScreenshot1080x1920 variant="privacy" />;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CuijianPromo"
        component={PromoVideo}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CuijianKeynoteV2"
        component={PromoVideoV2}
        durationInFrames={V2_DURATION_FRAMES}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CuijianKineticV3"
        component={PromoVideoV3}
        durationInFrames={V3_DURATION_FRAMES}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CuijianV4ACompanionHero"
        component={CuijianV4ACompanionHero}
        durationInFrames={V4A_DURATION_FRAMES}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CuijianV4BProductFlow"
        component={CuijianV4BProductFlow}
        durationInFrames={V4B_DURATION_FRAMES}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CuijianV5ALaunchCinema"
        component={CuijianV5ALaunchCinema}
        durationInFrames={V5A_DURATION_FRAMES}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CuijianV5BLaunchBeat"
        component={CuijianV5BLaunchBeat}
        durationInFrames={V5B_DURATION_FRAMES}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CuijianPlayStore16x9"
        component={CuijianPlayStore16x9}
        durationInFrames={V5_PLAY_16X9_FRAMES}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="CuijianV6WashiDesk25D"
        component={CuijianV6WashiDesk25D}
        durationInFrames={V6_WASHI_25D_FRAMES}
        fps={60}
        width={1080}
        height={1920}
      />
      <Composition
        id="CuijianV7PlayStore16x9"
        component={CuijianV7PlayStore16x9}
        durationInFrames={V7_PLAY_16X9_FRAMES}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="CuijianV7Social9x16"
        component={CuijianV7Social9x16}
        durationInFrames={V7_SOCIAL_9X16_FRAMES}
        fps={60}
        width={1080}
        height={1920}
      />
      <Still
        id="PlayFeatureGraphic"
        component={FeatureGraphic1024x500}
        width={1024}
        height={500}
      />
      <Still
        id="PlayShot1QuickSave"
        component={ShotQuickSave}
        width={1080}
        height={1920}
      />
      <Still
        id="PlayShot2Desk"
        component={ShotDesk}
        width={1080}
        height={1920}
      />
      <Still
        id="PlayShot3Search"
        component={ShotSearch}
        width={1080}
        height={1920}
      />
      <Still
        id="PlayShot4Index"
        component={ShotIndex}
        width={1080}
        height={1920}
      />
      <Still
        id="PlayShot5Revisit"
        component={ShotRevisit}
        width={1080}
        height={1920}
      />
      <Still
        id="PlayShot6Privacy"
        component={ShotPrivacy}
        width={1080}
        height={1920}
      />
    </>
  );
};
