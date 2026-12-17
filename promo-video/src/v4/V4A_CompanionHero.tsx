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
import { V4_COMPANIONS, V4IvoryFinale, V4TrustSlam } from './V4Shared';

/**
 * V4A: 18.0 seconds @ 60fps = 1080 frames
 * Hero Showcase of Paper-Craft Reading Companions + Core Value
 */
export const V4A_DURATION_FRAMES = 1080;

/* =========================================================
 * Act 1 (0 - 144f / 0.0 - 2.4s): Pain-Point Kinetic Slam
 * ========================================================= */
const V4AAct1Hook: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase1 = frame < 49;
  const phase2 = frame >= 49 && frame < 93;
  const phase3 = frame >= 93;

  const p1Spring = spring({ frame, fps, config: { damping: 14, stiffness: 200 } });
  const p2Spring = spring({ frame: Math.max(0, frame - 49), fps, config: { damping: 14, stiffness: 220 } });

  const slam1 = spring({ frame: Math.max(0, frame - 93), fps, config: { damping: 11, stiffness: 300 } });
  const slam2 = spring({ frame: Math.max(0, frame - 104), fps, config: { damping: 11, stiffness: 300 } });
  const slam3 = spring({ frame: Math.max(0, frame - 115), fps, config: { damping: 11, stiffness: 300 } });

  // Terracotta editorial curtain wipe at 2.26s (frame 135 -> 144)
  const wipeProgress = interpolate(frame, [134, 144], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const floatingTags = [
    { text: '#台北布丁探店', x: 110, y: 470, rot: -6 },
    { text: '#AI效率神工具', x: 640, y: 510, rot: 5 },
    { text: '#週末咖啡清單', x: 140, y: 1320, rot: 4 },
    { text: '#日本私房旅宿', x: 610, y: 1270, rot: -5 },
  ];

  return (
    <IvoryStudioStage accentIntensity={0.9}>
      {/* Floating buried post pills in Phase 1 & 2 */}
      {!phase3 &&
        floatingTags.map((tag, i) => {
          const scatter = phase2 ? interpolate(frame, [49, 88], [0, (i % 2 === 0 ? -1 : 1) * 90], { extrapolateRight: 'clamp' }) : 0;
          const opacity = phase2
            ? interpolate(frame, [49, 86], [0.9, 0.25], { extrapolateRight: 'clamp' })
            : interpolate(p1Spring, [0, 1], [0, 0.92]);
          return (
            <div
              key={tag.text}
              style={{
                position: 'absolute',
                left: tag.x,
                top: tag.y + scatter * 0.5,
                transform: `rotate(${tag.rot}deg) translateX(${scatter}px)`,
                opacity,
                padding: '16px 32px',
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                border: `2px solid ${PALETTE.paperBorder}`,
                boxShadow: '0 14px 32px rgba(31, 29, 26, 0.08)',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 30,
                color: PALETTE.inkSecondary,
              }}
            >
              {tag.text}
            </div>
          );
        })}

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 80px',
        }}
      >
        {phase1 && (
          <div
            style={{
              textAlign: 'center',
              transform: `scale(${interpolate(p1Spring, [0, 1], [0.88, 1])})`,
              opacity: p1Spring,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 42,
                color: PALETTE.terracotta,
                letterSpacing: 4,
                marginBottom: 24,
              }}
            >
              滑 Threads 的日常
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 102,
                color: PALETTE.inkPrimary,
                lineHeight: 1.22,
                letterSpacing: 2,
              }}
            >
              存了兩百篇
              <br />
              好文與探店
            </div>
          </div>
        )}

        {phase2 && (
          <div
            style={{
              textAlign: 'center',
              transform: `scale(${interpolate(p2Spring, [0, 1], [1.12, 1])})`,
              opacity: p2Spring,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 108,
                color: PALETTE.inkPrimary,
                letterSpacing: 6,
              }}
            >
              要用的時候⋯
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 36,
                color: PALETTE.inkMuted,
                marginTop: 26,
                letterSpacing: 2,
              }}
            >
              截圖海撈半天、訊息早就沉底
            </div>
          </div>
        )}

        {phase3 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
            {[
              { char: '找', s: slam1 },
              { char: '不', s: slam2 },
              { char: '到', s: slam3 },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  width: 240,
                  height: 270,
                  borderRadius: 38,
                  backgroundColor: idx === 2 ? PALETTE.terracotta : '#FFFFFF',
                  border: idx === 2 ? 'none' : `3px solid ${PALETTE.paperBorder}`,
                  boxShadow:
                    idx === 2
                      ? '0 28px 60px rgba(196, 93, 62, 0.34)'
                      : '0 22px 46px rgba(31, 29, 26, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: 148,
                  color: idx === 2 ? '#FFFDF9' : PALETTE.inkPrimary,
                  transform: `scale(${interpolate(item.s, [0, 1], [1.35, 1])}) translateY(${interpolate(item.s, [0, 1], [40, 0])}px)`,
                  opacity: item.s,
                }}
              >
                {item.char}
              </div>
            ))}
          </div>
        )}
      </AbsoluteFill>

      {/* Crisp Terracotta Curtain Wipe */}
      {wipeProgress > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: `${wipeProgress * 100}%`,
            backgroundColor: PALETTE.terracotta,
          }}
        />
      )}
    </IvoryStudioStage>
  );
};

/* =========================================================
 * Act 2 (144 - 252f / 2.4 - 4.2s): Brand Hero Reveal
 * ========================================================= */
const V4AAct2BrandReveal: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const curtainExit = interpolate(frame, [0, 12], [1, 0], {
    extrapolateRight: 'clamp',
  });
  const reveal = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 160 } });
  const kittenPop = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 10, stiffness: 200 } });
  const hop = Math.abs(Math.sin(Math.max(0, frame - 24) / 9)) * 12;

  return (
    <IvoryStudioStage accentIntensity={1.1}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 80px',
        }}
      >
        {/* Icon + peeking kitten */}
        <div style={{ position: 'relative', marginBottom: 46 }}>
          <Img
            src={staticFile('companions/sprites/paper-kitten.png')}
            style={{
              position: 'absolute',
              top: -112 - hop,
              right: -28,
              width: 132,
              height: 132,
              objectFit: 'contain',
              transform: `scale(${kittenPop}) rotate(${interpolate(kittenPop, [0, 1], [-12, 6])}deg)`,
              filter: 'drop-shadow(0 12px 18px rgba(31, 29, 26, 0.16))',
              zIndex: 3,
            }}
          />
          <div
            style={{
              width: 244,
              height: 244,
              borderRadius: 62,
              overflow: 'hidden',
              border: '4px solid #FFFDF9',
              boxShadow:
                '0 34px 72px rgba(196, 93, 62, 0.22), 0 12px 28px rgba(31, 29, 26, 0.12)',
              transform: `scale(${interpolate(reveal, [0, 1], [0.76, 1])})`,
              opacity: reveal,
            }}
          >
            <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 142,
            color: PALETTE.inkPrimary,
            letterSpacing: 16,
            lineHeight: 1.06,
            opacity: reveal,
            transform: `translateY(${interpolate(reveal, [0, 1], [28, 0])}px)`,
          }}
        >
          脆箋
        </div>

        <div
          style={{
            marginTop: 26,
            padding: '14px 36px',
            borderRadius: 999,
            backgroundColor: PALETTE.terracottaSoft,
            color: PALETTE.terracotta,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: 2,
            opacity: reveal,
          }}
        >
          專為 Threads 打造的極簡私人書籤
        </div>
      </AbsoluteFill>

      {curtainExit > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: `${curtainExit * 100}%`,
            backgroundColor: PALETTE.terracotta,
          }}
        />
      )}
    </IvoryStudioStage>
  );
};

/* =========================================================
 * Act 3 (252 - 444f / 4.2 - 7.4s): Quick Share + Instant Search "布丁"
 * ========================================================= */
const V4AAct3QuickFlow: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isSearch = frame >= 93; // switches at 5.75s
  const shareEnter = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });
  const tagTapped = frame >= 39; // 4.85s audio tick
  const tapPop = spring({ frame: Math.max(0, frame - 39), fps, config: { damping: 11, stiffness: 260 } });

  const searchFrame = Math.max(0, frame - 93);
  const searchEnter = spring({ frame: searchFrame, fps, config: { damping: 14, stiffness: 180 } });
  // typing "布" at 6.1s (local 114f -> searchFrame 21), "丁" at 6.32s (local 127f -> searchFrame 34), result pop at 6.52s (local 139f -> searchFrame 46)
  const query = searchFrame < 21 ? '' : searchFrame < 34 ? '布' : '布丁';
  const resultPop = spring({ frame: Math.max(0, searchFrame - 44), fps, config: { damping: 13, stiffness: 220 } });

  return (
    <IvoryStudioStage accentIntensity={1.0}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 64px',
        }}
      >
        {!isSearch ? (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              transform: `translateY(${interpolate(shareEnter, [0, 1], [60, 0])}px)`,
              opacity: shareEnter,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 32,
                color: PALETTE.terracotta,
                letterSpacing: 3,
                marginBottom: 16,
              }}
            >
              STEP 01 · 分享即收
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 78,
                color: PALETTE.inkPrimary,
                textAlign: 'center',
                lineHeight: 1.18,
                marginBottom: 56,
              }}
            >
              3 秒貼上標籤歸檔
            </div>

            {/* Oversized QuickSave Editorial Card */}
            <div
              style={{
                width: '100%',
                borderRadius: 42,
                backgroundColor: '#FFFFFF',
                border: `2px solid ${PALETTE.paperBorder}`,
                boxShadow: '0 32px 72px rgba(31, 29, 26, 0.12)',
                padding: '44px 42px',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 99,
                      backgroundColor: PALETTE.terracotta,
                    }}
                  />
                  <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 28, color: PALETTE.inkMuted }}>
                    從 Threads 分享 · @taipei_eats
                  </span>
                </div>
                {tagTapped && (
                  <div
                    style={{
                      padding: '8px 20px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.sageSoft,
                      color: PALETTE.sage,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 24,
                      transform: `scale(${tapPop})`,
                    }}
                  >
                    ✓ 已自動歸檔
                  </div>
                )}
              </div>

              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: 40,
                  color: PALETTE.inkPrimary,
                  lineHeight: 1.48,
                  marginBottom: 36,
                }}
              >
                這家赤峰街焦糖布丁真的封神，苦甜焦糖配淺焙手沖完全必收⋯
              </div>

              {/* Tag Selector Row */}
              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                {['#台北咖啡', '#美食探店', '#週末清單'].map((tag, idx) => {
                  const active = idx === 0 && tagTapped;
                  return (
                    <div
                      key={tag}
                      style={{
                        padding: '18px 34px',
                        borderRadius: 999,
                        backgroundColor: active ? PALETTE.terracotta : PALETTE.paperSurface,
                        color: active ? '#FFFDF9' : PALETTE.inkPrimary,
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: 32,
                        transform: active ? `scale(${interpolate(tapPop, [0, 1], [0.9, 1.04])})` : 'none',
                        boxShadow: active ? '0 12px 26px rgba(196, 93, 62, 0.3)' : 'none',
                      }}
                    >
                      {active ? `✓ ${tag}` : tag}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Paper Points Toast */}
            {tagTapped && (
              <div
                style={{
                  marginTop: 34,
                  padding: '16px 36px',
                  borderRadius: 999,
                  backgroundColor: '#1E1B18',
                  color: '#FAF7F2',
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 30,
                  transform: `translateY(${interpolate(tapPop, [0, 1], [24, 0])}px)`,
                  opacity: tapPop,
                  boxShadow: '0 18px 36px rgba(31, 29, 26, 0.2)',
                }}
              >
                ✦ 收藏歸檔成功 · 紙頁點數 +2
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              transform: `translateY(${interpolate(searchEnter, [0, 1], [50, 0])}px)`,
              opacity: searchEnter,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 32,
                color: PALETTE.terracotta,
                letterSpacing: 3,
                marginBottom: 16,
              }}
            >
              STEP 02 · 秒速找回
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 78,
                color: PALETTE.inkPrimary,
                textAlign: 'center',
                lineHeight: 1.18,
                marginBottom: 52,
              }}
            >
              關鍵字一打立刻命中
            </div>

            {/* Search Input Bar */}
            <div
              style={{
                width: '100%',
                height: 112,
                borderRadius: 32,
                backgroundColor: '#FFFFFF',
                border: `3px solid ${PALETTE.terracotta}`,
                boxShadow: '0 22px 52px rgba(196, 93, 62, 0.16)',
                display: 'flex',
                alignItems: 'center',
                padding: '0 38px',
                gap: 20,
                boxSizing: 'border-box',
                marginBottom: 34,
              }}
            >
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke={PALETTE.terracotta} strokeWidth="2.6" />
                <path d="M20 20L16.2 16.2" stroke={PALETTE.terracotta} strokeWidth="2.6" strokeLinecap="round" />
              </svg>
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 44, color: PALETTE.inkPrimary }}>
                {query || <span style={{ color: PALETTE.inkMuted }}>搜尋關鍵字...</span>}
                <span
                  style={{
                    display: 'inline-block',
                    width: 4,
                    height: 44,
                    backgroundColor: PALETTE.terracotta,
                    marginLeft: 6,
                    verticalAlign: 'middle',
                    opacity: Math.floor(searchFrame / 15) % 2 === 0 ? 1 : 0,
                  }}
                />
              </div>
            </div>

            {/* Instant Result Card */}
            {searchFrame >= 44 && (
              <div
                style={{
                  width: '100%',
                  borderRadius: 38,
                  backgroundColor: '#FFFFFF',
                  border: `2px solid ${PALETTE.paperBorder}`,
                  boxShadow: '0 26px 56px rgba(31, 29, 26, 0.11)',
                  padding: '38px 40px',
                  boxSizing: 'border-box',
                  transform: `translateY(${interpolate(resultPop, [0, 1], [36, 0])}px) scale(${interpolate(resultPop, [0, 1], [0.95, 1])})`,
                  opacity: resultPop,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 28, color: PALETTE.inkSecondary }}>
                    @taipei_eats
                  </span>
                  <span
                    style={{
                      padding: '8px 22px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.terracottaSoft,
                      color: PALETTE.terracotta,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 24,
                    }}
                  >
                    #台北咖啡
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: FONT_SERIF,
                    fontWeight: 700,
                    fontSize: 38,
                    color: PALETTE.inkPrimary,
                    lineHeight: 1.5,
                  }}
                >
                  這家赤峰街焦糖
                  <span
                    style={{
                      backgroundColor: PALETTE.amberSoft,
                      color: PALETTE.terracotta,
                      padding: '2px 10px',
                      borderRadius: 10,
                    }}
                  >
                    布丁
                  </span>
                  真的封神，苦甜焦糖配淺焙手沖完全必收！
                </div>
              </div>
            )}
          </div>
        )}
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* =========================================================
 * Act 4 (444 - 804f / 7.4 - 13.4s): HERO COMPANION SHOWCASE!
 *   Phase A (0 - 189f):   Coffee Shiba strolling on search bar -> nap zZ -> tap wake-up!
 *   Phase B (189 - 282f): All 12 real paper-craft companions 4x3 gallery cascade!
 *   Phase C (282 - 360f): Legendary Gold-Foil Owl & Deer spotlight!
 * ========================================================= */
const V4AAct4CompanionHero: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase = frame < 189 ? 'stroll' : frame < 282 ? 'grid' : 'legendary';

  // ---- Phase A animations ----
  const stageEnter = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });
  // Stroll 0 -> 78f (moving from right x=+240 to center x=-10)
  const strollX = interpolate(frame, [0, 78], [240, -10], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isWalking = frame < 78;
  const isNapping = frame >= 78 && frame < 133;
  const isWoken = frame >= 133;

  // Walking bounce hops synced to 7.9s (30f) and 8.3s (54f)
  const walkBounce = isWalking ? Math.abs(Math.sin((frame / 12) * Math.PI)) * 20 : 0;
  const walkTilt = isWalking ? Math.sin((frame / 12) * Math.PI) * 5 : 0;

  // Nap gentle breathing squish
  const napSquish = isNapping ? 1 - 0.045 * Math.sin(((frame - 78) / 14) * Math.PI) : 1;

  // Wake-up startled hop at local frame 133 (9.62s audio tap + pop!)
  const wakeSpring = spring({ frame: Math.max(0, frame - 133), fps, config: { damping: 9, stiffness: 260 } });
  const wakeHopY = isWoken
    ? Math.sin(Math.min(1, (frame - 133) / 18) * Math.PI) * 56
    : 0;
  const wakeScaleX = isWoken ? interpolate(wakeSpring, [0, 0.4, 1], [1.14, 0.94, 1]) : 1;
  const wakeScaleY = isWoken ? interpolate(wakeSpring, [0, 0.4, 1], [0.86, 1.08, 1]) : napSquish;

  // Touch ripple at 133f
  const rippleProgress = interpolate(frame, [131, 152], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ---- Phase B animations (189 -> 282f) ----
  const gridFrame = Math.max(0, frame - 189);
  const gridHeader = spring({ frame: gridFrame, fps, config: { damping: 14, stiffness: 180 } });

  // ---- Phase C animations (282 -> 360f) ----
  const legFrame = Math.max(0, frame - 282);
  const legEnter = spring({ frame: legFrame, fps, config: { damping: 14, stiffness: 170 } });
  const sheenX = interpolate(legFrame, [8, 52], [-120, 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <IvoryStudioStage accentIntensity={phase === 'legendary' ? 1.35 : 1.05}>
      {phase === 'stroll' && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 64px',
            opacity: stageEnter,
          }}
        >
          {/* Editorial Header */}
          <div
            style={{
              padding: '12px 32px',
              borderRadius: 999,
              backgroundColor: PALETTE.terracottaSoft,
              color: PALETTE.terracotta,
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 28,
              letterSpacing: 3,
              marginBottom: 22,
            }}
          >
            NEW · 紙藝小夥伴
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 78,
              color: PALETTE.inkPrimary,
              textAlign: 'center',
              lineHeight: 1.2,
              marginBottom: 18,
            }}
          >
            收文章，順便養隻
            <br />
            陪你散步的小夥伴
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 32,
              color: PALETTE.inkSecondary,
              marginBottom: 340,
            }}
          >
            會在搜尋列上散步、打盹，點牠還會互動！
          </div>

          {/* Magnified Real Search Bar with Strolling Coffee Shiba Cutout */}
          <div style={{ width: '100%', position: 'relative' }}>
            {/* Character Stage perched RIGHT on top of the Search Bar */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                bottom: 98,
                transform: `translateX(calc(-50% + ${strollX}px))`,
                width: 240,
                height: 240,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                zIndex: 5,
              }}
            >
              {/* Quote Bubble after tap wake-up */}
              {isWoken && (
                <div
                  style={{
                    position: 'absolute',
                    top: -78,
                    whiteSpace: 'nowrap',
                    padding: '16px 32px',
                    borderRadius: 28,
                    backgroundColor: '#FFFFFF',
                    border: `2.5px solid ${PALETTE.terracotta}`,
                    boxShadow: '0 18px 40px rgba(196, 93, 62, 0.2)',
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 28,
                    color: PALETTE.inkPrimary,
                    transform: `scale(${wakeSpring}) translateY(${interpolate(wakeSpring, [0, 1], [16, 0])}px)`,
                    opacity: wakeSpring,
                  }}
                >
                  <span style={{ color: PALETTE.terracotta, marginRight: 10 }}>♥</span>
                  汪！週末就去探這家咖啡廳？
                </div>
              )}

              {/* Floating zZ while napping */}
              {isNapping && (
                <div
                  style={{
                    position: 'absolute',
                    top: -20,
                    right: 16,
                    display: 'flex',
                    gap: 8,
                    alignItems: 'flex-end',
                  }}
                >
                  {[
                    { txt: 'z', size: 28, delay: 0 },
                    { txt: 'Z', size: 38, delay: 12 },
                    { txt: 'z', size: 46, delay: 24 },
                  ].map((item, idx) => {
                    const cycle = ((frame - 78 + item.delay) % 42) / 42;
                    return (
                      <span
                        key={idx}
                        style={{
                          fontFamily: FONT_SERIF,
                          fontWeight: 700,
                          fontSize: item.size,
                          color: PALETTE.terracotta,
                          opacity: Math.sin(cycle * Math.PI),
                          transform: `translateY(${-cycle * 44}px)`,
                        }}
                      >
                        {item.txt}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Touch tap ripple */}
              {rippleProgress > 0 && rippleProgress < 1 && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 66,
                    width: 120 + rippleProgress * 110,
                    height: 120 + rippleProgress * 110,
                    borderRadius: 999,
                    border: `5px solid ${PALETTE.terracotta}`,
                    opacity: 1 - rippleProgress,
                  }}
                />
              )}

              {/* Real Cutout Sprite: Coffee Shiba */}
              <Img
                src={staticFile('companions/sprites/coffee-shiba.png')}
                style={{
                  width: 224,
                  height: 224,
                  objectFit: 'contain',
                  transformOrigin: 'center bottom',
                  transform: `translateY(${-(walkBounce + wakeHopY)}px) rotate(${walkTilt}deg) scale(${wakeScaleX}, ${wakeScaleY})`,
                  filter: 'drop-shadow(0 12px 18px rgba(31, 29, 26, 0.16))',
                }}
              />

              {/* Ground contact shadow on the search bar edge */}
              <div
                style={{
                  width: 118 - (walkBounce + wakeHopY) * 0.45,
                  height: 14,
                  borderRadius: 999,
                  backgroundColor: 'rgba(31, 29, 26, 0.15)',
                  filter: 'blur(4px)',
                  marginTop: -10,
                }}
              />
            </div>

            {/* White Paper Search Bar */}
            <div
              style={{
                width: '100%',
                height: 114,
                borderRadius: 34,
                backgroundColor: '#FFFFFF',
                border: `2.5px solid ${PALETTE.paperBorder}`,
                boxShadow: '0 26px 60px rgba(31, 29, 26, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 38px',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" stroke={PALETTE.inkMuted} strokeWidth="2.4" />
                  <path d="M20 20L16.2 16.2" stroke={PALETTE.inkMuted} strokeWidth="2.4" strokeLinecap="round" />
                </svg>
                <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 32, color: PALETTE.inkMuted }}>
                  搜尋文章、作者或個人筆記⋯
                </span>
              </div>
              <div
                style={{
                  padding: '10px 22px',
                  borderRadius: 999,
                  backgroundColor: PALETTE.terracottaSoft,
                  color: PALETTE.terracotta,
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 24,
                }}
              >
                手沖咖啡柴犬
              </div>
            </div>
          </div>

          {/* Bottom Rule Hint */}
          <div
            style={{
              marginTop: 72,
              padding: '18px 40px',
              borderRadius: 24,
              backgroundColor: '#FFFFFF',
              border: `2px solid ${PALETTE.paperBorder}`,
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 28,
              color: PALETTE.inkSecondary,
              boxShadow: '0 14px 32px rgba(31, 29, 26, 0.06)',
            }}
          >
            收藏 <span style={{ color: PALETTE.terracotta }}>+1</span> · 歸檔{' '}
            <span style={{ color: PALETTE.terracotta }}>+2</span> · 寫筆記{' '}
            <span style={{ color: PALETTE.terracotta }}>+3</span> → 集滿解鎖紙藝小夥伴
          </div>
        </AbsoluteFill>
      )}

      {phase === 'grid' && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '126px 76px 86px',
          }}
        >
          <div
            style={{
              textAlign: 'center',
              marginBottom: 28,
              opacity: gridHeader,
              transform: `translateY(${interpolate(gridHeader, [0, 1], [24, 0])}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 26,
                color: PALETTE.terracotta,
                letterSpacing: 4,
                marginBottom: 8,
              }}
            >
              PAPER-CRAFT COLLECTION
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 66,
                color: PALETTE.inkPrimary,
                letterSpacing: 3,
                lineHeight: 1.15,
              }}
            >
              12 款手工摺紙圖鑑
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 26,
                color: PALETTE.inkSecondary,
                marginTop: 8,
              }}
            >
              原紙 6 款 · 彩箋 4 款 · 傳說金箔 2 款
            </div>
          </div>

          {/* 3 Columns x 4 Rows Crisp Museum Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 18,
              width: '100%',
            }}
          >
            {V4_COMPANIONS.map((item, idx) => {
              const cardPop = spring({
                frame: Math.max(0, gridFrame - idx * 3),
                fps,
                config: { damping: 14, stiffness: 230 },
              });
              return (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 24,
                    padding: '12px 14px 12px',
                    border: `2.5px solid ${item.rarity === 'common' ? PALETTE.paperBorder : item.ringColor}`,
                    boxShadow: '0 14px 28px rgba(31, 29, 26, 0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    transform: `scale(${interpolate(cardPop, [0, 1], [0.8, 1])}) translateY(${interpolate(cardPop, [0, 1], [24, 0])}px)`,
                    opacity: cardPop,
                  }}
                >
                  <div
                    style={{
                      width: 196,
                      height: 196,
                      borderRadius: 18,
                      overflow: 'hidden',
                      marginBottom: 10,
                      backgroundColor: '#F5EFE6',
                    }}
                  >
                    <Img
                      src={staticFile(`companions/${item.id}.jpg`)}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 23,
                      color: PALETTE.inkPrimary,
                      marginBottom: 6,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.name}
                  </div>
                  <div
                    style={{
                      padding: '3px 13px',
                      borderRadius: 999,
                      backgroundColor: item.badgeBg,
                      color: item.badgeFg,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 17,
                    }}
                  >
                    {item.rarityLabel}
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}

      {phase === 'legendary' && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 64px',
          }}
        >
          {/* Warm Gold Aura */}
          <div
            style={{
              position: 'absolute',
              width: 900,
              height: 900,
              borderRadius: 999,
              background:
                'radial-gradient(circle, rgba(212,168,83,0.22) 0%, rgba(250,247,242,0) 68%)',
            }}
          />

          <div
            style={{
              padding: '12px 34px',
              borderRadius: 999,
              backgroundColor: '#FBF1D6',
              border: '2px solid #D4A853',
              color: '#8E6212',
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 30,
              letterSpacing: 3,
              marginBottom: 24,
              opacity: legEnter,
            }}
          >
            ★ 傳說金箔 · 稀有度 5%
          </div>

          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 82,
              color: PALETTE.inkPrimary,
              textAlign: 'center',
              lineHeight: 1.18,
              marginBottom: 56,
              opacity: legEnter,
              transform: `translateY(${interpolate(legEnter, [0, 1], [24, 0])}px)`,
            }}
          >
            愈用心整理收藏
            <br />
            愈容易遇見燙金館長
          </div>

          {/* Two Large Legendary Gold-Foil Cards */}
          <div style={{ display: 'flex', gap: 32, width: '100%' }}>
            {[
              { id: 'gold-owl', name: '金箔夜讀貓頭鷹', title: '典藏書庫的燙金館長' },
              { id: 'gold-deer', name: '星夜金箔白鹿', title: '踏光而來的紙藝靈獸' },
            ].map((item, idx) => {
              const cardS = spring({
                frame: Math.max(0, legFrame - idx * 8),
                fps,
                config: { damping: 13, stiffness: 170 },
              });
              return (
                <div
                  key={item.id}
                  style={{
                    flex: 1,
                    borderRadius: 38,
                    backgroundColor: '#FFFFFF',
                    border: '4px solid #D4A853',
                    padding: 22,
                    boxShadow: '0 28px 64px rgba(180, 132, 36, 0.24)',
                    position: 'relative',
                    overflow: 'hidden',
                    transform: `scale(${interpolate(cardS, [0, 1], [0.86, 1])})`,
                    opacity: cardS,
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      aspectRatio: '1 / 1',
                      borderRadius: 26,
                      overflow: 'hidden',
                      marginBottom: 22,
                      position: 'relative',
                    }}
                  >
                    <Img
                      src={staticFile(`companions/${item.id}.jpg`)}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {/* Gold sheen diagonal sweep */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(120deg, rgba(255,255,255,0) 35%, rgba(255,244,204,0.62) 50%, rgba(255,255,255,0) 65%)',
                        transform: `translateX(${sheenX}%)`,
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SERIF,
                      fontWeight: 700,
                      fontSize: 36,
                      color: PALETTE.inkPrimary,
                      textAlign: 'center',
                      marginBottom: 8,
                    }}
                  >
                    {item.name}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 24,
                      color: '#8E6212',
                      textAlign: 'center',
                    }}
                  >
                    {item.title}
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </IvoryStudioStage>
  );
};

export const CuijianV4ACompanionHero: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF7F2' }}>
      <Audio src={staticFile('v4a-audio.wav')} volume={0.96} />

      <Sequence from={0} durationInFrames={144}>
        <V4AAct1Hook />
      </Sequence>
      <Sequence from={144} durationInFrames={108}>
        <V4AAct2BrandReveal />
      </Sequence>
      <Sequence from={252} durationInFrames={192}>
        <V4AAct3QuickFlow />
      </Sequence>
      <Sequence from={444} durationInFrames={360}>
        <V4AAct4CompanionHero />
      </Sequence>
      <Sequence from={804} durationInFrames={132}>
        <V4TrustSlam />
      </Sequence>
      <Sequence from={936} durationInFrames={144}>
        <V4IvoryFinale subtitle="把滑過的 Threads 好文，好好留住。" />
      </Sequence>
    </AbsoluteFill>
  );
};
