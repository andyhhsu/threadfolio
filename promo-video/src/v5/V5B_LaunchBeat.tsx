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
import { IvoryStudioStage } from '../v3/IvoryStudioStage';
import {
  V5_COMPANION_SHOWCASE,
  V5HeaderPill,
  V5LaunchFinale,
  V5TrustSlam,
  V5WashiQuoteCard,
} from './V5Shared';

/**
 * V5B: 13.0s @ 60fps = 780 frames
 * Official Launch — Ultra-Short Beat-Cut Edition (high completion rate)
 */
export const V5B_DURATION_FRAMES = 780;

/* 0–84f (1.4s): Kinetic Hook */
const BeatHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 12, stiffness: 280 } });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.terracotta,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 64px',
      }}
    >
      <div
        style={{
          transform: `scale(${interpolate(s, [0, 1], [0.8, 1])})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <V5HeaderPill dark text="Android 正式上架" />
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 108,
            color: '#FFFDF9',
            textAlign: 'center',
            lineHeight: 1.15,
            letterSpacing: 2,
          }}
        >
          Threads 珍藏
          <br />
          別再滑到手酸
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 84–174f (1.5s): 3s Share + 5s Auto-Archive */
const BeatQuickSave: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 240 } });
  const checked = frame >= 36;
  return (
    <IvoryStudioStage accentIntensity={0.9}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 40 }}>
        <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 82, color: PALETTE.inkPrimary }}>
          分享即秒存歸檔
        </div>
        <div
          style={{
            transform: `scale(${interpolate(pop, [0, 1], [0.88, 1])})`,
            width: 820,
            backgroundColor: '#FFFDF9',
            border: `3px solid ${checked ? PALETTE.sage : PALETTE.paperBorder}`,
            borderRadius: 36,
            overflow: 'hidden',
            boxShadow: '0 28px 66px rgba(31,29,26,0.14)',
          }}
        >
          <div style={{ height: 10, backgroundColor: PALETTE.paperSurface }}>
            <div style={{ width: checked ? '100%' : '56%', height: '100%', backgroundColor: checked ? PALETTE.sage : PALETTE.terracotta }} />
          </div>
          <div style={{ padding: '42px 44px' }}>
            <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 38, color: PALETTE.inkPrimary, marginBottom: 14 }}>
              {checked ? '✓ 已加標籤並自動歸檔' : '已秒存至待整理（5 秒）'}
            </div>
            <div style={{ display: 'flex', gap: 14, marginTop: 28 }}>
              {['#台北咖啡', '#旅遊名單', '#好文'].map((t, i) => (
                <div
                  key={t}
                  style={{
                    padding: '14px 28px',
                    borderRadius: 999,
                    backgroundColor: i === 0 && checked ? PALETTE.terracotta : PALETTE.paperSurface,
                    color: i === 0 && checked ? '#FFF' : PALETTE.inkPrimary,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 28,
                    transform: i === 0 && checked ? 'scale(1.08)' : 'scale(1)',
                  }}
                >
                  {i === 0 && checked ? `✓ ${t}` : t}
                </div>
              ))}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* 174–258f (1.4s): Instant Search */
const BeatSearch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 250 } });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.darkBg,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 64px',
        gap: 38,
      }}
    >
      <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 84, color: '#F4EFE6' }}>
        打字一秒找到
      </div>
      <div
        style={{
          width: '100%',
          maxWidth: 840,
          transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <div
          style={{
            backgroundColor: '#24201C',
            border: `3px solid ${PALETTE.terracottaLight}`,
            borderRadius: 999,
            padding: '24px 36px',
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 38,
            color: '#F4EFE6',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>🔍 咖啡 布丁</span>
          <span style={{ color: PALETTE.terracottaLight }}>命中 1 篇</span>
        </div>
        <div
          style={{
            backgroundColor: '#FFFDF9',
            borderRadius: 30,
            padding: '32px 36px',
            fontFamily: FONT_SANS,
            fontSize: 32,
            lineHeight: 1.55,
            color: PALETTE.inkPrimary,
          }}
        >
          大安區靜巷手沖
          <span style={{ backgroundColor: '#FCE3D8', color: PALETTE.terracotta, fontWeight: 700, padding: '0 6px', borderRadius: 6 }}>咖啡</span>
          吧台，焦糖
          <span style={{ backgroundColor: '#FCE3D8', color: PALETTE.terracotta, fontWeight: 700, padding: '0 6px', borderRadius: 6 }}>布丁</span>
          必點！
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 258–342f (1.4s): Washi Quote Card Pop */
const BeatQuoteCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 14, stiffness: 230 } });
  return (
    <IvoryStudioStage accentIntensity={1.25}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 38 }}>
        <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 78, color: PALETTE.inkPrimary }}>
          翻舊藏・做書摘卡
        </div>
        <V5WashiQuoteCard progress={p} />
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* 342–444f (1.7s): Rapid Companion Trio + Favorites Grid */
const BeatCompanions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <IvoryStudioStage accentIntensity={0.9}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: '0 58px', gap: 40 }}>
        <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 74, color: PALETTE.inkPrimary, textAlign: 'center' }}>
          15 隻紙藝小夥伴陪讀
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22, width: '100%', maxWidth: 920 }}>
          {V5_COMPANION_SHOWCASE.map((c, idx) => {
            const p = spring({ frame: frame - idx * 4, fps, config: { damping: 12, stiffness: 260 } });
            return (
              <div
                key={c.id}
                style={{
                  backgroundColor: '#FFF',
                  border: `3px solid ${c.ring}`,
                  borderRadius: 28,
                  padding: 12,
                  transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`,
                  opacity: interpolate(p, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
                }}
              >
                <div style={{ width: '100%', aspectRatio: '1/1', borderRadius: 20, overflow: 'hidden', position: 'relative' }}>
                  <Img src={staticFile(`companions/${c.id}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {c.limited ? (
                    <div style={{ position: 'absolute', top: 8, left: 8, backgroundColor: '#2E593F', color: '#FFF', fontSize: 15, fontWeight: 700, padding: '3px 10px', borderRadius: 999 }}>
                      🎄 限定
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

export const CuijianV5BLaunchBeat: React.FC = () => {
  ensureFontsLoaded();
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.paperBg }}>
      <Audio src={staticFile('v5b-beat-audio.wav')} volume={0.85} />
      <Sequence from={0} durationInFrames={84}>
        <BeatHook />
      </Sequence>
      <Sequence from={84} durationInFrames={90}>
        <BeatQuickSave />
      </Sequence>
      <Sequence from={174} durationInFrames={84}>
        <BeatSearch />
      </Sequence>
      <Sequence from={258} durationInFrames={84}>
        <BeatQuoteCard />
      </Sequence>
      <Sequence from={342} durationInFrames={102}>
        <BeatCompanions />
      </Sequence>
      <Sequence from={444} durationInFrames={168}>
        <V5TrustSlam beatFrames={56} compact />
      </Sequence>
      <Sequence from={612} durationInFrames={168}>
        <V5LaunchFinale ctaText="Google Play 搜尋「脆箋」" />
      </Sequence>
    </AbsoluteFill>
  );
};
