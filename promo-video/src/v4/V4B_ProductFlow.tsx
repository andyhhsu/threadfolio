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
import { PhoneFrame } from '../components/PhoneFrame';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';
import { IvoryStudioStage } from '../v3/IvoryStudioStage';
import { V4IvoryFinale } from './V4Shared';

/**
 * V4B: 15.0 seconds @ 60fps = 900 frames
 * Sleek Real-UI Product Tour with Strolling Paper Companion Easter Egg
 */
export const V4B_DURATION_FRAMES = 900;

/* Shared Inside-Phone Header + Bottom Nav for authentic app consistency */
const AppHeaderBar: React.FC = () => (
  <div
    style={{
      padding: '18px 28px 12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div
        style={{
          fontFamily: FONT_SERIF,
          fontWeight: 700,
          fontSize: 38,
          color: PALETTE.inkPrimary,
          letterSpacing: 3,
        }}
      >
        脆箋
      </div>
      <div
        style={{
          padding: '4px 12px',
          borderRadius: 999,
          backgroundColor: PALETTE.paperSurface,
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize: 16,
          color: PALETTE.inkSecondary,
        }}
      >
        24 篇
      </div>
    </div>
    <div
      style={{
        padding: '10px 20px',
        borderRadius: 999,
        backgroundColor: PALETTE.terracotta,
        color: '#FFFDF9',
        fontFamily: FONT_SANS,
        fontWeight: 700,
        fontSize: 20,
      }}
    >
      ＋ 收連結
    </div>
  </div>
);

const AppBottomTabs: React.FC<{ active: 'feed' | 'index' | 'settings' }> = ({ active }) => {
  const tabs: Array<{ key: 'feed' | 'index' | 'settings'; label: string }> = [
    { key: 'feed', label: '收藏' },
    { key: 'index', label: '索引' },
    { key: 'settings', label: '設定' },
  ];
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 86,
        backgroundColor: '#FAF7F2',
        borderTop: `1.5px solid ${PALETTE.paperBorder}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingBottom: 6,
      }}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <div
            key={tab.key}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: 99,
                backgroundColor: isActive ? PALETTE.terracotta : 'transparent',
              }}
            />
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 23,
                color: isActive ? PALETTE.terracotta : PALETTE.inkMuted,
              }}
            >
              {tab.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/* =========================================================
 * Act 1 (0 - 132f / 0.0 - 2.2s): Clean Editorial Opener
 * ========================================================= */
const V4BAct1Opener: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hero = spring({ frame, fps, config: { damping: 14, stiffness: 165 } });
  const pills = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 175 } });

  return (
    <IvoryStudioStage accentIntensity={1.0}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 80px',
        }}
      >
        <div
          style={{
            width: 230,
            height: 230,
            borderRadius: 58,
            overflow: 'hidden',
            border: '4px solid #FFFDF9',
            boxShadow: '0 32px 68px rgba(196, 93, 62, 0.22)',
            transform: `scale(${interpolate(hero, [0, 1], [0.8, 1])})`,
            opacity: hero,
            marginBottom: 42,
          }}
        >
          <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 138,
            color: PALETTE.inkPrimary,
            letterSpacing: 14,
            lineHeight: 1.08,
            opacity: hero,
          }}
        >
          脆箋
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 40,
            color: PALETTE.inkSecondary,
            marginTop: 22,
            textAlign: 'center',
            opacity: hero,
          }}
        >
          專為 Threads 打造的極簡收藏
        </div>

        <div
          style={{
            marginTop: 52,
            display: 'flex',
            gap: 20,
            opacity: pills,
            transform: `translateY(${interpolate(pills, [0, 1], [24, 0])}px)`,
          }}
        >
          {['3 秒歸檔', '秒速檢索', '純本機隱私'].map((label) => (
            <div
              key={label}
              style={{
                padding: '14px 30px',
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `2px solid ${PALETTE.paperBorder}`,
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 28,
                color: PALETTE.inkPrimary,
                boxShadow: '0 12px 26px rgba(31, 29, 26, 0.06)',
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* =========================================================
 * Act 2 (132 - 324f / 2.2 - 5.4s): Phone — QuickSaveBar + Kitten Cheer "+1 ✦"
 * ========================================================= */
const V4BAct2QuickSavePhone: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 165 } });
  const sheetPop = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 180 } });
  const tapped = frame >= 60; // 3.2s audio tick + pop!
  const tapSpring = spring({ frame: Math.max(0, frame - 60), fps, config: { damping: 10, stiffness: 260 } });

  // Paper Kitten double-hop cheer when archived!
  const cheerCycle = tapped ? Math.max(0, frame - 60) : 0;
  const kittenJump = tapped && cheerCycle < 42
    ? Math.abs(Math.sin((cheerCycle / 21) * Math.PI)) * 34
    : Math.sin(frame / 16) * 2.5;

  return (
    <IvoryStudioStage accentIntensity={0.95}>
      <AbsoluteFill
        style={{
          alignItems: 'center',
          paddingTop: 122,
        }}
      >
        {/* Top Editorial Caption */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: 38,
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 28,
              color: PALETTE.terracotta,
              letterSpacing: 3,
              marginBottom: 10,
            }}
          >
            01 · 分享即收
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 66,
              color: PALETTE.inkPrimary,
              letterSpacing: 2,
            }}
          >
            3 秒貼標籤自動歸檔
          </div>
        </div>

        {/* Real Phone Frame */}
        <div
          style={{
            transform: `scale(0.95) translateY(${interpolate(enter, [0, 1], [54, 0])}px)`,
            transformOrigin: 'top center',
            opacity: enter,
          }}
        >
          <PhoneFrame screenBg={PALETTE.paperBg}>
            <AppHeaderBar />

            {/* Search Bar with perched Paper Kitten in clean center-open space */}
            <div style={{ padding: '44px 24px 16px', position: 'relative' }}>
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: -26,
                  transform: 'translateX(-50%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  zIndex: 8,
                }}
              >
                {tapped && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -12 - kittenJump,
                      right: -52,
                      padding: '4px 14px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.terracotta,
                      color: '#FFFDF9',
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 18,
                      whiteSpace: 'nowrap',
                      transform: `translateY(${interpolate(tapSpring, [0, 1], [12, -8])}px) scale(${tapSpring})`,
                      opacity: tapSpring,
                      zIndex: 10,
                    }}
                  >
                    +1 ✦
                  </div>
                )}
                <Img
                  src={staticFile('companions/sprites/paper-kitten.png')}
                  style={{
                    width: 82,
                    height: 82,
                    objectFit: 'contain',
                    transform: `translateY(${-kittenJump}px)`,
                    filter: 'drop-shadow(0 6px 10px rgba(31,29,26,0.16))',
                  }}
                />
              </div>

              <div
                style={{
                  height: 62,
                  borderRadius: 20,
                  backgroundColor: '#FFFFFF',
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 22px',
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  color: PALETTE.inkMuted,
                }}
              >
                搜尋文章、作者或個人筆記⋯
              </div>
            </div>

            {/* Filter Chips */}
            <div style={{ display: 'flex', gap: 12, padding: '4px 24px 18px' }}>
              {['全部', '待整理', '精選', '#台北咖啡'].map((chip, idx) => (
                <div
                  key={chip}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 999,
                    backgroundColor: idx === 0 ? PALETTE.inkPrimary : '#FFFFFF',
                    color: idx === 0 ? '#FAF7F2' : PALETTE.inkSecondary,
                    border: idx === 0 ? 'none' : `1.5px solid ${PALETTE.paperBorder}`,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 20,
                  }}
                >
                  {chip}
                </div>
              ))}
            </div>

            {/* Background feed cards */}
            <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                style={{
                  borderRadius: 24,
                  backgroundColor: '#FFFFFF',
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  padding: 24,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkMuted, marginBottom: 8 }}>
                  @design_notes · 剛剛
                </div>
                <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 25, color: PALETTE.inkPrimary, lineHeight: 1.45 }}>
                  極簡介面最有力量的地方，是讓文字本身成為主角，而不是堆滿按鈕。
                </div>
              </div>
              <div
                style={{
                  borderRadius: 24,
                  backgroundColor: '#FFFFFF',
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  padding: 24,
                  opacity: 0.72,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkMuted, marginBottom: 8 }}>
                  @kyoto_walk · 昨天
                </div>
                <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 25, color: PALETTE.inkPrimary, lineHeight: 1.45 }}>
                  鴨川清晨六點半的咖啡小攤，現烤奶油吐司與溫熱手沖⋯
                </div>
              </div>
            </div>

            {/* QuickSaveBar Bottom Sheet */}
            <div
              style={{
                position: 'absolute',
                left: 16,
                right: 16,
                bottom: 100,
                borderRadius: 30,
                backgroundColor: '#FFFFFF',
                border: `2px solid ${PALETTE.terracotta}`,
                boxShadow: '0 22px 54px rgba(31, 29, 26, 0.22)',
                padding: '26px 26px 24px',
                transform: `translateY(${interpolate(sheetPop, [0, 1], [340, 0])}px)`,
                zIndex: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: PALETTE.terracotta }}>
                  {tapped ? '✓ 已歸檔至 #台北咖啡' : '✦ 已從 Threads 收入一篇新文章'}
                </span>
                <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 18, color: PALETTE.inkMuted }}>
                  @taipei_eats
                </span>
              </div>
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: 26,
                  color: PALETTE.inkPrimary,
                  lineHeight: 1.4,
                  marginBottom: 20,
                }}
              >
                這家赤峰街焦糖布丁真的封神，苦甜焦糖配淺焙手沖完全必收！
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {['#台北咖啡', '#美食清單', '#週末探店'].map((t, idx) => {
                  const active = idx === 0 && tapped;
                  return (
                    <div
                      key={t}
                      style={{
                        padding: '11px 22px',
                        borderRadius: 999,
                        backgroundColor: active ? PALETTE.terracotta : PALETTE.paperSurface,
                        color: active ? '#FFFDF9' : PALETTE.inkPrimary,
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: 22,
                        transform: active ? `scale(${interpolate(tapSpring, [0, 1], [0.92, 1.05])})` : 'none',
                      }}
                    >
                      {active ? `✓ ${t}` : t}
                    </div>
                  );
                })}
              </div>
            </div>

            <AppBottomTabs active="feed" />
          </PhoneFrame>
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* =========================================================
 * Act 3 (324 - 516f / 5.4 - 8.6s): Phone — Right-Swipe Star + Personal Note
 * ========================================================= */
const V4BAct3StarAndNote: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 170 } });
  // Right swipe gesture around 6.4s (local 60 -> 84f), ribbon unfurls at 78f!
  const swipeX =
    frame < 54
      ? 0
      : frame < 72
        ? interpolate(frame, [54, 72], [0, 118], { extrapolateRight: 'clamp' })
        : interpolate(frame, [72, 92], [118, 0], { extrapolateRight: 'clamp' });

  const starred = frame >= 76;
  const starPop = spring({ frame: Math.max(0, frame - 76), fps, config: { damping: 12, stiffness: 220 } });
  const notePop = spring({ frame: Math.max(0, frame - 92), fps, config: { damping: 14, stiffness: 180 } });

  // Coffee Shiba strolling calmly across search bar
  const shibaX = interpolate(frame, [0, 192], [18, 390], { extrapolateRight: 'clamp' });
  const shibaBob = Math.abs(Math.sin((frame / 14) * Math.PI)) * 9;

  return (
    <IvoryStudioStage accentIntensity={0.95}>
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 122 }}>
        <div
          style={{
            textAlign: 'center',
            marginBottom: 38,
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 28,
              color: PALETTE.terracotta,
              letterSpacing: 3,
              marginBottom: 10,
            }}
          >
            02 · 精選書籤
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 66,
              color: PALETTE.inkPrimary,
              letterSpacing: 2,
            }}
          >
            右滑別上紅籤，寫下筆記
          </div>
        </div>

        <div
          style={{
            transform: `scale(0.95)`,
            transformOrigin: 'top center',
            opacity: enter,
          }}
        >
          <PhoneFrame screenBg={PALETTE.paperBg}>
            <AppHeaderBar />

            {/* Search bar with strolling Coffee Shiba */}
            <div style={{ padding: '42px 24px 18px', position: 'relative' }}>
              <Img
                src={staticFile('companions/sprites/coffee-shiba.png')}
                style={{
                  position: 'absolute',
                  left: 34 + shibaX,
                  top: -22 - shibaBob,
                  width: 82,
                  height: 82,
                  objectFit: 'contain',
                  transform: 'scaleX(-1)',
                  filter: 'drop-shadow(0 6px 10px rgba(31,29,26,0.16))',
                  zIndex: 8,
                }}
              />
              <div
                style={{
                  height: 62,
                  borderRadius: 20,
                  backgroundColor: '#FFFFFF',
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 22px',
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  color: PALETTE.inkMuted,
                }}
              >
                搜尋文章、作者或個人筆記⋯
              </div>
            </div>

            {/* Cards Area */}
            <div style={{ padding: '6px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Swipeable Hero Card */}
              <div style={{ position: 'relative' }}>
                {/* Revealed terracotta swipe backdrop */}
                {swipeX > 4 && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 26,
                      backgroundColor: PALETTE.terracotta,
                      display: 'flex',
                      alignItems: 'center',
                      paddingLeft: 32,
                      color: '#FFFDF9',
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 26,
                    }}
                  >
                    ★ 精選
                  </div>
                )}

                <div
                  style={{
                    position: 'relative',
                    borderRadius: 26,
                    backgroundColor: '#FFFFFF',
                    border: starred ? `2px solid ${PALETTE.terracotta}` : `1.5px solid ${PALETTE.paperBorder}`,
                    padding: '26px 26px 24px',
                    boxShadow: '0 14px 30px rgba(31, 29, 26, 0.08)',
                    transform: `translateX(${swipeX}px)`,
                    overflow: 'hidden',
                  }}
                >
                  {/* Signature Terracotta Bookmark Ribbon */}
                  {starred && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 28,
                        width: 40,
                        height: interpolate(starPop, [0, 1], [0, 56]),
                        backgroundColor: PALETTE.terracotta,
                        borderBottomLeftRadius: 8,
                        borderBottomRightRadius: 8,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFDF9',
                        fontSize: 22,
                      }}
                    >
                      ★
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: PALETTE.inkSecondary }}>
                      @taipei_eats
                    </span>
                    <span
                      style={{
                        padding: '4px 14px',
                        borderRadius: 999,
                        backgroundColor: PALETTE.terracottaSoft,
                        color: PALETTE.terracotta,
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: 18,
                      }}
                    >
                      #台北咖啡
                    </span>
                  </div>

                  <div
                    style={{
                      fontFamily: FONT_SERIF,
                      fontWeight: 700,
                      fontSize: 28,
                      color: PALETTE.inkPrimary,
                      lineHeight: 1.48,
                      paddingRight: 44,
                    }}
                  >
                    這家赤峰街焦糖布丁真的封神，苦甜焦糖配淺焙手沖完全必收，週末兩點前到比較不用排！
                  </div>

                  {/* Personal Note Box unfolds smoothly */}
                  {frame >= 92 && (
                    <div
                      style={{
                        marginTop: 20,
                        padding: '16px 20px',
                        borderRadius: 18,
                        backgroundColor: '#FAF5EC',
                        borderLeft: `5px solid ${PALETTE.terracotta}`,
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: 22,
                        color: PALETTE.inkPrimary,
                        opacity: notePop,
                        transform: `translateY(${interpolate(notePop, [0, 1], [14, 0])}px)`,
                      }}
                    >
                      ✎ 筆記：週六下午帶朋友去吃焦糖布丁＋淺焙耶加！
                    </div>
                  )}
                </div>
              </div>

              {/* Second Card */}
              <div
                style={{
                  borderRadius: 26,
                  backgroundColor: '#FFFFFF',
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  padding: 26,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                  <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: PALETTE.inkSecondary }}>
                    @indie_maker
                  </span>
                  <span
                    style={{
                      padding: '4px 14px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.paperSurface,
                      color: PALETTE.inkSecondary,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 18,
                    }}
                  >
                    #AI工具
                  </span>
                </div>
                <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 26, color: PALETTE.inkPrimary, lineHeight: 1.48 }}>
                  把重複整理工作做成小工具，每天替自己省下 30 分鐘專注思考。
                </div>
              </div>
            </div>

            <AppBottomTabs active="feed" />
          </PhoneFrame>
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* =========================================================
 * Act 4 (516 - 756f / 8.6 - 12.6s): Phone — Search "布丁" -> Index Tab
 * ========================================================= */
const V4BAct4SearchAndIndex: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isIndex = frame >= 132; // switches at 10.8s audio flip!
  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 170 } });
  const indexEnter = spring({ frame: Math.max(0, frame - 132), fps, config: { damping: 14, stiffness: 190 } });

  // Search typing: "布" at 30f (9.1s), "丁" at 45f (9.35s), results at 57f (9.55s)
  const query = frame < 30 ? '' : frame < 45 ? '布' : '布丁';
  const resultPop = spring({ frame: Math.max(0, frame - 55), fps, config: { damping: 13, stiffness: 220 } });

  const tags = [
    { name: '#台北咖啡', count: 14, accent: true },
    { name: '#設計靈感', count: 21, accent: false },
    { name: '#AI工具', count: 9, accent: false },
    { name: '#日本旅宿', count: 12, accent: false },
    { name: '#週末探店', count: 16, accent: true },
    { name: '#閱讀書單', count: 8, accent: false },
  ];

  const authors = [
    { handle: '@taipei_eats', count: '9 篇收藏' },
    { handle: '@design_notes', count: '7 篇收藏' },
    { handle: '@kyoto_walk', count: '5 篇收藏' },
  ];

  return (
    <IvoryStudioStage accentIntensity={1.0}>
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 122 }}>
        <div style={{ textAlign: 'center', marginBottom: 38, opacity: enter }}>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 28,
              color: PALETTE.terracotta,
              letterSpacing: 3,
              marginBottom: 10,
            }}
          >
            {isIndex ? '04 · 靈感索引' : '03 · 秒速檢索'}
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 66,
              color: PALETTE.inkPrimary,
              letterSpacing: 2,
            }}
          >
            {isIndex ? '標籤與常讀作者一目了然' : '全文、作者、筆記一秒找回'}
          </div>
        </div>

        <div style={{ transform: 'scale(0.95)', transformOrigin: 'top center', opacity: enter }}>
          <PhoneFrame screenBg={PALETTE.paperBg}>
            {!isIndex ? (
              <>
                <AppHeaderBar />
                <div style={{ padding: '40px 24px 18px', position: 'relative' }}>
                  <Img
                    src={staticFile('companions/sprites/paper-kitten.png')}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: -20,
                      transform: 'translateX(-50%)',
                      width: 80,
                      height: 80,
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 6px 10px rgba(31,29,26,0.16))',
                    }}
                  />
                  <div
                    style={{
                      height: 66,
                      borderRadius: 22,
                      backgroundColor: '#FFFFFF',
                      border: `2.5px solid ${PALETTE.terracotta}`,
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0 22px',
                      gap: 14,
                    }}
                  >
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                      <circle cx="11" cy="11" r="7" stroke={PALETTE.terracotta} strokeWidth="2.5" />
                      <path d="M20 20L16.2 16.2" stroke={PALETTE.terracotta} strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                    <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 26, color: PALETTE.inkPrimary }}>
                      {query || <span style={{ color: PALETTE.inkMuted }}>輸入關鍵字...</span>}
                    </span>
                  </div>
                </div>

                {frame >= 55 && (
                  <div
                    style={{
                      padding: '6px 24px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 18,
                      opacity: resultPop,
                      transform: `translateY(${interpolate(resultPop, [0, 1], [22, 0])}px)`,
                    }}
                  >
                    <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20, color: PALETTE.inkMuted }}>
                      找到 2 筆相符收藏
                    </div>
                    <div
                      style={{
                        borderRadius: 24,
                        backgroundColor: '#FFFFFF',
                        border: `1.5px solid ${PALETTE.paperBorder}`,
                        padding: 24,
                        boxShadow: '0 10px 24px rgba(31,29,26,0.06)',
                      }}
                    >
                      <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkSecondary, marginBottom: 8 }}>
                        @taipei_eats · #台北咖啡
                      </div>
                      <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 26, color: PALETTE.inkPrimary, lineHeight: 1.48 }}>
                        這家赤峰街焦糖
                        <span style={{ backgroundColor: PALETTE.amberSoft, color: PALETTE.terracotta, padding: '1px 6px', borderRadius: 6 }}>
                          布丁
                        </span>
                        真的封神，苦甜焦糖配淺焙手沖必收！
                      </div>
                    </div>
                    <div
                      style={{
                        borderRadius: 24,
                        backgroundColor: '#FFFFFF',
                        border: `1.5px solid ${PALETTE.paperBorder}`,
                        padding: 24,
                      }}
                    >
                      <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkSecondary, marginBottom: 8 }}>
                        @tainan_sweet · #週末探店
                      </div>
                      <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 26, color: PALETTE.inkPrimary, lineHeight: 1.48 }}>
                        台南巷弄老宅手工昭和
                        <span style={{ backgroundColor: PALETTE.amberSoft, color: PALETTE.terracotta, padding: '1px 6px', borderRadius: 6 }}>
                          布丁
                        </span>
                        ，冰涼微苦超迷人。
                      </div>
                    </div>
                  </div>
                )}

                <AppBottomTabs active="feed" />
              </>
            ) : (
              <>
                <div style={{ padding: '24px 28px 14px', opacity: indexEnter }}>
                  <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 40, color: PALETTE.inkPrimary, letterSpacing: 2 }}>
                    索引
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20, color: PALETTE.inkMuted, marginTop: 6 }}>
                    自動彙整你的標籤與常讀創作者
                  </div>
                </div>

                {/* Tags Grid */}
                <div style={{ padding: '14px 26px', opacity: indexEnter }}>
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: PALETTE.inkSecondary, marginBottom: 14 }}>
                    標籤分類
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    {tags.map((t, i) => {
                      const tagS = spring({
                        frame: Math.max(0, frame - 136 - i * 4),
                        fps,
                        config: { damping: 14, stiffness: 220 },
                      });
                      return (
                        <div
                          key={t.name}
                          style={{
                            padding: '13px 22px',
                            borderRadius: 20,
                            backgroundColor: t.accent ? PALETTE.terracottaSoft : '#FFFFFF',
                            border: `1.5px solid ${t.accent ? PALETTE.terracotta : PALETTE.paperBorder}`,
                            fontFamily: FONT_SANS,
                            fontWeight: 700,
                            fontSize: 22,
                            color: t.accent ? PALETTE.terracotta : PALETTE.inkPrimary,
                            transform: `scale(${tagS})`,
                            opacity: tagS,
                          }}
                        >
                          {t.name} <span style={{ opacity: 0.7 }}>{t.count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Authors List */}
                <div style={{ padding: '18px 26px', opacity: indexEnter }}>
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: PALETTE.inkSecondary, marginBottom: 14 }}>
                    常收藏創作者
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {authors.map((a) => (
                      <div
                        key={a.handle}
                        style={{
                          padding: '18px 22px',
                          borderRadius: 22,
                          backgroundColor: '#FFFFFF',
                          border: `1.5px solid ${PALETTE.paperBorder}`,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 23, color: PALETTE.inkPrimary }}>
                          {a.handle}
                        </span>
                        <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20, color: PALETTE.terracotta }}>
                          {a.count} →
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <AppBottomTabs active="index" />
              </>
            )}
          </PhoneFrame>
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

export const CuijianV4BProductFlow: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF7F2' }}>
      <Audio src={staticFile('v4b-audio.wav')} volume={0.96} />

      <Sequence from={0} durationInFrames={132}>
        <V4BAct1Opener />
      </Sequence>
      <Sequence from={132} durationInFrames={192}>
        <V4BAct2QuickSavePhone />
      </Sequence>
      <Sequence from={324} durationInFrames={192}>
        <V4BAct3StarAndNote />
      </Sequence>
      <Sequence from={516} durationInFrames={240}>
        <V4BAct4SearchAndIndex />
      </Sequence>
      <Sequence from={756} durationInFrames={144}>
        <V4IvoryFinale subtitle="免登入・零廣告・純本機 Threads 書籤" />
      </Sequence>
    </AbsoluteFill>
  );
};
