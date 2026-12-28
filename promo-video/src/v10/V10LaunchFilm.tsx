import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';

export type V10Mode = 'store16x9' | 'threads9x16';

// Distinct pacing per target platform:
// - Google Play Store 16:9: 16.0s (960 frames @ 60fps) — formal, steady, clear readability
// - Threads Social 9:16:    14.0s (840 frames @ 60fps) — faster, snappier social-feed pacing
export const V10_STORE_16X9_FRAMES = 960;
export const V10_THREADS_9X16_FRAMES = 840;

interface TimingPlan {
  total: number;
  act1: [number, number]; // Visual Threads Saved scroll pain point
  act2: [number, number]; // Hero #1: Android Share Sheet -> Quick-Save tag auto-archive
  act3: [number, number]; // Hero #2: Instant keyword search across posts & notes
  act4: [number, number]; // Light touch: Categorized Index + Personal Notes + Origami Companions
  act5: [number, number]; // Formal Google Play finale
  bgmFile: string;
  bgmStartFrom: number;
  bgmPeakVol: number;
}

const TIMING: Record<V10Mode, TimingPlan> = {
  store16x9: {
    total: V10_STORE_16X9_FRAMES,
    act1: [0, 150],      // 0.0s - 2.5s (2.5s)
    act2: [150, 462],    // 2.5s - 7.7s (5.2s)
    act3: [462, 690],    // 7.7s - 11.5s (3.8s)
    act4: [690, 816],    // 11.5s - 13.6s (2.1s)
    act5: [816, 960],    // 13.6s - 16.0s (2.4s)
    bgmFile: 'v10-store-bgm.mp3',
    bgmStartFrom: 852,   // 0:14.2 — crisp upbeat commercial groove drops right on Beat 1
    bgmPeakVol: 0.62,
  },
  threads9x16: {
    total: V10_THREADS_9X16_FRAMES,
    act1: [0, 120],      // 0.0s - 2.0s (2.0s)
    act2: [120, 390],    // 2.0s - 6.5s (4.5s)
    act3: [390, 600],    // 6.5s - 10.0s (3.5s)
    act4: [600, 708],    // 10.0s - 11.8s (1.8s)
    act5: [708, 840],    // 11.8s - 14.0s (2.2s)
    bgmFile: 'v10-threads-bgm.mp3',
    bgmStartFrom: 0,     // 0:00 — warm Rhodes + chillhop groove from bar 1
    bgmPeakVol: 0.72,
  },
};

// Unified Warm Washi Brand Palette (100% consistent with 《脆箋》 app & Play Store screenshots)
const P = {
  stageBg: 'linear-gradient(148deg, #FDFBF7 0%, #F4ECE0 56%, #E9DEC9 100%)',
  glowA:
    'radial-gradient(circle, rgba(255,253,249,0.96) 0%, rgba(196,93,62,0.08) 46%, rgba(250,247,242,0) 74%)',
  glowB:
    'radial-gradient(circle, rgba(196,93,62,0.12) 0%, rgba(244,236,224,0) 68%)',
  titleInk: '#1F1D1A',
  subInk: '#645D54',
  accent: '#C45D3E',
  accentSoft: '#F8E9E3',
  accentText: '#FFFDF9',
  phoneFrameOuter: 'linear-gradient(160deg, #3D3935 0%, #1C1A18 48%, #2E2A27 100%)',
  phoneEdgeLine: 'rgba(255,255,255,0.22)',
  phoneShadow:
    '0 38px 84px rgba(34, 24, 15, 0.24), 0 10px 24px rgba(34, 24, 15, 0.13)',
  appBg: '#FAF7F2',
  appCard: '#FFFFFF',
  appSurface: '#F2ECE1',
  appBorder: '#E5DCCD',
  appBorderStrong: '#D6C9B6',
  appInk: '#1F1D1A',
  appSub: '#665F56',
  appMuted: '#7A7166',
  sage: '#4F6F52',
  sageSoft: '#E7EFE8',
  matchBg: '#F8DED5',
  matchInk: '#9A381D',
};

/** Brand Wordmark: ONLY 「箋」 carries the delicate ㄐㄧㄢ phonetic (NEVER on 「脆」!) */
const BrandWordmarkOnlyJian: React.FC<{ fontSize: number }> = ({ fontSize }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'flex-end',
      gap: Math.round(fontSize * 0.13),
    }}
  >
    <span
      style={{
        fontFamily: FONT_SERIF,
        fontWeight: 700,
        fontSize,
        lineHeight: 1,
        color: P.titleInk,
      }}
    >
      脆
    </span>
    <span
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <span
        style={{
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize: Math.round(fontSize * 0.23),
          color: P.accent,
          letterSpacing: 1.5,
          marginBottom: Math.round(fontSize * 0.08),
          lineHeight: 1,
        }}
      >
        ㄐㄧㄢ
      </span>
      <span
        style={{
          fontFamily: FONT_SERIF,
          fontWeight: 700,
          fontSize,
          lineHeight: 1,
          color: P.titleInk,
        }}
      >
        箋
      </span>
    </span>
  </div>
);

/** Official-style Google Play Download Badge */
const GooglePlayBadge: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 16 * scale,
      padding: `${13 * scale}px ${28 * scale}px`,
      borderRadius: 18 * scale,
      backgroundColor: '#121110',
      border: '1.5px solid rgba(255,255,255,0.2)',
      boxShadow: '0 18px 40px rgba(24,18,12,0.22)',
    }}
  >
    <svg width={34 * scale} height={36 * scale} viewBox="0 0 36 38" fill="none">
      <path
        d="M2.2 1.8C1.7 2.4 1.4 3.3 1.4 4.5V33.5C1.4 34.7 1.7 35.6 2.2 36.2L2.4 36.4L19.4 19.4V18.6L2.4 1.6L2.2 1.8Z"
        fill="#00D2FF"
      />
      <path
        d="M25.1 25.1L19.4 19.4V18.6L25.1 12.9L25.3 13L32 16.8C33.9 17.9 33.9 19.7 32 20.8L25.3 24.9L25.1 25.1Z"
        fill="#FFCC00"
      />
      <path
        d="M25.3 24.9L19.4 19L2.2 36.2C2.9 36.9 4.1 37 5.5 36.2L25.3 24.9Z"
        fill="#FF3A44"
      />
      <path
        d="M25.3 13.1L5.5 1.8C4.1 1 2.9 1.1 2.2 1.8L19.4 19L25.3 13.1Z"
        fill="#00F076"
      />
    </svg>
    <div style={{ textAlign: 'left' }}>
      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: 13 * scale,
          fontWeight: 600,
          color: 'rgba(255,255,255,0.78)',
          letterSpacing: 0.8,
          lineHeight: 1.1,
        }}
      >
        立即免費下載
      </div>
      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: 24 * scale,
          fontWeight: 700,
          color: '#FFFFFF',
          letterSpacing: 0.4,
          lineHeight: 1.2,
        }}
      >
        Google Play
      </div>
    </div>
  </div>
);

/**
 * 100% Authentic Android Flagship Chassis (Galaxy S Ultra / Pixel):
 * - Slim rectangular titanium bezel (ZERO Apple Dynamic Island / rounded iOS corners)
 * - Single tiny centered circular Infinity-O punch-hole camera
 * - Physical right-edge Android Volume Rocker + Power Key
 * - Authentic Android Status Bar (12:30 | 5G | signal | battery) & gesture bar
 */
const AndroidFlagshipPhone: React.FC<{
  width: number;
  height: number;
  screenBg?: string;
  children: React.ReactNode;
}> = ({ width, height, screenBg, children }) => {
  const bezel = Math.round(width * 0.019);
  const outerR = Math.round(width * 0.062);
  const innerR = Math.round(width * 0.047);
  const resolvedScreenBg = screenBg ?? P.appBg;
  const punchSize = Math.max(11, Math.round(width * 0.024));
  const statusColor = '#1F1D1A';

  return (
    <div
      style={{
        width,
        height,
        borderRadius: outerR,
        background: P.phoneFrameOuter,
        padding: bezel,
        boxShadow: P.phoneShadow,
        boxSizing: 'border-box',
        position: 'relative',
        border: `1px solid ${P.phoneEdgeLine}`,
      }}
    >
      {/* Android Physical Volume Rocker & Power Key */}
      <div
        style={{
          position: 'absolute',
          right: -3.5,
          top: Math.round(height * 0.19),
          width: 3.5,
          height: Math.round(height * 0.11),
          borderTopRightRadius: 3,
          borderBottomRightRadius: 3,
          backgroundColor: '#3D3834',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -3.5,
          top: Math.round(height * 0.33),
          width: 3.5,
          height: Math.round(height * 0.055),
          borderTopRightRadius: 3,
          borderBottomRightRadius: 3,
          backgroundColor: '#3D3834',
        }}
      />

      {/* Inner AMOLED Screen */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: innerR,
          backgroundColor: resolvedScreenBg,
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Authentic Android Status Bar + Tiny Circular Punch-Hole */}
        <div
          style={{
            height: Math.round(height * 0.044),
            padding: `0 ${Math.round(width * 0.05)}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            zIndex: 45,
            flexShrink: 0,
            backgroundColor: resolvedScreenBg,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: Math.max(12, Math.round(width * 0.028)),
              color: statusColor,
              letterSpacing: 0.3,
            }}
          >
            12:30
          </span>

          {/* Tiny Circular Infinity-O Front Camera */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: punchSize,
              height: punchSize,
              borderRadius: 999,
              backgroundColor: '#0A0A0A',
              boxShadow: 'inset 0 0 0 1.5px #22252A',
            }}
          >
            <div
              style={{
                width: Math.max(3, Math.round(punchSize * 0.25)),
                height: Math.max(3, Math.round(punchSize * 0.25)),
                borderRadius: 99,
                backgroundColor: 'rgba(110, 165, 255, 0.38)',
                marginTop: Math.round(punchSize * 0.22),
                marginLeft: Math.round(punchSize * 0.24),
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: Math.round(width * 0.015),
            }}
          >
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: Math.max(10, Math.round(width * 0.022)),
                color: statusColor,
              }}
            >
              5G
            </span>
            <svg
              width={Math.round(width * 0.028)}
              height={Math.round(width * 0.026)}
              viewBox="0 0 14 13"
              fill="none"
            >
              <path d="M1 12H13V1L1 12Z" fill={statusColor} />
            </svg>
            <div
              style={{
                width: Math.round(width * 0.046),
                height: Math.round(width * 0.024),
                borderRadius: 3,
                border: `1.5px solid ${statusColor}`,
                padding: 1.5,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: '86%',
                  height: '100%',
                  borderRadius: 1,
                  backgroundColor: statusColor,
                }}
              />
            </div>
          </div>
        </div>

        {/* App Viewport */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {children}
        </div>

        {/* Slim Android Bottom Gesture Bar */}
        <div
          style={{
            height: Math.round(height * 0.022),
            backgroundColor: resolvedScreenBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: Math.round(width * 0.24),
              height: 4,
              borderRadius: 99,
              backgroundColor: 'rgba(31,29,26,0.22)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

/** Tactile Touch Indicator Ring */
const TouchRipple: React.FC<{
  x: number;
  y: number;
  visible: boolean;
  tapProgress: number;
}> = ({ x, y, visible, tapProgress }) => {
  if (!visible) return null;
  const pressing = tapProgress > 0 && tapProgress < 0.42;
  const ringScale = 1 + tapProgress * 1.45;
  const ringAlpha = tapProgress > 0 ? Math.max(0, 1 - tapProgress) * 0.9 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${pressing ? 0.84 : 1})`,
        zIndex: 60,
        pointerEvents: 'none',
      }}
    >
      {tapProgress > 0 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 52,
            height: 52,
            borderRadius: 99,
            border: `3px solid ${P.accent}`,
            transform: `translate(-50%, -50%) scale(${ringScale})`,
            opacity: ringAlpha,
          }}
        />
      )}
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 99,
          backgroundColor: 'rgba(255,255,255,0.34)',
          border: `2.5px solid ${P.accent}`,
          boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 11,
            height: 11,
            borderRadius: 99,
            backgroundColor: P.accent,
          }}
        />
      </div>
    </div>
  );
};

/** Reusable 《脆箋》 Centered Stamp Top Header inside Android screen */
const CuijianTopBar: React.FC<{ isWide: boolean }> = ({ isWide }) => (
  <div
    style={{
      height: isWide ? 44 : 54,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'relative',
      marginBottom: 8,
    }}
  >
    <div
      style={{
        width: isWide ? 30 : 38,
        height: isWide ? 30 : 38,
        borderRadius: 99,
        border: `2px solid ${P.accent}`,
        backgroundColor: P.appCard,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <Img
        src={staticFile('companions/sprites/paper-duck.png')}
        style={{ width: '78%', height: '78%', objectFit: 'contain' }}
      />
    </div>
    <Img
      src={staticFile('icon.png')}
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        width: isWide ? 34 : 42,
        height: isWide ? 34 : 42,
        borderRadius: 10,
        border: `1px solid ${P.appBorder}`,
      }}
    />
    <div
      style={{
        backgroundColor: P.accent,
        color: P.accentText,
        borderRadius: 999,
        padding: isWide ? '5px 11px' : '6px 14px',
        fontFamily: FONT_SANS,
        fontWeight: 700,
        fontSize: isWide ? 11.5 : 14.5,
      }}
    >
      + 收連結
    </div>
  </div>
);

/** Reusable 《脆箋》 Bottom Navigation Bar */
const CuijianBottomNav: React.FC<{
  active: 'desk' | 'index' | 'settings';
  isWide: boolean;
}> = ({ active, isWide }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: isWide ? 48 : 60,
      backgroundColor: P.appCard,
      borderTop: `1px solid ${P.appBorder}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around',
      padding: '0 10px',
    }}
  >
    {[
      { id: 'desk' as const, label: '書桌', icon: '🔖' },
      { id: 'index' as const, label: '索引', icon: '🏷️' },
      { id: 'settings' as const, label: '設定', icon: '⚙️' },
    ].map((tab) => {
      const isActive = tab.id === active;
      return (
        <div
          key={tab.id}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            padding: isWide ? '4px 16px' : '5px 22px',
            borderRadius: 14,
            backgroundColor: isActive ? P.accentSoft : 'transparent',
          }}
        >
          <span style={{ fontSize: isWide ? 13 : 16, lineHeight: 1 }}>
            {tab.icon}
          </span>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: isActive ? 700 : 500,
              fontSize: isWide ? 10.5 : 13,
              color: isActive ? P.accent : P.appMuted,
            }}
          >
            {tab.label}
          </span>
        </div>
      );
    })}
  </div>
);

/** Subtle Eyebrow Step Pill */
const StepEyebrow: React.FC<{ label: string; isWide: boolean }> = ({
  label,
  isWide,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      padding: isWide ? '7px 16px' : '7px 18px',
      borderRadius: 999,
      backgroundColor: P.accentSoft,
      border: '1px solid rgba(196,93,62,0.22)',
      fontFamily: FONT_SANS,
      fontWeight: 700,
      fontSize: isWide ? 16 : 18,
      color: P.accent,
      letterSpacing: 1.2,
      marginBottom: isWide ? 18 : 14,
    }}
  >
    {label}
  </div>
);

/**
 * ACT 1: VISUAL PAIN POINT
 * Shows an authentic Android phone frantically scrolling down a crowded, unlabeled
 * Threads Saved list and failing to find the coffee post — immediately relatable!
 */
const Act1VisualPainPoint: React.FC<{
  mode: V10Mode;
  duration: number;
}> = ({ mode, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isWide = mode === 'store16x9';

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 200 } });
  const exit = interpolate(frame, [duration - 16, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const phoneW = isWide ? 454 : 566;
  const phoneH = isWide ? 884 : 1076;

  // Frantic 3-swipe scroll down a tangled list + frustrated bounce at the end
  const p = frame / duration;
  const scrollY = interpolate(
    p,
    [0.08, 0.34, 0.42, 0.66, 0.74, 0.88, 0.96],
    [0, -290, -265, -620, -590, -760, -730],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  // Subtle toast popping up after frantic scrolling
  const toastIn = spring({
    frame: Math.max(0, frame - Math.round(duration * 0.54)),
    fps,
    config: { damping: 16, stiffness: 220 },
  });

  // Animated thumb swipe cue along right side of feed
  const swipeCycle = (frame % 36) / 36;
  const showSwipeThumb = p > 0.08 && p < 0.84;
  const thumbY = interpolate(swipeCycle, [0, 0.75, 1], [phoneH * 0.66, phoneH * 0.36, phoneH * 0.36]);
  const thumbAlpha = interpolate(swipeCycle, [0, 0.12, 0.68, 0.85, 1], [0, 0.85, 0.85, 0, 0]);

  const messySavedPosts = [
    { handle: 'daily.cooking.tw', time: '3天前', text: '十分鐘完成洋蔥滑蛋蓋飯，醬汁比例記下來下次照煮！' },
    { handle: 'lin.design.notes', time: '5天前', text: '這五款免費繁體中文字型拿來做簡報真的超乾淨…' },
    { handle: 'kyoto.walk.log', time: '1週前', text: '鴨川旁早上七點才看得到的靜謐晨光，行程一定要排進去' },
    { handle: 'film.camera.club', time: '2週前', text: '底片機入門挑哪一台比較不踩雷？這篇整理得很清楚' },
    { handle: 'book.note.studio', time: '3週前', text: '最近讀完很有共鳴的一段話：把注意力留給真正想記住的事' },
    { handle: 'indie.dev.tw', time: '1個月前', text: '整理了幾個超實用的免費圖示網站跟配色靈感工具' },
    { handle: 'weekend.camp.tw', time: '1個月前', text: '新手露營裝備清單：這三樣真的不用一開始就買最貴的' },
    { handle: 'cat.diary.0912', time: '2個月前', text: '我家貓咪每次打開電腦就會精準坐在鍵盤正中間…' },
    { handle: 'music.vinyl.club', time: '2個月前', text: '下雨天最適合放的五張爵士吉他專輯，週末聽一整天' },
    { handle: 'tpe.ramen.map', time: '3個月前', text: '雙北深夜拉麵地圖更新！這間柚子鹽味湯頭超清甜' },
  ];

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: isWide ? 'space-between' : 'flex-start',
        padding: isWide ? '0 156px' : '110px 44px 0',
        boxSizing: 'border-box',
        opacity: enter * exit,
      }}
    >
      {/* Copy Block */}
      <div
        style={{
          textAlign: isWide ? 'left' : 'center',
          marginBottom: isWide ? 0 : 34,
          maxWidth: isWide ? 760 : 880,
          zIndex: 10,
          transform: `translateY(${(1 - enter) * 20}px)`,
        }}
      >
        <StepEyebrow
          label={isWide ? '你是不是也常常這樣？' : '滑脆人的日常困擾'}
          isWide={isWide}
        />
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: isWide ? 58 : 60,
            lineHeight: 1.24,
            color: P.titleInk,
          }}
        >
          {isWide ? (
            <>
              Threads 珍藏越存越多，
              <br />
              <span style={{ color: P.accent }}>要找卻一直滑不到？</span>
            </>
          ) : (
            <>
              珍藏滑半天，
              <br />
              <span style={{ color: P.accent }}>還是找不到？</span>
            </>
          )}
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: FONT_SANS,
            fontSize: isWide ? 24 : 25,
            lineHeight: 1.5,
            color: P.subInk,
          }}
        >
          {isWide
            ? '上百篇珍藏沒有分類也搜不到，想重看時只能一路往下翻'
            : '存了一堆好文沒有分類，想重看只能往下猛滑'}
        </div>
      </div>

      {/* Android Phone Showing Messy Threads Saved List */}
      <div style={{ transform: `translateY(${(1 - enter) * 24}px)` }}>
        <AndroidFlagshipPhone width={phoneW} height={phoneH} screenBg="#FFFFFF">
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Threads "已儲存" Top Header */}
            <div
              style={{
                padding: isWide ? '10px 18px 11px' : '12px 22px 13px',
                borderBottom: '1px solid #ECECEC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#FFFFFF',
                zIndex: 20,
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: isWide ? 18 : 22, color: '#1F1F1F' }}>
                ←
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: isWide ? 16 : 20,
                  color: '#121212',
                }}
              >
                Threads 已儲存
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 11.5 : 14,
                  color: '#999',
                }}
              >
                無分類
              </span>
            </div>

            {/* Frantically Scrolling Crowded Feed */}
            <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
              <div
                style={{
                  transform: `translateY(${scrollY}px)`,
                  padding: isWide ? '8px 16px' : '10px 20px',
                }}
              >
                {messySavedPosts.map((item, idx) => (
                  <div
                    key={item.handle}
                    style={{
                      display: 'flex',
                      gap: 11,
                      padding: isWide ? '11px 0' : '14px 0',
                      borderBottom: '1px solid #F0F0F0',
                    }}
                  >
                    <div
                      style={{
                        width: isWide ? 34 : 42,
                        height: isWide ? 34 : 42,
                        borderRadius: 99,
                        backgroundColor: idx % 2 === 0 ? '#EFECE6' : '#E7E4DF',
                        color: '#6B655D',
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: isWide ? 13 : 16,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {item.handle[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontFamily: FONT_SANS,
                          fontWeight: 700,
                          fontSize: isWide ? 13 : 16,
                          color: '#222',
                        }}
                      >
                        {item.handle}{' '}
                        <span style={{ color: '#999', fontWeight: 400, fontSize: isWide ? 11 : 13.5 }}>
                          · {item.time}
                        </span>
                      </div>
                      <div
                        style={{
                          fontFamily: FONT_SANS,
                          fontSize: isWide ? 12.5 : 15.5,
                          lineHeight: 1.45,
                          color: '#4A4A4A',
                          marginTop: 4,
                        }}
                      >
                        {item.text}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Animated Swipe Finger Cue */}
              {showSwipeThumb && (
                <div
                  style={{
                    position: 'absolute',
                    right: isWide ? 42 : 56,
                    top: thumbY - 90,
                    opacity: thumbAlpha,
                    width: 34,
                    height: 34,
                    borderRadius: 99,
                    backgroundColor: 'rgba(196,93,62,0.18)',
                    border: `2px solid ${P.accent}`,
                    pointerEvents: 'none',
                  }}
                />
              )}

              {/* Frustrated Search-Fail Pill */}
              <div
                style={{
                  position: 'absolute',
                  left: 16,
                  right: 16,
                  bottom: 22,
                  padding: isWide ? '12px 16px' : '15px 20px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(31, 29, 26, 0.92)',
                  color: '#FAF7F2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  boxShadow: '0 14px 32px rgba(0,0,0,0.22)',
                  opacity: toastIn,
                  transform: `translateY(${(1 - toastIn) * 24}px)`,
                }}
              >
                <span style={{ fontSize: isWide ? 15 : 19 }}>😵‍💫</span>
                <span
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 600,
                    fontSize: isWide ? 13 : 16.5,
                    letterSpacing: 0.3,
                  }}
                >
                  上週存的那間手沖咖啡，到底在哪一篇…
                </span>
              </div>
            </div>
          </div>
        </AndroidFlagshipPhone>
      </div>
    </AbsoluteFill>
  );
};

/**
 * ACT 2: HERO #1 — SMOOTHLY SAVING FROM THREADS INTO 《脆箋》
 * 1) Threads post -> tap Share
 * 2) Authentic Android 14 / One UI Share Sheet glides up -> tap 《脆箋》
 * 3) 《脆箋》 opens with freshly saved post + Quick-Save tag bar
 * 4) Tap #台北咖啡 -> Sage green ✓ 已加標籤並自動歸檔 (ZERO mention of "5 秒"!)
 */
const Act2SmoothShareSave: React.FC<{
  mode: V10Mode;
  duration: number;
}> = ({ mode, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isWide = mode === 'store16x9';

  // Normalized keyframe milestones so 16:9 (5.2s) is steady/formal and 9:16 (4.5s) is crisp/snappy
  const fTapShare = Math.round(duration * 0.14);
  const fSheetUp = Math.round(duration * 0.22);
  const fTapApp = Math.round(duration * 0.45);
  const fAppOpen = Math.round(duration * 0.51);
  const fBarUp = Math.round(duration * 0.56);
  const fTapTag = Math.round(duration * 0.74);

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 210 } });
  const exit = interpolate(frame, [duration - 16, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const sheetIn = spring({
    frame: Math.max(0, frame - fSheetUp),
    fps,
    config: { damping: 18, stiffness: 220 },
  });
  const appSwitch = spring({
    frame: Math.max(0, frame - fAppOpen),
    fps,
    config: { damping: 18, stiffness: 210 },
  });
  const quickBarIn = spring({
    frame: Math.max(0, frame - fBarUp),
    fps,
    config: { damping: 17, stiffness: 220 },
  });
  const tagged = frame >= fTapTag;

  const phoneW = isWide ? 454 : 566;
  const phoneH = isWide ? 884 : 1076;

  // Gentle camera polish (kept subtle on 9:16 so bezel NEVER touches top headline!)
  const camScale = isWide
    ? interpolate(
        frame,
        [0, fSheetUp, fAppOpen, fTapTag, duration],
        [1.0, 1.05, 1.02, 1.06, 1.02],
        { easing: Easing.inOut(Easing.cubic) }
      )
    : interpolate(
        frame,
        [0, fSheetUp, fAppOpen, fTapTag, duration],
        [0.99, 1.02, 1.0, 1.025, 1.0],
        { easing: Easing.inOut(Easing.cubic) }
      );

  // Tactile finger cursor path
  let cx = phoneW * 0.5;
  let cy = phoneH * 0.45;
  let tap = 0;

  if (frame < fSheetUp) {
    const t = interpolate(frame, [6, fTapShare], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    cx = interpolate(t, [0, 1], [phoneW * 0.68, isWide ? phoneW * 0.575 : phoneW * 0.545]);
    cy = interpolate(t, [0, 1], [phoneH * 0.52, isWide ? phoneH * 0.365 : phoneH * 0.36]);
    if (frame >= fTapShare) {
      tap = interpolate(frame, [fTapShare, fTapShare + 18], [0, 1], {
        extrapolateRight: 'clamp',
      });
    }
  } else if (frame < fAppOpen + 6) {
    const t = interpolate(frame, [fSheetUp + 14, fTapApp], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    cx = interpolate(t, [0, 1], [isWide ? phoneW * 0.575 : phoneW * 0.545, phoneW * 0.135]);
    cy = interpolate(t, [0, 1], [isWide ? phoneH * 0.365 : phoneH * 0.36, phoneH * 0.815]);
    if (frame >= fTapApp) {
      tap = interpolate(frame, [fTapApp, fTapApp + 18], [0, 1], {
        extrapolateRight: 'clamp',
      });
    }
  } else {
    const t = interpolate(frame, [fBarUp + 12, fTapTag], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    cx = interpolate(t, [0, 1], [phoneW * 0.48, phoneW * 0.165]);
    cy = interpolate(t, [0, 1], [phoneH * 0.66, phoneH * 0.805]);
    if (frame >= fTapTag) {
      tap = interpolate(frame, [fTapTag, fTapTag + 22], [0, 1], {
        extrapolateRight: 'clamp',
      });
    }
  }

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: isWide ? 'space-between' : 'flex-start',
        padding: isWide ? '0 156px' : '110px 44px 0',
        boxSizing: 'border-box',
        opacity: enter * exit,
      }}
    >
      {/* Copy Block — Dynamic second line updates cleanly when post is tagged */}
      <div
        style={{
          textAlign: isWide ? 'left' : 'center',
          marginBottom: isWide ? 0 : 34,
          maxWidth: isWide ? 670 : 880,
          zIndex: 10,
          transform: `translateY(${(1 - enter) * 20}px)`,
        }}
      >
        <StepEyebrow label="STEP 01 · 輕鬆收文" isWide={isWide} />
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: isWide ? 66 : 60,
            lineHeight: 1.24,
            color: P.titleInk,
          }}
        >
          按分享，
          <br />
          <span style={{ color: P.accent }}>直接存進脆箋。</span>
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: FONT_SANS,
            fontSize: isWide ? 24 : 25,
            lineHeight: 1.5,
            color: P.subInk,
          }}
        >
          {isWide
            ? '從 Android 分享選單直接收入・點一下標籤就能自動歸檔'
            : '點一下標籤，自動歸檔整理好'}
        </div>
      </div>

      {/* Android Flagship Demo */}
      <div style={{ transform: `scale(${camScale})` }}>
        <AndroidFlagshipPhone
          width={phoneW}
          height={phoneH}
          screenBg={frame < fAppOpen ? '#FFFFFF' : P.appBg}
        >
          {/* Layer A: Threads Post + Authentic Android 14 / One UI Share Sheet */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#FFFFFF',
              padding: '10px 18px 16px',
              opacity: 1 - appSwitch,
              transform: `scale(${1 - appSwitch * 0.04})`,
            }}
          >
            <div
              style={{
                textAlign: 'center',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: isWide ? 18 : 22,
                color: '#121212',
                paddingBottom: 10,
                borderBottom: '1px solid #EFEFEF',
                marginBottom: 14,
              }}
            >
              Threads
            </div>

            {/* Post 1 */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div
                style={{
                  width: isWide ? 38 : 46,
                  height: isWide ? 38 : 46,
                  borderRadius: 99,
                  backgroundColor: P.appSurface,
                  color: P.accent,
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: isWide ? 16 : 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                台
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: isWide ? 15 : 18.5,
                    color: '#141414',
                  }}
                >
                  taipei.coffee.notes{' '}
                  <span style={{ color: '#888', fontWeight: 400 }}>· 2小時</span>
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: isWide ? 14.5 : 18,
                    lineHeight: 1.5,
                    color: '#1F1F1F',
                    marginTop: 5,
                    marginBottom: 10,
                  }}
                >
                  大安區靜巷裡八席手沖吧台，下午三點陽光斜射超舒服，焦糖布丁收尾非常平衡！#台北咖啡
                </div>
                <div
                  style={{
                    height: isWide ? 142 : 178,
                    borderRadius: 14,
                    overflow: 'hidden',
                    marginBottom: 11,
                    border: '1px solid #E6E2DC',
                  }}
                >
                  <Img
                    src={staticFile('washi-desk-stage.jpg')}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: 22,
                    fontSize: isWide ? 14.5 : 18,
                    color: '#555',
                  }}
                >
                  <span>♡ 1,420</span>
                  <span>💬 68</span>
                  <span>🔁 94</span>
                  <span
                    style={{
                      color: frame >= fTapShare - 4 ? P.accent : '#555',
                      fontWeight: frame >= fTapShare - 4 ? 700 : 500,
                    }}
                  >
                    ➤ 分享
                  </span>
                </div>
              </div>
            </div>

            {/* Post 2 preview below */}
            <div
              style={{
                display: 'flex',
                gap: 12,
                paddingTop: 12,
                paddingBottom: 14,
                borderTop: '1px solid #F0F0F0',
                opacity: 0.72,
              }}
            >
              <div
                style={{
                  width: isWide ? 34 : 42,
                  height: isWide ? 34 : 42,
                  borderRadius: 99,
                  backgroundColor: P.appSurface,
                  color: P.appSub,
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                L
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: isWide ? 14 : 17,
                    color: '#222',
                  }}
                >
                  lin.design.notes · 4小時
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: isWide ? 13.5 : 16.5,
                    color: '#555',
                    marginTop: 4,
                    lineHeight: 1.45,
                  }}
                >
                  這週實測最好用的五個免費繁體字型與排版靈感整理，做簡報超乾淨！
                </div>
              </div>
            </div>

            {/* Post 3 preview below so the feed looks genuinely full */}
            <div
              style={{
                display: 'flex',
                gap: 12,
                paddingTop: 12,
                borderTop: '1px solid #F0F0F0',
                opacity: 0.48,
              }}
            >
              <div
                style={{
                  width: isWide ? 34 : 42,
                  height: isWide ? 34 : 42,
                  borderRadius: 99,
                  backgroundColor: P.appSurface,
                  color: P.appSub,
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                K
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: isWide ? 14 : 17,
                    color: '#222',
                  }}
                >
                  kyoto.walk.log · 6小時
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: isWide ? 13.5 : 16.5,
                    color: '#555',
                    marginTop: 4,
                    lineHeight: 1.45,
                  }}
                >
                  鴨川旁早上七點才看得到的靜謐晨光，下次去京都一定要早起走這段散步路線…
                </div>
              </div>
            </div>

            {/* Authentic Android 14 / One UI Share Sheet */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: '#F3EFEA',
                borderTopLeftRadius: 26,
                borderTopRightRadius: 26,
                padding: isWide ? '12px 16px 24px' : '16px 20px 30px',
                boxShadow: '0 -18px 44px rgba(0,0,0,0.22)',
                transform: `translateY(${(1 - sheetIn) * 360}px)`,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 4,
                  borderRadius: 99,
                  backgroundColor: '#C4BEB5',
                  margin: '0 auto 12px',
                }}
              />

              {/* Link Preview Bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: isWide ? '9px 12px' : '12px 15px',
                  borderRadius: 14,
                  backgroundColor: '#FFFFFF',
                  marginBottom: 16,
                  border: `1px solid ${P.appBorder}`,
                }}
              >
                <div style={{ overflow: 'hidden' }}>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: isWide ? 12.5 : 15,
                      color: P.appInk,
                    }}
                  >
                    分享連結
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: isWide ? 11 : 13.5,
                      color: P.appMuted,
                    }}
                  >
                    threads.com/@taipei.coffee.notes/post/C9x...
                  </div>
                </div>
                <span
                  style={{
                    padding: '5px 10px',
                    borderRadius: 10,
                    backgroundColor: P.appSurface,
                    fontFamily: FONT_SANS,
                    fontWeight: 600,
                    fontSize: isWide ? 11 : 13.5,
                    color: P.appInk,
                  }}
                >
                  複製
                </span>
              </div>

              {/* Android Circular Adaptive App Icons */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0 6px',
                }}
              >
                {[
                  { name: '脆箋', pinned: true, bg: '#FAF7F2', fg: P.accent },
                  { name: 'LINE', pinned: false, bg: '#06C755', fg: '#FFFFFF' },
                  { name: '訊息', pinned: false, bg: '#1A73E8', fg: '#FFFFFF' },
                  { name: 'Gmail', pinned: false, bg: '#EA4335', fg: '#FFFFFF' },
                  { name: '快速分享', pinned: false, bg: '#3C4043', fg: '#FFFFFF' },
                ].map((app) => (
                  <div
                    key={app.name}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 6,
                      transform:
                        app.pinned && frame >= fTapApp - 2 && frame < fAppOpen + 4
                          ? 'scale(0.86)'
                          : 'scale(1)',
                    }}
                  >
                    <div
                      style={{
                        width: isWide ? 52 : 64,
                        height: isWide ? 52 : 64,
                        borderRadius: 999,
                        backgroundColor: app.bg,
                        border: app.pinned ? `2.5px solid ${P.accent}` : 'none',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: app.pinned
                          ? '0 8px 20px rgba(196,93,62,0.34)'
                          : 'none',
                      }}
                    >
                      {app.pinned ? (
                        <Img
                          src={staticFile('icon.png')}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <span
                          style={{
                            fontFamily: FONT_SANS,
                            fontWeight: 700,
                            fontSize: isWide ? 12 : 14.5,
                            color: app.fg,
                          }}
                        >
                          {app.name.slice(0, 2)}
                        </span>
                      )}
                    </div>
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontWeight: app.pinned ? 700 : 500,
                        fontSize: isWide ? 11.5 : 14,
                        color: app.pinned ? P.accent : P.appSub,
                      }}
                    >
                      {app.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Layer B: 《脆箋》 Feed + Quick-Save Auto-Archive Bar */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: P.appBg,
              opacity: appSwitch,
              padding: '6px 16px 0',
            }}
          >
            <CuijianTopBar isWide={isWide} />

            {/* Freshly Saved Card */}
            <div
              style={{
                padding: isWide ? 14 : 18,
                borderRadius: 18,
                backgroundColor: P.appCard,
                border: `1.5px solid ${tagged ? P.sage : P.appBorder}`,
                borderBottom: `2.5px solid ${tagged ? P.sage : P.appBorderStrong}`,
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 5,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: isWide ? 14.5 : 18,
                    color: P.appInk,
                  }}
                >
                  台北巷弄咖啡誌 ·{' '}
                  <span
                    style={{
                      color: P.appMuted,
                      fontWeight: 400,
                      fontSize: isWide ? 12 : 14.5,
                    }}
                  >
                    剛剛收入
                  </span>
                </div>
                {tagged && (
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 99,
                      backgroundColor: P.sageSoft,
                      color: P.sage,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: isWide ? 10.5 : 13,
                    }}
                  >
                    已歸檔
                  </span>
                )}
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 13.5 : 16.5,
                  lineHeight: 1.5,
                  color: P.appInk,
                  marginBottom: 9,
                }}
              >
                大安區靜巷裡八席手沖吧台，下午三點陽光斜射超舒服，焦糖布丁收尾非常平衡！
              </div>
              <div
                style={{
                  height: isWide ? 116 : 146,
                  borderRadius: 12,
                  overflow: 'hidden',
                  marginBottom: 9,
                  border: `1px solid ${P.appBorder}`,
                }}
              >
                <Img
                  src={staticFile('washi-desk-stage.jpg')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {tagged ? (
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 99,
                      backgroundColor: P.accentSoft,
                      color: P.accent,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: isWide ? 11.5 : 14.5,
                    }}
                  >
                    • #台北咖啡
                  </span>
                ) : (
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 99,
                      border: `1px dashed ${P.appBorderStrong}`,
                      color: P.appMuted,
                      fontFamily: FONT_SANS,
                      fontSize: isWide ? 11 : 14,
                    }}
                  >
                    + 加上標籤
                  </span>
                )}
              </div>
            </div>

            {/* Second Card Preview */}
            <div
              style={{
                padding: isWide ? 13 : 16,
                borderRadius: 16,
                backgroundColor: P.appCard,
                border: `1px solid ${P.appBorder}`,
                opacity: 0.72,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: isWide ? 13.5 : 16.5,
                  color: P.appInk,
                  marginBottom: 4,
                }}
              >
                林小姐設計筆記 · <span style={{ color: P.appMuted, fontWeight: 400 }}>2天前</span>
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 12.5 : 15.5,
                  color: P.appSub,
                  lineHeight: 1.45,
                }}
              >
                免費繁體字型推薦清單，做簡報和社群圖文都超耐看！
              </div>
            </div>

            {/* Quick-Save Tag Bar (NO "5秒" copy!) */}
            <div
              style={{
                position: 'absolute',
                left: 12,
                right: 12,
                bottom: isWide ? 56 : 70,
                borderRadius: 18,
                backgroundColor: P.appCard,
                border: `1.5px solid ${tagged ? P.sage : P.appBorderStrong}`,
                boxShadow: '0 16px 36px rgba(31,29,26,0.16)',
                padding: isWide ? '11px 13px' : '14px 16px',
                transform: `translateY(${(1 - quickBarIn) * 140}px)`,
                opacity: quickBarIn,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 9,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      width: isWide ? 22 : 26,
                      height: isWide ? 22 : 26,
                      borderRadius: 99,
                      backgroundColor: tagged ? P.sageSoft : P.accentSoft,
                      color: tagged ? P.sage : P.accent,
                      fontWeight: 700,
                      fontSize: isWide ? 12 : 15,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    ✓
                  </div>
                  <div>
                    <div
                      style={{
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: isWide ? 12.5 : 15.5,
                        color: tagged ? P.sage : P.appInk,
                      }}
                    >
                      {tagged ? '已加標籤並自動歸檔' : '已存進脆箋，點一下標籤歸檔'}
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                {['#台北咖啡', '#設計靈感', '#旅遊口袋', '#選書筆記'].map((tag, i) => {
                  const selected = tagged && i === 0;
                  return (
                    <span
                      key={tag}
                      style={{
                        padding: isWide ? '5px 10px' : '6px 13px',
                        borderRadius: 999,
                        backgroundColor: selected ? P.accent : P.appSurface,
                        color: selected ? P.accentText : P.appInk,
                        fontFamily: FONT_SANS,
                        fontWeight: selected ? 700 : 600,
                        fontSize: isWide ? 11.5 : 14,
                        transform: selected ? 'scale(1.04)' : 'scale(1)',
                      }}
                    >
                      {tag}
                    </span>
                  );
                })}
              </div>
            </div>

            <CuijianBottomNav active="desk" isWide={isWide} />
          </div>

          <TouchRipple x={cx} y={cy} visible={true} tapProgress={tap} />
        </AndroidFlagshipPhone>
      </div>
    </AbsoluteFill>
  );
};

/**
 * ACT 3: HERO #2 — EASY SEARCHING & FINDING
 * Types "手沖" cleanly into search bar -> immediately filters matching cards
 * with warm terracotta keyword mark across BOTH post body & personal note!
 * ZERO Mainland phrasing ("高亮" / "秒搜" / "秒找" never used!).
 */
const Act3InstantSearch: React.FC<{
  mode: V10Mode;
  duration: number;
}> = ({ mode, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isWide = mode === 'store16x9';

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 210 } });
  const exit = interpolate(frame, [duration - 16, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const phoneW = isWide ? 454 : 566;
  const phoneH = isWide ? 884 : 1076;

  // Type "手" then "手沖" smoothly
  const fChar1 = Math.round(duration * 0.16);
  const fChar2 = Math.round(duration * 0.28);
  const fResults = Math.round(duration * 0.34);

  const query = frame < fChar1 ? '' : frame < fChar2 ? '手' : '手沖';
  const showResults = frame >= fResults;
  const resIn = spring({
    frame: Math.max(0, frame - fResults),
    fps,
    config: { damping: 17, stiffness: 210 },
  });
  const caretOn = Math.floor(frame / 16) % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: isWide ? 'space-between' : 'flex-start',
        padding: isWide ? '0 156px' : '110px 44px 0',
        boxSizing: 'border-box',
        opacity: enter * exit,
      }}
    >
      {/* Copy Block */}
      <div
        style={{
          textAlign: isWide ? 'left' : 'center',
          marginBottom: isWide ? 0 : 34,
          maxWidth: isWide ? 670 : 880,
          zIndex: 10,
          transform: `translateY(${(1 - enter) * 20}px)`,
        }}
      >
        <StepEyebrow label="STEP 02 · 快速搜尋" isWide={isWide} />
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: isWide ? 66 : 60,
            lineHeight: 1.24,
            color: P.titleInk,
          }}
        >
          打關鍵字，
          <br />
          <span style={{ color: P.accent }}>立刻找到。</span>
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: FONT_SANS,
            fontSize: isWide ? 24 : 25,
            lineHeight: 1.5,
            color: P.subInk,
          }}
        >
          {isWide
            ? '貼文內文、個人筆記與作者名稱，打字就幫你標出關鍵字'
            : '貼文、筆記、標籤一次找齊'}
        </div>
      </div>

      {/* Android Phone Search View */}
      <div style={{ transform: `translateY(${(1 - enter) * 18}px)` }}>
        <AndroidFlagshipPhone width={phoneW} height={phoneH} screenBg={P.appBg}>
          <div style={{ position: 'absolute', inset: 0, padding: '6px 16px 0' }}>
            <CuijianTopBar isWide={isWide} />

            {/* Focused Search Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: isWide ? '10px 14px' : '13px 18px',
                borderRadius: 999,
                backgroundColor: P.appCard,
                border: `2px solid ${P.accent}`,
                boxShadow: '0 8px 22px rgba(196,93,62,0.12)',
                marginBottom: 11,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={{ fontSize: isWide ? 14 : 18 }}>🔍</span>
                <span
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: query ? 700 : 400,
                    fontSize: isWide ? 15 : 18.5,
                    color: query ? P.appInk : P.appMuted,
                  }}
                >
                  {query || '搜尋貼文、筆記、@作者或 #標籤'}
                  {caretOn && (
                    <span
                      style={{
                        display: 'inline-block',
                        width: 2,
                        height: isWide ? 16 : 20,
                        backgroundColor: P.accent,
                        marginLeft: 2,
                        verticalAlign: 'middle',
                      }}
                    />
                  )}
                </span>
              </div>
              {query && (
                <span
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: isWide ? 11.5 : 14,
                    fontWeight: 700,
                    color: P.accent,
                    backgroundColor: P.accentSoft,
                    padding: '3px 9px',
                    borderRadius: 99,
                  }}
                >
                  {showResults ? '2 篇符合' : '搜尋中'}
                </span>
              )}
            </div>

            {/* Calm Editorial Tag Filter Strip */}
            <div style={{ display: 'flex', gap: 7, marginBottom: 12 }}>
              {[
                { label: '#台北咖啡', active: showResults },
                { label: '#設計靈感', active: false },
                { label: '#旅遊口袋', active: false },
              ].map((t) => (
                <span
                  key={t.label}
                  style={{
                    padding: isWide ? '4px 10px' : '5px 13px',
                    borderRadius: 999,
                    backgroundColor: t.active ? P.appInk : P.appSurface,
                    color: t.active ? '#FAF7F2' : P.appSub,
                    fontFamily: FONT_SANS,
                    fontWeight: t.active ? 700 : 500,
                    fontSize: isWide ? 11 : 13.5,
                  }}
                >
                  {t.label}
                </span>
              ))}
            </div>

            {/* Matched Result Card 1 (Post body + Personal Note both matched!) */}
            <div
              style={{
                padding: isWide ? 14 : 18,
                borderRadius: 18,
                backgroundColor: P.appCard,
                border: `1.5px solid ${showResults ? P.accent : P.appBorder}`,
                borderBottom: `2.5px solid ${showResults ? P.accent : P.appBorderStrong}`,
                marginBottom: 11,
                transform: `translateY(${showResults ? (1 - resIn) * 16 : 0}px)`,
                opacity: showResults ? resIn : 0.45,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: isWide ? 14.5 : 18,
                  color: P.appInk,
                  marginBottom: 5,
                }}
              >
                台北巷弄咖啡誌 ·{' '}
                <span style={{ color: P.appMuted, fontWeight: 400, fontSize: isWide ? 11.5 : 14 }}>
                  #台北咖啡
                </span>
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 13.5 : 16.5,
                  lineHeight: 1.55,
                  color: P.appInk,
                  marginBottom: 9,
                }}
              >
                大安區靜巷裡八席
                <span
                  style={{
                    backgroundColor: P.matchBg,
                    color: P.matchInk,
                    fontWeight: 700,
                    padding: '1px 5px',
                    borderRadius: 5,
                  }}
                >
                  手沖
                </span>
                吧台，下午三點陽光斜射超舒服，焦糖布丁收尾非常平衡！
              </div>
              {/* Personal Note Callout */}
              <div
                style={{
                  padding: isWide ? '8px 11px' : '10px 13px',
                  borderRadius: 11,
                  backgroundColor: P.appSurface,
                  borderLeft: `3px solid ${P.accent}`,
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 12 : 15,
                  color: P.appSub,
                  lineHeight: 1.45,
                }}
              >
                筆記：週末帶朋友去坐窗邊，淺焙
                <span
                  style={{
                    backgroundColor: P.matchBg,
                    color: P.matchInk,
                    fontWeight: 700,
                    padding: '0 4px',
                    borderRadius: 4,
                  }}
                >
                  手沖
                </span>
                跟布丁必點！
              </div>
            </div>

            {/* Matched Result Card 2 */}
            <div
              style={{
                padding: isWide ? 14 : 18,
                borderRadius: 18,
                backgroundColor: P.appCard,
                border: `1px solid ${P.appBorder}`,
                transform: `translateY(${showResults ? (1 - resIn) * 26 : 12}px)`,
                opacity: showResults ? resIn : 0.35,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: isWide ? 14 : 17.5,
                  color: P.appInk,
                  marginBottom: 5,
                }}
              >
                山林慢旅筆記 ·{' '}
                <span style={{ color: P.appMuted, fontWeight: 400, fontSize: isWide ? 11.5 : 14 }}>
                  #旅遊口袋
                </span>
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 13 : 16,
                  lineHeight: 1.5,
                  color: P.appInk,
                }}
              >
                九份山城看海小店，老闆現場沖的衣索比亞
                <span
                  style={{
                    backgroundColor: P.matchBg,
                    color: P.matchInk,
                    fontWeight: 700,
                    padding: '1px 5px',
                    borderRadius: 5,
                  }}
                >
                  手沖
                </span>
                香氣超迷人，傍晚去剛好看日落。
              </div>
            </div>

            <CuijianBottomNav active="desk" isWide={isWide} />
          </div>
        </AndroidFlagshipPhone>
      </div>
    </AbsoluteFill>
  );
};

/**
 * ACT 4: LIGHT TOUCH — OTHER FEATURES (Index + Notes + Origami Desk Companions)
 * Deliberately brief & clean (~2.1s on 16:9, ~1.8s on 9:16) so Share & Search stay hero!
 * ZERO spoiler of the 7-tap Secret Gold Dragon Easter egg!
 */
const Act4OtherFeatures: React.FC<{
  mode: V10Mode;
  duration: number;
}> = ({ mode, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isWide = mode === 'store16x9';

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 210 } });
  const exit = interpolate(frame, [duration - 16, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const phoneW = isWide ? 454 : 566;
  const phoneH = isWide ? 884 : 1076;
  const gentleFloat = Math.sin(frame / 14) * 4;

  const categories = [
    { tag: '#台北咖啡', count: '12 篇', note: '大安靜巷手沖、赤峰街布丁' },
    { tag: '#設計靈感', count: '9 篇', note: '免費繁體字型、排版範例' },
    { tag: '#旅遊口袋', count: '15 篇', note: '京都晨間散步、九份看海' },
    { tag: '#選書筆記', count: '7 篇', note: '值得重讀的書摘與心得' },
  ];

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: isWide ? 'space-between' : 'flex-start',
        padding: isWide ? '0 156px' : '110px 44px 0',
        boxSizing: 'border-box',
        opacity: enter * exit,
      }}
    >
      {/* Copy Block */}
      <div
        style={{
          textAlign: isWide ? 'left' : 'center',
          marginBottom: isWide ? 0 : 34,
          maxWidth: isWide ? 670 : 880,
          zIndex: 10,
          transform: `translateY(${(1 - enter) * 20}px)`,
        }}
      >
        <StepEyebrow label="MORE · 貼心小細節" isWide={isWide} />
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: isWide ? 62 : 56,
            lineHeight: 1.26,
            color: P.titleInk,
          }}
        >
          分類索引、個人筆記，
          <br />
          <span style={{ color: P.accent }}>還有紙藝小夥伴。</span>
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: FONT_SANS,
            fontSize: isWide ? 24 : 25,
            lineHeight: 1.5,
            color: P.subInk,
          }}
        >
          整理珍藏也能順手寫下心得，收集摺紙夥伴陪你重溫好文
        </div>
      </div>

      {/* Android Phone Showing Index Shelves + Origami Companion Strip */}
      <div style={{ transform: `translateY(${(1 - enter) * 18}px)` }}>
        <AndroidFlagshipPhone width={phoneW} height={phoneH} screenBg={P.appBg}>
          <div style={{ position: 'absolute', inset: 0, padding: '10px 16px 0' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: isWide ? 22 : 26,
                  color: P.appInk,
                }}
              >
                分類索引
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 12 : 14.5,
                  color: P.appMuted,
                }}
              >
                共 43 篇珍藏
              </div>
            </div>

            {/* 2x2 Clean Tag Shelf Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: isWide ? 10 : 12,
                marginBottom: 14,
              }}
            >
              {categories.map((cat, idx) => {
                const cardIn = spring({
                  frame: Math.max(0, frame - idx * 5),
                  fps,
                  config: { damping: 17, stiffness: 220 },
                });
                return (
                  <div
                    key={cat.tag}
                    style={{
                      padding: isWide ? 12 : 15,
                      borderRadius: 16,
                      backgroundColor: P.appCard,
                      border: `1px solid ${P.appBorder}`,
                      borderBottom: `2px solid ${P.appBorderStrong}`,
                      opacity: cardIn,
                      transform: `translateY(${(1 - cardIn) * 14}px)`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 5,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: FONT_SANS,
                          fontWeight: 700,
                          fontSize: isWide ? 13 : 16,
                          color: P.accent,
                        }}
                      >
                        {cat.tag}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_SANS,
                          fontSize: isWide ? 11 : 13,
                          color: P.appMuted,
                        }}
                      >
                        {cat.count}
                      </span>
                    </div>
                    <div
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: isWide ? 11.5 : 14,
                        color: P.appSub,
                        lineHeight: 1.4,
                      }}
                    >
                      {cat.note}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Light Touch Origami Companion Card (NO Gold Dragon!) */}
            <div
              style={{
                padding: isWide ? '13px 15px' : '16px 18px',
                borderRadius: 18,
                backgroundColor: P.appCard,
                border: `1px solid ${P.appBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: FONT_SERIF,
                    fontWeight: 700,
                    fontSize: isWide ? 15.5 : 19,
                    color: P.appInk,
                    marginBottom: 4,
                  }}
                >
                  紙藝小夥伴
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: isWide ? 12 : 14.5,
                    color: P.appSub,
                    lineHeight: 1.45,
                  }}
                >
                  收文與整理集紙箋，
                  <br />
                  解鎖書桌摺紙陪伴
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div
                  style={{
                    width: isWide ? 64 : 78,
                    height: isWide ? 64 : 78,
                    borderRadius: 14,
                    backgroundColor: P.appSurface,
                    border: `1px solid ${P.appBorder}`,
                    overflow: 'hidden',
                    transform: `translateY(${gentleFloat}px)`,
                  }}
                >
                  <Img
                    src={staticFile('companions/paper-crane.jpg')}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div
                  style={{
                    width: isWide ? 64 : 78,
                    height: isWide ? 64 : 78,
                    borderRadius: 14,
                    backgroundColor: P.appSurface,
                    border: `1px solid ${P.appBorder}`,
                    overflow: 'hidden',
                    transform: `translateY(${-gentleFloat}px)`,
                  }}
                >
                  <Img
                    src={staticFile('companions/coffee-shiba.jpg')}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              </div>
            </div>

            <CuijianBottomNav active="index" isWide={isWide} />
          </div>
        </AndroidFlagshipPhone>
      </div>
    </AbsoluteFill>
  );
};

/**
 * ACT 5: OFFICIAL GOOGLE PLAY FINALE
 * Warm Washi stage + 《脆箋》 Stamp + 脆 箋(ㄐㄧㄢ) + Privacy promise + Official Google Play Badge
 */
const Act5Finale: React.FC<{ mode: V10Mode }> = ({ mode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isWide = mode === 'store16x9';

  const stampIn = spring({ frame, fps, config: { damping: 16, stiffness: 220 } });
  const textIn = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 17, stiffness: 200 },
  });
  const badgeIn = spring({
    frame: Math.max(0, frame - 28),
    fps,
    config: { damping: 16, stiffness: 210 },
  });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isWide ? '0 120px' : '0 64px',
        textAlign: 'center',
      }}
    >
      {/* Stamp + Brand Wordmark with ㄐㄧㄢ ONLY on 箋 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: isWide ? 34 : 28,
          opacity: stampIn,
          transform: `scale(${0.88 + stampIn * 0.12})`,
          marginBottom: isWide ? 32 : 36,
        }}
      >
        <Img
          src={staticFile('icon.png')}
          style={{
            width: isWide ? 140 : 146,
            height: isWide ? 140 : 146,
            borderRadius: 34,
            border: `1.5px solid ${P.appBorderStrong}`,
            boxShadow: '0 24px 54px rgba(34,24,15,0.18)',
          }}
        />
        <BrandWordmarkOnlyJian fontSize={isWide ? 104 : 100} />
      </div>

      {/* Main Value Tagline */}
      <div
        style={{
          fontFamily: FONT_SERIF,
          fontWeight: 700,
          fontSize: isWide ? 44 : 42,
          color: P.titleInk,
          letterSpacing: 1,
          opacity: textIn,
          transform: `translateY(${(1 - textIn) * 18}px)`,
        }}
      >
        把喜歡的 Threads 好文，收成自己的小書庫
      </div>

      {/* Trust Pills */}
      <div
        style={{
          display: 'flex',
          gap: 14,
          flexWrap: 'wrap',
          justifyContent: 'center',
          marginTop: 22,
          marginBottom: isWide ? 44 : 48,
          opacity: textIn,
          transform: `translateY(${(1 - textIn) * 18}px)`,
        }}
      >
        {['免登入', '無廣告', '資料只留手機'].map((item) => (
          <span
            key={item}
            style={{
              padding: isWide ? '8px 20px' : '9px 22px',
              borderRadius: 999,
              backgroundColor: P.appCard,
              border: `1px solid ${P.appBorderStrong}`,
              fontFamily: FONT_SANS,
              fontWeight: 600,
              fontSize: isWide ? 22 : 24,
              color: P.appInk,
            }}
          >
            {item}
          </span>
        ))}
      </div>

      {/* Google Play Badge + Web PWA Note */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          opacity: badgeIn,
          transform: `translateY(${(1 - badgeIn) * 20}px)`,
        }}
      >
        <GooglePlayBadge scale={isWide ? 1.16 : 1.18} />
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: isWide ? 20 : 22,
            color: P.subInk,
            letterSpacing: 0.6,
          }}
        >
          {isWide ? '另支援電腦瀏覽器網頁版，免安裝即可體驗' : '搜尋「脆箋」立即下載・另支援網頁版'}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const V10LaunchFilm: React.FC<{ mode: V10Mode }> = ({ mode }) => {
  ensureFontsLoaded();
  const plan = TIMING[mode];
  const isWide = mode === 'store16x9';

  return (
    <AbsoluteFill style={{ background: P.stageBg, overflow: 'hidden' }}>
      {/* Soft Warm Washi Ambient Lighting */}
      <div
        style={{
          position: 'absolute',
          left: isWide ? '-10%' : '-22%',
          top: '-18%',
          width: isWide ? 1040 : 880,
          height: isWide ? 1040 : 880,
          background: P.glowA,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: '-12%',
          bottom: '-18%',
          width: isWide ? 900 : 760,
          height: isWide ? 900 : 760,
          background: P.glowB,
          pointerEvents: 'none',
        }}
      />

      {/* Real Studio-Recorded Commercial Music (Mixkit Free License — ZERO synthesized WAV!) */}
      <Audio
        src={staticFile(plan.bgmFile)}
        startFrom={plan.bgmStartFrom}
        volume={(f) => {
          const fadeIn = interpolate(f, [0, 18], [0, plan.bgmPeakVol], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const fadeOut = interpolate(
            f,
            [plan.total - 54, plan.total],
            [plan.bgmPeakVol, 0],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }
          );
          return Math.min(fadeIn, fadeOut);
        }}
      />

      {/* Act 1: Visual Pain Point */}
      <Sequence from={plan.act1[0]} durationInFrames={plan.act1[1] - plan.act1[0]}>
        <Act1VisualPainPoint mode={mode} duration={plan.act1[1] - plan.act1[0]} />
      </Sequence>

      {/* Act 2: Hero #1 — Smooth Save from Threads */}
      <Sequence from={plan.act2[0]} durationInFrames={plan.act2[1] - plan.act2[0]}>
        <Act2SmoothShareSave mode={mode} duration={plan.act2[1] - plan.act2[0]} />
      </Sequence>

      {/* Act 3: Hero #2 — Instant Keyword Search */}
      <Sequence from={plan.act3[0]} durationInFrames={plan.act3[1] - plan.act3[0]}>
        <Act3InstantSearch mode={mode} duration={plan.act3[1] - plan.act3[0]} />
      </Sequence>

      {/* Act 4: Light Touch — Index, Notes & Origami Companions */}
      <Sequence from={plan.act4[0]} durationInFrames={plan.act4[1] - plan.act4[0]}>
        <Act4OtherFeatures mode={mode} duration={plan.act4[1] - plan.act4[0]} />
      </Sequence>

      {/* Act 5: Formal Google Play Finale */}
      <Sequence from={plan.act5[0]} durationInFrames={plan.act5[1] - plan.act5[0]}>
        <Act5Finale mode={mode} />
      </Sequence>
    </AbsoluteFill>
  );
};
