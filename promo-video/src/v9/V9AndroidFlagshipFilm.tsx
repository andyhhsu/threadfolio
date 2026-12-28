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

export type V9ThemeMode = 'washi' | 'charcoal';
export type V9Aspect = '16x9' | '9x16';

// 8 Bars * 128 frames/bar = 1024 frames (17.07s @ 60fps, 112.5 BPM exact: 32f = 1 beat!)
export const V9_TOTAL_FRAMES = 1024;

interface V9Palette {
  stageBg: string;
  glowA: string;
  glowB: string;
  titleInk: string;
  subInk: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  phoneFrameOuter: string;
  phoneEdgeLine: string;
  phoneShadow: string;
  appBg: string;
  appCard: string;
  appSurface: string;
  appBorder: string;
  appBorderStrong: string;
  appInk: string;
  appSub: string;
  appMuted: string;
  sage: string;
  sageSoft: string;
  star: string;
  starSoft: string;
  matchBg: string;
  matchInk: string;
}

const WASHI_PALETTE: V9Palette = {
  stageBg: 'linear-gradient(150deg, #FCF9F4 0%, #F4ECE0 54%, #E8DDCA 100%)',
  glowA: 'radial-gradient(circle, rgba(255,253,249,0.98) 0%, rgba(196,93,62,0.08) 46%, rgba(250,247,242,0) 74%)',
  glowB: 'radial-gradient(circle, rgba(196,93,62,0.12) 0%, rgba(244,236,224,0) 68%)',
  titleInk: '#1F1D1A',
  subInk: '#645D54',
  accent: '#C45D3E',
  accentSoft: '#F8E9E3',
  accentText: '#FFFDF9',
  phoneFrameOuter: 'linear-gradient(160deg, #3A3632 0%, #1C1A18 48%, #2E2A27 100%)',
  phoneEdgeLine: 'rgba(255,255,255,0.22)',
  phoneShadow: '0 40px 88px rgba(32, 24, 16, 0.25), 0 10px 24px rgba(32, 24, 16, 0.14)',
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
  star: '#C58624',
  starSoft: '#FBF1DD',
  matchBg: '#F8DED5',
  matchInk: '#9A381D',
};

const CHARCOAL_PALETTE: V9Palette = {
  stageBg: 'radial-gradient(circle at 50% 24%, #26201B 0%, #141210 56%, #0B0A09 100%)',
  glowA: 'radial-gradient(circle, rgba(224,122,95,0.22) 0%, rgba(224,122,95,0.06) 44%, rgba(11,10,9,0) 72%)',
  glowB: 'radial-gradient(circle, rgba(196,93,62,0.16) 0%, rgba(11,10,9,0) 68%)',
  titleInk: '#FAF7F2',
  subInk: '#B8AFA3',
  accent: '#E07A5F',
  accentSoft: 'rgba(224,122,95,0.18)',
  accentText: '#141210',
  phoneFrameOuter: 'linear-gradient(160deg, #575049 0%, #24211E 48%, #3F3934 100%)',
  phoneEdgeLine: 'rgba(255,255,255,0.16)',
  phoneShadow: '0 46px 104px rgba(0, 0, 0, 0.68), 0 0 0 1px rgba(255,255,255,0.09)',
  appBg: '#161412',
  appCard: '#211E1B',
  appSurface: '#2B2723',
  appBorder: '#35302B',
  appBorderStrong: '#4A433B',
  appInk: '#F4EFE6',
  appSub: '#ABA397',
  appMuted: '#9B9286',
  sage: '#7CA380',
  sageSoft: '#223124',
  star: '#E2A84B',
  starSoft: '#372E1E',
  matchBg: 'rgba(224,122,95,0.28)',
  matchInk: '#FFAE96',
};

/** Brand Wordmark: ONLY 「箋」 carries the delicate ㄐㄧㄢ phonetic */
const BrandWordmarkOnlyJian: React.FC<{ p: V9Palette; fontSize: number }> = ({
  p,
  fontSize,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'flex-end',
      gap: Math.round(fontSize * 0.14),
    }}
  >
    <span
      style={{
        fontFamily: FONT_SERIF,
        fontWeight: 700,
        fontSize,
        lineHeight: 1,
        color: p.titleInk,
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
          color: p.accent,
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
          color: p.titleInk,
        }}
      >
        箋
      </span>
    </span>
  </div>
);

/** Official-style Google Play Badge (Multicolor Play Prism + Traditional Chinese CTA) */
const GooglePlayBadge: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 16 * scale,
      padding: `${13 * scale}px ${28 * scale}px`,
      borderRadius: 18 * scale,
      backgroundColor: '#121110',
      border: '1.5px solid rgba(255,255,255,0.22)',
      boxShadow: '0 18px 40px rgba(0,0,0,0.28)',
    }}
  >
    <svg
      width={36 * scale}
      height={38 * scale}
      viewBox="0 0 36 38"
      fill="none"
    >
      <path d="M2.2 1.8C1.7 2.4 1.4 3.3 1.4 4.5V33.5C1.4 34.7 1.7 35.6 2.2 36.2L2.4 36.4L19.4 19.4V18.6L2.4 1.6L2.2 1.8Z" fill="#00D2FF" />
      <path d="M25.1 25.1L19.4 19.4V18.6L25.1 12.9L25.3 13L32 16.8C33.9 17.9 33.9 19.7 32 20.8L25.3 24.9L25.1 25.1Z" fill="#FFCC00" />
      <path d="M25.3 24.9L19.4 19L2.2 36.2C2.9 36.9 4.1 37 5.5 36.2L25.3 24.9Z" fill="#FF3A44" />
      <path d="M25.3 13.1L5.5 1.8C4.1 1 2.9 1.1 2.2 1.8L19.4 19L25.3 13.1Z" fill="#00F076" />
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
          fontSize: 25 * scale,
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
 * 100% Authentic Android Flagship Hardware (Samsung Galaxy S25 Ultra / Google Pixel Geometry):
 * - Crisp rectangular titanium corners (NOT rounded iOS corners)
 * - Tiny single centered circular Infinity-O punch-hole camera (ZERO Dynamic Island pill!)
 * - Right-side physical Android Volume Rocker + Power Button
 * - Real Android Status Bar (12:30 left | Wi-Fi, 5G signal bars, Battery right)
 * - Slim Android Gesture Navigation Handle at bottom
 */
const AndroidFlagshipPhone: React.FC<{
  p: V9Palette;
  width: number;
  height: number;
  darkStatusBar?: boolean;
  screenBg?: string;
  children: React.ReactNode;
}> = ({ p, width, height, darkStatusBar, screenBg, children }) => {
  const bezel = Math.round(width * 0.019);
  const outerR = Math.round(width * 0.064); // Crisp Galaxy S Ultra flagship corner radius!
  const innerR = Math.round(width * 0.049);
  const statusColor = darkStatusBar ? '#F4EFE6' : '#1F1D1A';
  const resolvedScreenBg = screenBg ?? p.appBg;
  const punchSize = Math.max(11, Math.round(width * 0.025));

  return (
    <div
      style={{
        width,
        height,
        borderRadius: outerR,
        background: p.phoneFrameOuter,
        padding: bezel,
        boxShadow: p.phoneShadow,
        boxSizing: 'border-box',
        position: 'relative',
        border: `1px solid ${p.phoneEdgeLine}`,
      }}
    >
      {/* Physical Android Right-Edge Volume Rocker & Power Key */}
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

      {/* Inner AMOLED Display */}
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
        {/* Authentic Android Status Bar + Circular Infinity-O Punch-Hole */}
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
          {/* Left: Android Clock */}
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

          {/* Center: Single Tiny Circular Android Punch-Hole Camera */}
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
                width: Math.max(3, Math.round(punchSize * 0.26)),
                height: Math.max(3, Math.round(punchSize * 0.26)),
                borderRadius: 99,
                backgroundColor: 'rgba(110, 165, 255, 0.38)',
                marginTop: Math.round(punchSize * 0.22),
                marginLeft: Math.round(punchSize * 0.24),
              }}
            />
          </div>

          {/* Right: Android 5G + Wi-Fi + Battery */}
          <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(width * 0.015) }}>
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
            {/* Android Signal Triangle */}
            <svg width={Math.round(width * 0.028)} height={Math.round(width * 0.026)} viewBox="0 0 14 13" fill="none">
              <path d="M1 12H13V1L1 12Z" fill={statusColor} />
            </svg>
            {/* Android Battery */}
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

        {/* Screen Content */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {children}
        </div>

        {/* Slim Android Bottom Gesture Navigation Bar */}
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
              backgroundColor: darkStatusBar
                ? 'rgba(244,239,230,0.34)'
                : 'rgba(31,29,26,0.24)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

/** Tactile Touch Ring */
const TouchRipple: React.FC<{
  x: number;
  y: number;
  visible: boolean;
  tapProgress: number;
  accent: string;
}> = ({ x, y, visible, tapProgress, accent }) => {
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
        transform: `translate(-50%, -50%) scale(${pressing ? 0.82 : 1})`,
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
            width: 54,
            height: 54,
            borderRadius: 99,
            border: `3px solid ${accent}`,
            transform: `translate(-50%, -50%) scale(${ringScale})`,
            opacity: ringAlpha,
          }}
        />
      )}
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 99,
          backgroundColor: 'rgba(255,255,255,0.32)',
          border: `2.5px solid ${accent}`,
          boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: accent }} />
      </div>
    </div>
  );
};

/** BAR 1 (0..128f): Beat-Locked Kinetic Problem (Beat 1 & Beat 2) -> Brand Slam (Beat 4 = f=96) */
const Bar1BeatHook: React.FC<{ p: V9Palette; aspect: V9Aspect }> = ({ p, aspect }) => {
  const frame = useCurrentFrame(); // 0..128
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';

  const line1In = spring({ frame, fps, config: { damping: 16, stiffness: 260 } });
  const line2In = spring({
    frame: Math.max(0, frame - 32), // Exact Beat 2!
    fps,
    config: { damping: 16, stiffness: 260 },
  });
  const hookOut = interpolate(frame, [88, 98], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Exact Beat 4 pickup (f=96): Snappy Brand Stamp Drop!
  const brandIn = spring({
    frame: Math.max(0, frame - 94),
    fps,
    config: { damping: 15, stiffness: 280 },
  });
  const barOut = interpolate(frame, [118, 128], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: barOut,
      }}
    >
      {/* Beat 1 & Beat 2 Problem Lines */}
      <div
        style={{
          position: 'absolute',
          textAlign: 'center',
          padding: isWide ? '0 140px' : '0 72px',
          opacity: hookOut,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: isWide ? 68 : 58,
            lineHeight: 1.35,
            color: p.titleInk,
            opacity: line1In,
            transform: `translateY(${(1 - line1In) * 28}px)`,
          }}
        >
          Threads 珍藏越按越多，
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: isWide ? 74 : 62,
            lineHeight: 1.35,
            color: p.accent,
            marginTop: 10,
            opacity: frame >= 32 ? line2In : 0,
            transform: `translateY(${(1 - line2In) * 28}px)`,
          }}
        >
          要找卻永遠滑不到？
        </div>
      </div>

      {/* Beat 4 Brand Slam (f=96..128) */}
      {frame >= 92 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            opacity: brandIn,
            transform: `scale(${0.84 + brandIn * 0.16})`,
          }}
        >
          <Img
            src={staticFile('icon.png')}
            style={{
              width: isWide ? 132 : 144,
              height: isWide ? 132 : 144,
              borderRadius: 32,
              border: `1.5px solid ${p.appBorder}`,
              boxShadow: '0 22px 50px rgba(0,0,0,0.25)',
            }}
          />
          <BrandWordmarkOnlyJian p={p} fontSize={isWide ? 96 : 102} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/**
 * BARS 2 & 3 (128..384f / local 0..256f):
 * Beat-Locked Android System Share -> 《脆箋》 5s Quick-Save Auto-Archive!
 * - Global f=160 (local 32): Tap Share on rich Threads post
 * - Global f=188 (local 60): Authentic Android 14 / One UI Share Sheet rises
 * - Global f=256 (local 128, Bar 3 Beat 1!): Tap 《脆箋》 -> Instant switch into 《脆箋》
 * - Global f=320 (local 192, Bar 3 Beat 3!): Tap #台北咖啡 -> Sage green ✓ 已貼標並歸入書庫!
 */
const Bars2And3AndroidShare: React.FC<{
  p: V9Palette;
  aspect: V9Aspect;
  theme: V9ThemeMode;
}> = ({ p, aspect, theme }) => {
  const frame = useCurrentFrame(); // 0..256 (maps to global 128..384)
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';
  const isDark = theme === 'charcoal';

  const enter = spring({ frame, fps, config: { damping: 17, stiffness: 220 } });
  const exit = interpolate(frame, [242, 256], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const sheetIn = spring({
    frame: Math.max(0, frame - 56), // global 184..192
    fps,
    config: { damping: 17, stiffness: 230 },
  });
  const appSwitch = spring({
    frame: Math.max(0, frame - 128), // global 256 (Bar 3 Beat 1!)
    fps,
    config: { damping: 17, stiffness: 220 },
  });
  const quickBarIn = spring({
    frame: Math.max(0, frame - 140),
    fps,
    config: { damping: 16, stiffness: 230 },
  });
  const tagged = frame >= 192; // global 320 (Bar 3 Beat 3!)

  const phoneW = isWide ? 456 : 584;
  const phoneH = isWide ? 890 : 1120;

  const camScale = isWide
    ? interpolate(frame, [0, 60, 128, 192, 256], [1.0, 1.08, 1.04, 1.1, 1.04], {
        easing: Easing.inOut(Easing.cubic),
      })
    : interpolate(frame, [0, 60, 128, 192, 256], [0.99, 1.03, 1.01, 1.04, 1.01], {
        easing: Easing.inOut(Easing.cubic),
      });

  // Beat-locked cursor choreography
  let cx = phoneW * 0.5;
  let cy = phoneH * 0.45;
  let tap = 0;

  if (frame < 56) {
    // Glide to Share button & tap at local f=32 (global 160)
    const t = interpolate(frame, [8, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
    cx = interpolate(t, [0, 1], [phoneW * 0.68, phoneW * 0.46]);
    cy = interpolate(t, [0, 1], [phoneH * 0.64, phoneH * 0.54]);
    if (frame >= 31) tap = interpolate(frame, [31, 48], [0, 1], { extrapolateRight: 'clamp' });
  } else if (frame < 134) {
    // Glide to 《脆箋》 on Android 14 Share Sheet & tap at local f=124..128 (global 256)
    const t = interpolate(frame, [70, 114], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
    cx = interpolate(t, [0, 1], [phoneW * 0.46, phoneW * 0.21]);
    cy = interpolate(t, [0, 1], [phoneH * 0.54, phoneH * 0.78]);
    if (frame >= 116) tap = interpolate(frame, [116, 132], [0, 1], { extrapolateRight: 'clamp' });
  } else {
    // Glide to #台北咖啡 & tap at local f=192 (global 320)
    const t = interpolate(frame, [150, 186], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
    cx = interpolate(t, [0, 1], [phoneW * 0.52, phoneW * 0.23]);
    cy = interpolate(t, [0, 1], [phoneH * 0.68, phoneH * 0.85]);
    if (frame >= 190) tap = interpolate(frame, [190, 214], [0, 1], { extrapolateRight: 'clamp' });
  }

  const barPct = tagged
    ? interpolate(frame, [192, 252], [100, 28], { extrapolateRight: 'clamp' })
    : interpolate(frame, [140, 192], [100, 66], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: isWide ? 'space-between' : 'flex-start',
        padding: isWide ? '0 160px' : '118px 40px 0',
        boxSizing: 'border-box',
        opacity: enter * exit,
      }}
    >
      <div
        style={{
          textAlign: isWide ? 'left' : 'center',
          marginBottom: isWide ? 0 : 38,
          maxWidth: isWide ? 680 : 880,
          zIndex: 10,
          transform: `translateY(${(1 - enter) * 24}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: isWide ? 74 : 62,
            lineHeight: 1.22,
            color: p.titleInk,
          }}
        >
          Threads 按分享，
          <br />
          <span style={{ color: p.accent }}>5 秒收好。</span>
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: FONT_SANS,
            fontSize: isWide ? 25 : 25,
            color: p.subInk,
          }}
        >
          Android 分享選單直達・點標籤自動歸檔
        </div>
      </div>

      <div style={{ transform: `scale(${camScale})` }}>
        <AndroidFlagshipPhone
          p={p}
          width={phoneW}
          height={phoneH}
          darkStatusBar={isDark}
          screenBg={frame < 128 ? (isDark ? '#101010' : '#FFFFFF') : p.appBg}
        >
          {/* Layer A: Rich Populated Threads Feed + Authentic Android 14 / One UI Share Sheet */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: isDark ? '#101010' : '#FFFFFF',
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
                color: isDark ? '#F5F5F5' : '#121212',
                paddingBottom: 10,
                borderBottom: `1px solid ${isDark ? '#242424' : '#EFEFEF'}`,
                marginBottom: 14,
              }}
            >
              Threads
            </div>

            {/* Post 1 with rich photo preview so screen feels 100% real & populated! */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div
                style={{
                  width: isWide ? 38 : 46,
                  height: isWide ? 38 : 46,
                  borderRadius: 99,
                  backgroundColor: p.appSurface,
                  color: p.accent,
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
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 15 : 18.5, color: isDark ? '#F5F5F5' : '#141414' }}>
                  taipei.coffee.notes <span style={{ color: '#888', fontWeight: 400 }}>· 2h</span>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 14.5 : 18, lineHeight: 1.5, color: isDark ? '#E6E4E0' : '#1F1F1F', marginTop: 5, marginBottom: 10 }}>
                  大安區靜巷裡八席手沖吧台，下午三點陽光斜射超療癒，焦糖布丁收尾非常平衡！#台北咖啡
                </div>
                <div style={{ height: isWide ? 142 : 182, borderRadius: 14, overflow: 'hidden', marginBottom: 11, border: `1px solid ${isDark ? '#2A2A2A' : '#E6E2DC'}` }}>
                  <Img src={staticFile('washi-desk-stage.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ display: 'flex', gap: 22, fontSize: isWide ? 14.5 : 18, color: isDark ? '#AAA' : '#555' }}>
                  <span>♡ 1,420</span>
                  <span>💬 68</span>
                  <span>🔁 94</span>
                  <span
                    style={{
                      color: frame >= 28 ? p.accent : isDark ? '#AAA' : '#555',
                      fontWeight: frame >= 28 ? 700 : 500,
                    }}
                  >
                    ➤ 分享
                  </span>
                </div>
              </div>
            </div>

            {/* Second post below so feed looks genuinely full */}
            <div style={{ display: 'flex', gap: 12, paddingTop: 12, borderTop: `1px solid ${isDark ? '#222' : '#F0F0F0'}`, opacity: 0.65 }}>
              <div style={{ width: isWide ? 34 : 42, height: isWide ? 34 : 42, borderRadius: 99, backgroundColor: p.appSurface, color: p.appSub, fontFamily: FONT_SANS, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                L
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 14 : 17, color: isDark ? '#DDD' : '#222' }}>
                  lin.design.notes · 4h
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 13.5 : 16.5, color: isDark ? '#AAA' : '#555', marginTop: 4 }}>
                  這週實測最好用的五個免費字體與排版靈感整理…
                </div>
              </div>
            </div>

            {/* Authentic Android 14 / One UI Material You System Share Sheet */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: isDark ? '#1E1D1B' : '#F3EFEA',
                borderTopLeftRadius: 26,
                borderTopRightRadius: 26,
                padding: isWide ? '12px 16px 24px' : '16px 20px 30px',
                boxShadow: '0 -18px 44px rgba(0,0,0,0.34)',
                transform: `translateY(${(1 - sheetIn) * 360}px)`,
              }}
            >
              <div style={{ width: 36, height: 4, borderRadius: 99, backgroundColor: isDark ? '#555' : '#C4BEB5', margin: '0 auto 12px' }} />

              {/* Android 14 Link Preview Pill inside Share Sheet */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: isWide ? '9px 12px' : '12px 15px',
                  borderRadius: 14,
                  backgroundColor: isDark ? '#2A2825' : '#FFFFFF',
                  marginBottom: 16,
                  border: `1px solid ${p.appBorder}`,
                }}
              >
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 12.5 : 15, color: p.appInk }}>
                    分享連結
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 11 : 13.5, color: p.appMuted }}>
                    threads.com/@taipei.coffee.notes/post/C9x...
                  </div>
                </div>
                <span
                  style={{
                    padding: '5px 10px',
                    borderRadius: 10,
                    backgroundColor: p.appSurface,
                    fontFamily: FONT_SANS,
                    fontWeight: 600,
                    fontSize: isWide ? 11 : 13.5,
                    color: p.appInk,
                  }}
                >
                  複製
                </span>
              </div>

              {/* Android Pinned App Targets Row (《脆箋》 pinned #1!) */}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 6px' }}>
                {[
                  { name: '脆箋', pinned: true, bg: '#FAF7F2', fg: p.accent },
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
                      transform: app.pinned && frame >= 115 && frame < 130 ? 'scale(0.86)' : 'scale(1)',
                    }}
                  >
                    <div
                      style={{
                        width: isWide ? 52 : 66,
                        height: isWide ? 52 : 66,
                        borderRadius: 999, // Authentic Android adaptive circular icon!
                        backgroundColor: app.bg,
                        border: app.pinned ? `2.5px solid ${p.accent}` : 'none',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: app.pinned ? '0 8px 20px rgba(196,93,62,0.38)' : 'none',
                      }}
                    >
                      {app.pinned ? (
                        <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 12 : 15, color: app.fg }}>
                          {app.name.slice(0, 2)}
                        </span>
                      )}
                    </div>
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontWeight: app.pinned ? 700 : 500,
                        fontSize: isWide ? 11.5 : 14.5,
                        color: app.pinned ? p.accent : p.appSub,
                      }}
                    >
                      {app.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Layer B: 《脆箋》 Feed + 5s Quick-Save Bar */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: p.appBg,
              opacity: appSwitch,
              padding: '6px 16px 0',
            }}
          >
            {/* Centered Stamp Header */}
            <div style={{ height: isWide ? 44 : 54, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', marginBottom: 8 }}>
              <div style={{ width: isWide ? 30 : 38, height: isWide ? 30 : 38, borderRadius: 99, border: `2px solid ${p.accent}`, backgroundColor: p.appCard, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                <Img src={staticFile('companions/sprites/paper-duck.png')} style={{ width: '78%', height: '78%', objectFit: 'contain' }} />
              </div>
              <Img src={staticFile('icon.png')} style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: isWide ? 34 : 42, height: isWide ? 34 : 42, borderRadius: 10, border: `1px solid ${p.appBorder}` }} />
              <div style={{ backgroundColor: p.accent, color: p.accentText, borderRadius: 999, padding: isWide ? '5px 11px' : '6px 14px', fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 12 : 14.5 }}>
                + 收連結
              </div>
            </div>

            {/* Freshly Saved Card WITH Thumbnail Photo (rich & populated!) */}
            <div
              style={{
                padding: isWide ? 14 : 18,
                borderRadius: 18,
                backgroundColor: p.appCard,
                border: `1.5px solid ${tagged ? p.sage : p.appBorder}`,
                borderBottom: `2.5px solid ${tagged ? p.sage : p.appBorderStrong}`,
                marginBottom: 10,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 14.5 : 18, color: p.appInk, marginBottom: 5 }}>
                台北巷弄咖啡誌 · <span style={{ color: p.appMuted, fontWeight: 400, fontSize: isWide ? 12 : 14.5 }}>剛剛收入</span>
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 13.5 : 17, lineHeight: 1.5, color: p.appInk, marginBottom: 9 }}>
                大安區靜巷裡八席手沖吧台，下午三點陽光斜射超療癒，焦糖布丁收尾非常平衡！
              </div>
              <div style={{ height: isWide ? 112 : 148, borderRadius: 12, overflow: 'hidden', marginBottom: 9 }}>
                <Img src={staticFile('washi-desk-stage.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <span
                style={{
                  padding: '4px 11px',
                  borderRadius: 999,
                  backgroundColor: tagged ? p.appSurface : 'transparent',
                  border: tagged ? '1px solid transparent' : `1px dashed ${p.appBorderStrong}`,
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 12 : 14.5,
                  fontWeight: 600,
                  color: p.appSub,
                }}
              >
                {tagged ? '#台北咖啡' : '+ 標籤'}
              </span>
            </div>

            {/* 5s Quick-Save Floating Bar */}
            <div
              style={{
                position: 'absolute',
                left: 12,
                right: 12,
                bottom: 14,
                borderRadius: 20,
                backgroundColor: p.appCard,
                border: `1.5px solid ${p.appBorderStrong}`,
                boxShadow: '0 20px 44px rgba(0,0,0,0.3)',
                overflow: 'hidden',
                transform: `translateY(${(1 - quickBarIn) * 190}px)`,
              }}
            >
              <div style={{ height: 4.5, backgroundColor: p.appSurface }}>
                <div style={{ height: '100%', width: `${barPct}%`, backgroundColor: tagged ? p.sage : p.accent }} />
              </div>
              <div style={{ padding: isWide ? '12px 15px' : '16px 18px' }}>
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 15 : 18.5, color: p.appInk, marginBottom: 3 }}>
                  {tagged ? '✓ 已貼標並歸入書庫' : '已秒存至待整理（5 秒快選）'}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 11.5 : 14.5, color: p.appMuted, marginBottom: 10 }}>
                  {tagged ? '收納完成，直接回 Threads 繼續滑' : '輕點標籤即自動歸檔'}
                </div>
                <div style={{ display: 'flex', gap: 7 }}>
                  {[
                    { label: '#台北咖啡', active: tagged },
                    { label: '#手沖攻略', active: false },
                    { label: '#周末散步', active: false },
                  ].map((t) => (
                    <span
                      key={t.label}
                      style={{
                        padding: isWide ? '5px 11px' : '7px 14px',
                        borderRadius: 999,
                        backgroundColor: t.active ? p.accent : p.appSurface,
                        color: t.active ? p.accentText : p.appSub,
                        fontFamily: FONT_SANS,
                        fontWeight: t.active ? 700 : 600,
                        fontSize: isWide ? 12.5 : 15.5,
                      }}
                    >
                      {t.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <TouchRipple x={cx} y={cy} visible={frame >= 6 && frame <= 220} tapProgress={tap} accent={p.accent} />
        </AndroidFlagshipPhone>
      </div>
    </AbsoluteFill>
  );
};

/**
 * BAR 4 (384..512f / local 0..128f):
 * Fast Cut 1 — Smooth Scroll Collapsing Top Bar + Right-Swipe Star Bookmark Ribbon Drop on Beat 3 (local f=64 = global 448)!
 */
const Bar4ScrollAndSwipeStar: React.FC<{
  p: V9Palette;
  aspect: V9Aspect;
  theme: V9ThemeMode;
}> = ({ p, aspect, theme }) => {
  const frame = useCurrentFrame(); // 0..128
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';
  const isDark = theme === 'charcoal';

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 240 } });
  const exit = interpolate(frame, [116, 128], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const scrollY = interpolate(frame, [4, 52], [0, 74], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const collapseT = interpolate(scrollY, [10, 64], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Right-swipe gesture on card 2 peaking around local f=64 (global f=448!)
  const swipeX =
    frame < 46
      ? 0
      : frame < 68
        ? interpolate(frame, [46, 66], [0, 78], { easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp' })
        : 78 * (1 - spring({ frame: frame - 68, fps, config: { damping: 15, stiffness: 240 } }));

  const starred = frame >= 64;
  const ribbonDrop = spring({
    frame: Math.max(0, frame - 64),
    fps,
    config: { damping: 13, stiffness: 260 },
  });

  const phoneW = isWide ? 456 : 584;
  const phoneH = isWide ? 890 : 1120;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: isWide ? 'space-between' : 'flex-start',
        padding: isWide ? '0 160px' : '118px 40px 0',
        boxSizing: 'border-box',
        opacity: enter * exit,
      }}
    >
      <div style={{ textAlign: isWide ? 'left' : 'center', marginBottom: isWide ? 0 : 38 }}>
        <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: isWide ? 72 : 60, lineHeight: 1.22, color: p.titleInk }}>
          滑動極簡，
          <br />
          <span style={{ color: p.accent }}>右滑別上紅籤。</span>
        </div>
        <div style={{ marginTop: 16, fontFamily: FONT_SANS, fontSize: 25, color: p.subInk }}>
          無雜訊和紙排版・直覺左右滑動整理
        </div>
      </div>

      <AndroidFlagshipPhone p={p} width={phoneW} height={phoneH} darkStatusBar={isDark}>
        <div style={{ width: '100%', height: '100%', backgroundColor: p.appBg, padding: '4px 16px 0' }}>
          {/* Collapsing Centered Stamp Bar */}
          <div
            style={{
              height: (isWide ? 44 : 54) - collapseT * 7,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'relative',
              borderBottom: `1px solid ${collapseT > 0.15 ? p.appBorder : 'transparent'}`,
              zIndex: 20,
              backgroundColor: p.appBg,
            }}
          >
            <div style={{ opacity: 1 - collapseT, width: isWide ? 28 : 36, height: isWide ? 28 : 36, borderRadius: 99, border: `2px solid ${p.accent}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Img src={staticFile('companions/sprites/paper-duck.png')} style={{ width: '78%', height: '78%', objectFit: 'contain' }} />
            </div>
            <Img src={staticFile('icon.png')} style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${1 - collapseT * 0.12})`, width: isWide ? 32 : 40, height: isWide ? 32 : 40, borderRadius: 10, border: `1px solid ${p.appBorder}` }} />
            <div style={{ opacity: 1 - collapseT, backgroundColor: p.accent, color: p.accentText, borderRadius: 999, padding: '4px 11px', fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 11.5 : 14 }}>
              + 收連結
            </div>
          </div>

          <div style={{ transform: `translateY(${-scrollY}px)`, paddingTop: 8 }}>
            {/* Underline Tabs + Calm Tags */}
            <div style={{ borderBottom: `1px solid ${p.appBorder}`, display: 'flex', justifyContent: 'space-between', fontFamily: FONT_SANS, fontSize: isWide ? 12.5 : 15.5, marginBottom: 10 }}>
              <div style={{ display: 'flex', gap: 15 }}>
                <span style={{ paddingBottom: 7, color: p.appMuted }}>待整理 0</span>
                <span style={{ paddingBottom: 7, color: p.appInk, fontWeight: 700, borderBottom: `2.5px solid ${p.appInk}` }}>全部 18</span>
                <span style={{ paddingBottom: 7, color: p.appMuted }}>精選 {starred ? 5 : 4}</span>
                <span style={{ paddingBottom: 7, color: p.appMuted }}>歸檔 18</span>
              </div>
              <span style={{ paddingBottom: 7, color: p.accent, fontWeight: 700 }}>✦ 翻舊藏</span>
            </div>

            <div style={{ display: 'flex', gap: 7, marginBottom: 12 }}>
              {['#台北咖啡 6', '#京都散步 4', '#設計靈感 5'].map((t, i) => (
                <span key={t} style={{ padding: '4px 11px', borderRadius: 999, backgroundColor: i === 1 ? p.accent : p.appSurface, color: i === 1 ? p.accentText : p.appSub, fontFamily: FONT_SANS, fontWeight: 600, fontSize: isWide ? 11.5 : 14 }}>
                  {t}
                </span>
              ))}
            </div>

            {/* Swiped Starred Card with Animated Bookmark Ribbon Drop! */}
            <div style={{ position: 'relative', marginBottom: 12 }}>
              {/* Golden Star Swipe Underlay */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 18,
                  backgroundColor: p.starSoft,
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: 20,
                  color: p.star,
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: isWide ? 14 : 17,
                  opacity: Math.min(1, swipeX / 45),
                }}
              >
                ★ 精選藏文
              </div>

              <div
                style={{
                  transform: `translateX(${swipeX}px)`,
                  padding: isWide ? 15 : 19,
                  borderRadius: 18,
                  backgroundColor: p.appCard,
                  border: `1.5px solid ${starred ? p.accent : p.appBorder}`,
                  borderBottom: `2.5px solid ${starred ? p.accent : p.appBorderStrong}`,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {starred && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -1,
                      right: 24,
                      transform: `translateY(${(1 - ribbonDrop) * -26}px)`,
                    }}
                  >
                    <svg width={isWide ? 15 : 18} height={isWide ? 24 : 28} viewBox="0 0 13 20">
                      <polygon points="0,0 13,0 13,20 6.5,15.2 0,20" fill={p.accent} />
                    </svg>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 14.5 : 18, color: p.appInk }}>
                    京都散步手記 · <span style={{ color: p.appMuted, fontWeight: 400, fontSize: isWide ? 12 : 14.5 }}>@kyoto.walk</span>
                  </span>
                  <span style={{ color: starred ? p.star : p.appMuted, fontSize: isWide ? 16 : 20 }}>
                    {starred ? '★' : '☆'}
                  </span>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 13.5 : 17, lineHeight: 1.52, color: p.appInk, marginBottom: 10 }}>
                  整理了鴨川沿線 6 間早晨七點開門的町家咖啡館，完整地圖與公休日直接收好：
                </div>
                <div style={{ height: isWide ? 122 : 158, borderRadius: 12, overflow: 'hidden', marginBottom: 10 }}>
                  <Img src={staticFile('washi-desk-stage.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ backgroundColor: p.appSurface, borderLeft: `3.5px solid ${p.accent}`, borderRadius: 6, padding: '7px 10px', fontFamily: FONT_SERIF, fontSize: isWide ? 12 : 15, color: p.appSub }}>
                  賞楓行程第一站，七點半前不用排隊。
                </div>
              </div>
            </div>

            {/* Extra Card Below */}
            <div style={{ padding: isWide ? 14 : 18, borderRadius: 18, backgroundColor: p.appCard, border: `1px solid ${p.appBorder}`, borderBottom: `2.5px solid ${p.appBorderStrong}` }}>
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 14 : 17.5, color: p.appInk, marginBottom: 5 }}>
                林森設計筆記 · @ui.craft
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 13 : 16.5, lineHeight: 1.5, color: p.appSub }}>
                把常用的開源字體與配色工具整理成清單，做專案隨時翻。
              </div>
            </div>
          </div>
        </div>
      </AndroidFlagshipPhone>
    </AbsoluteFill>
  );
};

/**
 * BAR 5 (512..640f / local 0..128f):
 * Fast Cut 2 — Two-Keystroke Instant Keyword Search ("手" at local 12 = global 524, "沖" at local 26 = global 538)!
 */
const Bar5InstantSearch: React.FC<{
  p: V9Palette;
  aspect: V9Aspect;
  theme: V9ThemeMode;
}> = ({ p, aspect, theme }) => {
  const frame = useCurrentFrame(); // 0..128
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';
  const isDark = theme === 'charcoal';

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 240 } });
  const exit = interpolate(frame, [116, 128], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const typed = frame < 12 ? '' : frame < 26 ? '手' : '手沖';
  const matched = frame >= 34; // global 546..548!
  const matchPop = spring({
    frame: Math.max(0, frame - 34),
    fps,
    config: { damping: 16, stiffness: 250 },
  });

  const phoneW = isWide ? 456 : 584;
  const phoneH = isWide ? 890 : 1120;

  const mark = (word: string) => (
    <span
      style={{
        backgroundColor: matched ? p.matchBg : 'transparent',
        color: matched ? p.matchInk : 'inherit',
        fontWeight: matched ? 700 : 400,
        padding: matched ? '1px 6px' : 0,
        borderRadius: 5,
      }}
    >
      {word}
    </span>
  );

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: isWide ? 'space-between' : 'flex-start',
        padding: isWide ? '0 160px' : '118px 40px 0',
        boxSizing: 'border-box',
        opacity: enter * exit,
      }}
    >
      <div style={{ textAlign: isWide ? 'left' : 'center', marginBottom: isWide ? 0 : 38 }}>
        <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: isWide ? 74 : 62, lineHeight: 1.22, color: p.titleInk }}>
          打個字，
          <br />
          <span style={{ color: p.accent }}>一秒找到。</span>
        </div>
        <div style={{ marginTop: 16, fontFamily: FONT_SANS, fontSize: 25, color: p.subInk }}>
          內文、個人筆記與 @作者同步標出關鍵字
        </div>
      </div>

      <AndroidFlagshipPhone p={p} width={phoneW} height={phoneH} darkStatusBar={isDark}>
        <div style={{ width: '100%', height: '100%', backgroundColor: p.appBg, padding: '10px 16px 0' }}>
          {/* Active Search Bar */}
          <div
            style={{
              padding: isWide ? '11px 16px' : '14px 18px',
              borderRadius: 999,
              backgroundColor: p.appCard,
              border: `2px solid ${p.accent}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: FONT_SANS,
              fontSize: isWide ? 15.5 : 19.5,
              color: p.appInk,
              marginBottom: 14,
            }}
          >
            <span>
              🔍 <strong style={{ color: p.accent }}>{typed}</strong>
              <span style={{ color: p.accent, opacity: frame % 20 < 10 ? 1 : 0 }}>|</span>
            </span>
            <span style={{ fontSize: isWide ? 12 : 14.5, color: p.accent, fontWeight: 700 }}>
              {matched ? '找到 2 篇' : '搜尋中'}
            </span>
          </div>

          <div style={{ opacity: matched ? 0.35 + matchPop * 0.65 : 0.4, transform: `translateY(${(1 - matchPop) * 10}px)` }}>
            {/* Match Card 1 */}
            <div style={{ padding: isWide ? 15 : 19, borderRadius: 18, backgroundColor: p.appCard, border: `1.5px solid ${p.accent}`, borderBottom: `2.5px solid ${p.accent}`, marginBottom: 12 }}>
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 14.5 : 18, color: p.appInk, marginBottom: 6 }}>
                台北巷弄咖啡誌 · @taipei.coffee
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 14 : 17.5, lineHeight: 1.55, color: p.appInk, marginBottom: 10 }}>
                大安區靜巷裡八席{mark('手沖')}吧台，淺焙耶加雪菲花香超乾淨！
              </div>
              <div style={{ backgroundColor: p.appSurface, borderLeft: `3.5px solid ${p.accent}`, borderRadius: 7, padding: '8px 11px', fontFamily: FONT_SERIF, fontSize: isWide ? 12.5 : 15.5, color: p.appSub }}>
                筆記：週末帶朋友來喝這家單品{mark('手沖')}
              </div>
            </div>

            {/* Match Card 2 */}
            <div style={{ padding: isWide ? 15 : 19, borderRadius: 18, backgroundColor: p.appCard, border: `1px solid ${p.appBorder}`, borderBottom: `2.5px solid ${p.appBorderStrong}`, marginBottom: 12 }}>
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 14.5 : 18, color: p.appInk, marginBottom: 6 }}>
                咖啡器具研究所 · @brew.lab
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 14 : 17.5, lineHeight: 1.55, color: p.appInk }}>
                新手在家{mark('手沖')} 90 秒不翻車參數：粉水比 1:15、水溫 91°C。
              </div>
            </div>
          </div>
        </div>
      </AndroidFlagshipPhone>
    </AbsoluteFill>
  );
};

/**
 * BAR 6 (640..768f / local 0..128f):
 * Fast Cut 3 — Colorful Library Index + Light Companion Hop (2.1s crisp glance!)
 */
const Bar6IndexAndCompanions: React.FC<{
  p: V9Palette;
  aspect: V9Aspect;
  theme: V9ThemeMode;
}> = ({ p, aspect, theme }) => {
  const frame = useCurrentFrame(); // 0..128
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';
  const isDark = theme === 'charcoal';

  const enter = spring({ frame, fps, config: { damping: 17, stiffness: 240 } });
  const exit = interpolate(frame, [116, 128], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const hop = Math.abs(Math.sin(Math.min(Math.PI, (frame / 22) * Math.PI))) * 14;

  const phoneW = isWide ? 456 : 584;
  const phoneH = isWide ? 890 : 1120;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: isWide ? 'space-between' : 'flex-start',
        padding: isWide ? '0 160px' : '118px 40px 0',
        boxSizing: 'border-box',
        opacity: enter * exit,
      }}
    >
      <div style={{ textAlign: isWide ? 'left' : 'center', marginBottom: isWide ? 0 : 38 }}>
        <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: isWide ? 68 : 58, lineHeight: 1.24, color: p.titleInk }}>
          主題自動分類，
          <br />
          <span style={{ color: p.accent }}>紙藝夥伴陪讀。</span>
        </div>
        <div style={{ marginTop: 16, fontFamily: FONT_SANS, fontSize: 25, color: p.subInk }}>
          彩色藏書索引・順手集點解鎖 15 款摺紙夥伴
        </div>
      </div>

      <AndroidFlagshipPhone p={p} width={phoneW} height={phoneH} darkStatusBar={isDark}>
        <div style={{ width: '100%', height: '100%', backgroundColor: p.appBg, padding: '14px 16px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12 }}>
            <div>
              <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: isWide ? 24 : 30, color: p.appInk }}>藏書索引</div>
              <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 12 : 15, color: p.appMuted }}>主題標籤與創作者自動歸納</div>
            </div>
            <div style={{ display: 'flex', gap: 4, transform: `translateY(${-hop}px)` }}>
              <Img src={staticFile('companions/sprites/paper-crane.png')} style={{ width: isWide ? 42 : 52, height: isWide ? 42 : 52, objectFit: 'contain' }} />
              <Img src={staticFile('companions/sprites/coffee-shiba.png')} style={{ width: isWide ? 44 : 54, height: isWide ? 44 : 54, objectFit: 'contain' }} />
            </div>
          </div>

          {/* 4-Column Ledger */}
          <div style={{ display: 'flex', padding: isWide ? '11px 6px' : '14px 8px', borderRadius: 16, backgroundColor: p.appCard, border: `1px solid ${p.appBorder}`, marginBottom: 12 }}>
            {[
              { l: '總藏文', v: '128' },
              { l: '紅籤精選', v: '24', hi: true },
              { l: '主題標籤', v: '14' },
              { l: '創作者', v: '36' },
            ].map((s, idx) => (
              <div key={s.l} style={{ flex: 1, textAlign: 'center', borderLeft: idx > 0 ? `1px solid ${p.appBorder}` : 'none' }}>
                <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: isWide ? 19 : 24, color: s.hi ? p.accent : p.appInk }}>{s.v}</div>
                <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 10.5 : 13, color: p.appMuted }}>{s.l}</div>
              </div>
            ))}
          </div>

          {/* Colorful Tag Bars */}
          {[
            { name: '#台北咖啡', count: '34 篇', pct: 94, color: '#C45D3E' },
            { name: '#Ai設計', count: '26 篇', pct: 74, color: '#4E679E' },
            { name: '#京都散步', count: '21 篇', pct: 60, color: '#4F6F52' },
            { name: '#蓋樓文清單', count: '16 篇', pct: 46, color: '#C58624' },
          ].map((t) => (
            <div key={t.name} style={{ padding: isWide ? '11px 14px' : '14px 16px', borderRadius: 15, backgroundColor: p.appCard, border: `1px solid ${p.appBorder}`, marginBottom: 9 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 14 : 17.5, color: p.appInk }}>{t.name}</span>
                <span style={{ fontFamily: FONT_SANS, fontSize: isWide ? 12 : 14.5, color: p.appMuted }}>{t.count}</span>
              </div>
              <div style={{ height: 5, borderRadius: 99, backgroundColor: p.appSurface, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${t.pct * enter}%`, backgroundColor: t.color, borderRadius: 99 }} />
              </div>
            </div>
          ))}
        </div>
      </AndroidFlagshipPhone>
    </AbsoluteFill>
  );
};

/**
 * BARS 7 & 8 (768..1024f / local 0..256f):
 * Official Google Play Store Flagship Finale!
 */
const Bars7And8GooglePlayFinale: React.FC<{ p: V9Palette; aspect: V9Aspect }> = ({
  p,
  aspect,
}) => {
  const frame = useCurrentFrame(); // 0..256
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 200 } });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: isWide ? '0 140px' : '0 68px',
        opacity: pop,
        transform: `scale(${0.92 + pop * 0.08})`,
      }}
    >
      <Img
        src={staticFile('icon.png')}
        style={{
          width: isWide ? 144 : 164,
          height: isWide ? 144 : 164,
          borderRadius: 36,
          border: `1.5px solid ${p.appBorder}`,
          boxShadow: '0 26px 60px rgba(0,0,0,0.3)',
          marginBottom: 22,
        }}
      />

      <BrandWordmarkOnlyJian p={p} fontSize={isWide ? 92 : 98} />

      <div
        style={{
          marginTop: 20,
          marginBottom: 34,
          fontFamily: FONT_SANS,
          fontWeight: 600,
          fontSize: 28,
          color: p.subInk,
          letterSpacing: 3,
        }}
      >
        免登入 ・ 零廣告 ・ 純本機
      </div>

      <GooglePlayBadge scale={isWide ? 1.05 : 1.15} />

      <div
        style={{
          marginTop: 20,
          fontFamily: FONT_SANS,
          fontSize: 21,
          color: p.appMuted,
        }}
      >
        Android 正式上架 ・ 另支援電腦網頁版
      </div>
    </AbsoluteFill>
  );
};

export const V9AndroidFlagshipFilm: React.FC<{
  theme: V9ThemeMode;
  aspect: V9Aspect;
}> = ({ theme, aspect }) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const p = theme === 'washi' ? WASHI_PALETTE : CHARCOAL_PALETTE;
  const audioFile = theme === 'washi' ? 'v9-washi-112bpm.wav' : 'v9-dark-112bpm.wav';

  return (
    <AbsoluteFill style={{ background: p.stageBg, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: -180 + Math.sin(frame / 64) * 45,
          top: -220,
          width: 920,
          height: 920,
          borderRadius: 999,
          background: p.glowA,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -180 - Math.sin(frame / 64) * 35,
          bottom: -240,
          width: 860,
          height: 860,
          borderRadius: 999,
          background: p.glowB,
        }}
      />

      <Audio src={staticFile(audioFile)} volume={0.92} />

      <Sequence from={0} durationInFrames={128}>
        <Bar1BeatHook p={p} aspect={aspect} />
      </Sequence>
      <Sequence from={128} durationInFrames={256}>
        <Bars2And3AndroidShare p={p} aspect={aspect} theme={theme} />
      </Sequence>
      <Sequence from={384} durationInFrames={128}>
        <Bar4ScrollAndSwipeStar p={p} aspect={aspect} theme={theme} />
      </Sequence>
      <Sequence from={512} durationInFrames={128}>
        <Bar5InstantSearch p={p} aspect={aspect} theme={theme} />
      </Sequence>
      <Sequence from={640} durationInFrames={128}>
        <Bar6IndexAndCompanions p={p} aspect={aspect} theme={theme} />
      </Sequence>
      <Sequence from={768} durationInFrames={256}>
        <Bars7And8GooglePlayFinale p={p} aspect={aspect} />
      </Sequence>
    </AbsoluteFill>
  );
};
