import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';
import {
  V7DeskFluidUIScreen,
  V7KickerPill,
  V7PhoneShell,
  V7SearchAndSubtleCompanionScreen,
  V7ShareToQuickSaveScreen,
  V7StudioBackground,
} from './V7Shared';

export const V7_SOCIAL_9X16_FRAMES = 1140; // 19.0s @ 60fps

const SocialOpening: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hookOut = interpolate(frame, [56, 74], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const brandIn = spring({
    frame: Math.max(0, frame - 70),
    fps,
    config: { damping: 16, stiffness: 185 },
  });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 84px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          opacity: hookOut,
          transform: `translateY(${(1 - hookOut) * -22}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 64,
            lineHeight: 1.38,
            color: PALETTE.inkPrimary,
          }}
        >
          Threads 按了一堆珍藏，
          <br />
          三天後根本找不到？
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: brandIn,
          transform: `scale(${0.9 + brandIn * 0.1})`,
        }}
      >
        <Img
          src={staticFile('icon.png')}
          style={{
            width: 172,
            height: 172,
            borderRadius: 42,
            border: `2px solid ${PALETTE.paperBorder}`,
            boxShadow: '0 26px 56px rgba(42,33,24,0.18)',
            marginBottom: 32,
          }}
        />
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 16 }}>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 108,
              letterSpacing: 12,
              color: PALETTE.inkPrimary,
              lineHeight: 1,
            }}
          >
            脆箋
          </div>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 30,
              color: PALETTE.terracotta,
              backgroundColor: PALETTE.terracottaSoft,
              padding: '8px 22px',
              borderRadius: 999,
            }}
          >
            ㄐㄧㄢ
          </span>
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 600,
            fontSize: 34,
            color: PALETTE.inkSecondary,
          }}
        >
          不唸脆籤，是專為 Threads 做的私人書庫
        </div>
      </div>
    </AbsoluteFill>
  );
};

const VerticalFeatureStage: React.FC<{
  kicker: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}> = ({ kicker, title, subtitle, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const copyIn = spring({ frame, fps, config: { damping: 17, stiffness: 180 } });
  const phoneIn = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 165 },
  });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '132px 64px 0',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          marginBottom: 46,
          opacity: copyIn,
          transform: `translateY(${(1 - copyIn) * 24}px)`,
        }}
      >
        <div style={{ marginBottom: 20 }}>
          <V7KickerPill text={kicker} />
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 60,
            lineHeight: 1.24,
            color: PALETTE.inkPrimary,
            marginBottom: 14,
            whiteSpace: 'pre-line',
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 27,
            lineHeight: 1.48,
            color: PALETTE.inkSecondary,
            maxWidth: 860,
          }}
        >
          {subtitle}
        </div>
      </div>

      <div
        style={{
          opacity: phoneIn,
          transform: `translateY(${(1 - phoneIn) * 52}px)`,
        }}
      >
        <V7PhoneShell width={610} height={1160}>{children}</V7PhoneShell>
      </div>
    </AbsoluteFill>
  );
};

const SocialScene2Share: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <VerticalFeatureStage
      kicker="01・流暢轉進脆箋"
      title={'按分享 → 選脆箋\n5 秒貼標直接歸檔'}
      subtitle="不用複製連結、不用登入帳號，點一下標籤自動收好繼續滑 Threads。"
    >
      <V7ShareToQuickSaveScreen localFrame={frame} />
    </VerticalFeatureStage>
  );
};

const SocialScene3DeskUI: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <VerticalFeatureStage
      kicker="02・極簡流暢介面"
      title={'居中印章一鍵回頂\n點縮圖看完整原圖'}
      subtitle="往下滑動自動收起干擾，墨線分頁與和紙灰標籤讓閱讀清澈安靜。"
    >
      <V7DeskFluidUIScreen localFrame={frame} />
    </VerticalFeatureStage>
  );
};

const SocialScene4Search: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <VerticalFeatureStage
      kicker="03・一秒搜回・紙藝點綴"
      title={'打字一秒高亮搜出\n順手遇見紙藝小夥伴'}
      subtitle="內文、筆記、@作者都能搜；整理文章還能集紙箋解鎖 15 款摺紙小動物。"
    >
      <V7SearchAndSubtleCompanionScreen localFrame={frame} />
    </VerticalFeatureStage>
  );
};

const SocialFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 170 } });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 76px',
        textAlign: 'center',
        opacity: pop,
        transform: `scale(${0.92 + pop * 0.08})`,
      }}
    >
      <Img
        src={staticFile('icon.png')}
        style={{
          width: 168,
          height: 168,
          borderRadius: 40,
          border: `2px solid ${PALETTE.paperBorder}`,
          boxShadow: '0 26px 56px rgba(42,33,24,0.18)',
          marginBottom: 28,
        }}
      />
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 16 }}>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 96,
            letterSpacing: 12,
            color: PALETTE.inkPrimary,
          }}
        >
          脆箋
        </div>
        <span
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 28,
            color: PALETTE.terracotta,
            backgroundColor: PALETTE.terracottaSoft,
            padding: '7px 20px',
            borderRadius: 999,
          }}
        >
          ㄐㄧㄢ
        </span>
      </div>
      <div
        style={{
          fontFamily: FONT_SERIF,
          fontSize: 34,
          color: PALETTE.inkSecondary,
          lineHeight: 1.5,
          marginBottom: 38,
        }}
      >
        把滑過的好文，安靜留進你的私人書庫
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, marginBottom: 42 }}>
        {['免登入帳號', '零廣告零追蹤', '純本機儲存'].map((chip) => (
          <div
            key={chip}
            style={{
              padding: '12px 24px',
              borderRadius: 999,
              backgroundColor: '#FFFFFF',
              border: `1.5px solid ${PALETTE.paperBorderStrong}`,
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 24,
              color: PALETTE.inkPrimary,
            }}
          >
            {chip}
          </div>
        ))}
      </div>

      <div
        style={{
          padding: '18px 40px',
          borderRadius: 999,
          backgroundColor: PALETTE.terracotta,
          color: '#FFFDF9',
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize: 28,
          boxShadow: '0 14px 32px rgba(196,93,62,0.28)',
        }}
      >
        Android 正式上架 ｜ iPhone／電腦開網頁即用
      </div>
    </AbsoluteFill>
  );
};

export const CuijianV7Social9x16: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <V7StudioBackground accentShift={Math.sin(frame / 80)} />
      <Audio src={staticFile('v5b-beat-audio.wav')} volume={0.68} />

      <Sequence from={0} durationInFrames={150}>
        <SocialOpening />
      </Sequence>
      <Sequence from={150} durationInFrames={300}>
        <SocialScene2Share />
      </Sequence>
      <Sequence from={450} durationInFrames={300}>
        <SocialScene3DeskUI />
      </Sequence>
      <Sequence from={750} durationInFrames={225}>
        <SocialScene4Search />
      </Sequence>
      <Sequence from={975} durationInFrames={165}>
        <SocialFinale />
      </Sequence>
    </AbsoluteFill>
  );
};
