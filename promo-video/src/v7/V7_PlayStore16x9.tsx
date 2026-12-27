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

export const V7_PLAY_16X9_FRAMES = 1320; // 22.0s @ 60fps

const Scene1Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hookOut = interpolate(frame, [66, 86], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const brandIn = spring({
    frame: Math.max(0, frame - 82),
    fps,
    config: { damping: 16, stiffness: 180 },
  });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 140px',
      }}
    >
      {/* Hook line (0..86f) */}
      <div
        style={{
          position: 'absolute',
          textAlign: 'center',
          opacity: hookOut,
          transform: `translateY(${(1 - hookOut) * -20}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 66,
            lineHeight: 1.32,
            color: PALETTE.inkPrimary,
          }}
        >
          Threads 珍藏越按越多，
          <br />
          要找的時候卻永遠滑不到？
        </div>
      </div>

      {/* Brand Reveal with Phonetic ㄐㄧㄢ (82..180f) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          opacity: brandIn,
          transform: `scale(${0.9 + brandIn * 0.1})`,
        }}
      >
        <Img
          src={staticFile('icon.png')}
          style={{
            width: 148,
            height: 148,
            borderRadius: 36,
            border: `2px solid ${PALETTE.paperBorder}`,
            boxShadow: '0 24px 54px rgba(42,33,24,0.18)',
            marginBottom: 28,
          }}
        />
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, marginBottom: 14 }}>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 96,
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
              fontSize: 28,
              color: PALETTE.terracotta,
              backgroundColor: PALETTE.terracottaSoft,
              padding: '7px 20px',
              borderRadius: 999,
            }}
          >
            ㄘㄨㄟˋ ㄐㄧㄢ
          </span>
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 600,
            fontSize: 32,
            color: PALETTE.inkSecondary,
            letterSpacing: 1.5,
          }}
        >
          專為 Threads 打造的極簡私人文章書庫
        </div>
      </div>
    </AbsoluteFill>
  );
};

const HorizontalFeatureStage: React.FC<{
  kicker: string;
  title: string;
  subtitle: string;
  bullets: string[];
  children: React.ReactNode;
}> = ({ kicker, title, subtitle, bullets, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const copyIn = spring({ frame, fps, config: { damping: 18, stiffness: 170 } });
  const phoneIn = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 160 },
  });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 130px',
        boxSizing: 'border-box',
      }}
    >
      {/* Left Editorial Copy */}
      <div
        style={{
          maxWidth: 880,
          opacity: copyIn,
          transform: `translateY(${(1 - copyIn) * 28}px)`,
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <V7KickerPill text={kicker} />
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 66,
            lineHeight: 1.24,
            color: PALETTE.inkPrimary,
            marginBottom: 22,
            whiteSpace: 'pre-line',
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 28,
            lineHeight: 1.55,
            color: PALETTE.inkSecondary,
            marginBottom: 34,
          }}
        >
          {subtitle}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {bullets.map((b) => (
            <div
              key={b}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                fontFamily: FONT_SANS,
                fontWeight: 600,
                fontSize: 24,
                color: PALETTE.inkPrimary,
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 99,
                  backgroundColor: PALETTE.terracotta,
                }}
              />
              {b}
            </div>
          ))}
        </div>
      </div>

      {/* Right Interactive Live Phone */}
      <div
        style={{
          opacity: phoneIn,
          transform: `translateY(${(1 - phoneIn) * 44}px)`,
        }}
      >
        <V7PhoneShell width={462} height={880}>{children}</V7PhoneShell>
      </div>
    </AbsoluteFill>
  );
};

const Scene2Share: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <HorizontalFeatureStage
      kicker="01・流暢分享秒存"
      title={'滑 Threads 點分享，\n5 秒貼標自動歸檔'}
      subtitle="免複製貼上、免登入帳號。從分享選單一鍵送進《脆箋》，底部快選列點一下標籤即自動歸入書庫。"
      bullets={[
        '在 Threads 按「分享 → 脆箋」即刻收入待整理',
        '5 秒底部快選列：一鍵貼標並自動歸檔',
        '不打斷原本瀏覽節奏，隨時順手收下好文',
      ]}
    >
      <V7ShareToQuickSaveScreen localFrame={frame} />
    </HorizontalFeatureStage>
  );
};

const Scene3DeskUI: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <HorizontalFeatureStage
      kicker="02・極簡和紙書桌"
      title={'滑動自動收合頂欄，\n點圖放大看完整原圖'}
      subtitle="克制的暖和紙介面設計，把視線留給每一篇真正想珍藏的文字與圖片。"
      bullets={[
        '動態居中印章：往下滑收起干擾，輕點一秒回頂端',
        '底線墨線分頁與和紙灰標籤，視覺清爽零雜訊',
        '點擊縮圖全螢幕無裁切檢視，上下滑動順手關閉',
      ]}
    >
      <V7DeskFluidUIScreen localFrame={frame} />
    </HorizontalFeatureStage>
  );
};

const Scene4Search: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <HorizontalFeatureStage
      kicker="03・打字秒搜・紙藝陪讀"
      title={'忘記誰發的？\n打字一秒高亮找回'}
      subtitle="貼文內文、個人筆記、@創作者與 #標籤全都能搜；一次存太多篇也能進待整理批次貼標歸檔。"
      bullets={[
        '中英文即時搜尋，內文與個人筆記同步高亮',
        '支援待整理多選批次歸檔與彩色藏書索引',
        '整理文章順手集紙箋，解鎖 15 款和紙小夥伴陪讀',
      ]}
    >
      <V7SearchAndSubtleCompanionScreen localFrame={frame} />
    </HorizontalFeatureStage>
  );
};

const Scene5Finale: React.FC = () => {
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
        textAlign: 'center',
        opacity: pop,
        transform: `scale(${0.92 + pop * 0.08})`,
      }}
    >
      <Img
        src={staticFile('icon.png')}
        style={{
          width: 142,
          height: 142,
          borderRadius: 34,
          border: `2px solid ${PALETTE.paperBorder}`,
          boxShadow: '0 24px 54px rgba(42,33,24,0.18)',
          marginBottom: 24,
        }}
      />
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 14 }}>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 88,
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
            fontSize: 26,
            color: PALETTE.terracotta,
            backgroundColor: PALETTE.terracottaSoft,
            padding: '6px 18px',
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
          marginBottom: 34,
        }}
      >
        把滑過的好文，安靜留進你的私人書庫
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 30 }}>
        {['免登入帳號', '零廣告零追蹤', '純本機私密儲存', '一鍵備份換機'].map((chip) => (
          <div
            key={chip}
            style={{
              padding: '12px 24px',
              borderRadius: 999,
              backgroundColor: '#FFFFFF',
              border: `1.5px solid ${PALETTE.paperBorderStrong}`,
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 22,
              color: PALETTE.inkPrimary,
            }}
          >
            {chip}
          </div>
        ))}
      </div>

      <div
        style={{
          padding: '15px 38px',
          borderRadius: 999,
          backgroundColor: PALETTE.terracotta,
          color: '#FFFDF9',
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize: 26,
          boxShadow: '0 14px 30px rgba(196,93,62,0.28)',
        }}
      >
        Google Play 免費下載 ｜ 支援電腦與 iPhone 網頁版
      </div>
    </AbsoluteFill>
  );
};

export const CuijianV7PlayStore16x9: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <V7StudioBackground accentShift={Math.sin(frame / 90)} />
      <Audio src={staticFile('v5a-cinema-audio.wav')} volume={0.68} />

      <Sequence from={0} durationInFrames={180}>
        <Scene1Opening />
      </Sequence>
      <Sequence from={180} durationInFrames={330}>
        <Scene2Share />
      </Sequence>
      <Sequence from={510} durationInFrames={330}>
        <Scene3DeskUI />
      </Sequence>
      <Sequence from={840} durationInFrames={270}>
        <Scene4Search />
      </Sequence>
      <Sequence from={1110} durationInFrames={210}>
        <Scene5Finale />
      </Sequence>
    </AbsoluteFill>
  );
};
