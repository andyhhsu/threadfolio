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

export type V8ThemeMode = 'washi' | 'charcoal';
export type V8Aspect = '16x9' | '9x16';

export const V8_TOTAL_FRAMES = 900; // 15.0s @ 60fps — crisp flagship commercial rhythm

interface V8Palette {
  stageBg: string;
  glowA: string;
  glowB: string;
  titleInk: string;
  subInk: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  phoneBezel: string;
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
  matchBg: string;
  matchInk: string;
}

const WASHI_PALETTE: V8Palette = {
  stageBg: 'linear-gradient(155deg, #FCF9F4 0%, #F4EDE1 55%, #E9DFCE 100%)',
  glowA: 'radial-gradient(circle, rgba(255,253,249,0.98) 0%, rgba(196,93,62,0.07) 48%, rgba(250,247,242,0) 74%)',
  glowB: 'radial-gradient(circle, rgba(196,93,62,0.11) 0%, rgba(244,237,225,0) 68%)',
  titleInk: '#1F1D1A',
  subInk: '#665F56',
  accent: '#C45D3E',
  accentSoft: '#F8E9E3',
  accentText: '#FFFDF9',
  phoneBezel: 'linear-gradient(145deg, #2D2A27 0%, #171513 60%, #2B2724 100%)',
  phoneShadow: '0 44px 96px rgba(34, 26, 18, 0.24), 0 10px 26px rgba(34, 26, 18, 0.12)',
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

const CHARCOAL_PALETTE: V8Palette = {
  stageBg: 'radial-gradient(circle at 50% 24%, #241F1B 0%, #151311 54%, #0C0B0A 100%)',
  glowA: 'radial-gradient(circle, rgba(224,122,95,0.20) 0%, rgba(224,122,95,0.05) 42%, rgba(12,11,10,0) 72%)',
  glowB: 'radial-gradient(circle, rgba(196,93,62,0.16) 0%, rgba(12,11,10,0) 68%)',
  titleInk: '#FAF7F2',
  subInk: '#B5ACA0',
  accent: '#E07A5F',
  accentSoft: 'rgba(224,122,95,0.18)',
  accentText: '#141210',
  phoneBezel: 'linear-gradient(145deg, #4B453F 0%, #23201D 52%, #3D3732 100%)',
  phoneShadow: '0 48px 110px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255,255,255,0.08)',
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
  matchBg: 'rgba(224,122,95,0.28)',
  matchInk: '#FFAE96',
};

/** Brand Wordmark: ONLY annotates 「箋」 with delicate ㄐㄧㄢ (never 脆!) */
const BrandWordmarkOnlyJian: React.FC<{
  p: V8Palette;
  fontSize: number;
}> = ({ p, fontSize }) => (
  <div style={{ display: 'inline-flex', alignItems: 'flex-end', gap: Math.round(fontSize * 0.14) }}>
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
        position: 'relative',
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

/** Translucent glass fingertip touch cursor with expanding tap ripple */
const TouchCursor: React.FC<{
  x: number;
  y: number;
  visible: boolean;
  tapProgress: number; // 0 = idle, 0..1 = tap ripple
  accent: string;
}> = ({ x, y, visible, tapProgress, accent }) => {
  if (!visible) return null;
  const pressing = tapProgress > 0 && tapProgress < 0.45;
  const ringScale = 1 + tapProgress * 1.35;
  const ringOpacity = tapProgress > 0 ? Math.max(0, 1 - tapProgress) * 0.85 : 0;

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
            width: 56,
            height: 56,
            borderRadius: 99,
            border: `3px solid ${accent}`,
            transform: `translate(-50%, -50%) scale(${ringScale})`,
            opacity: ringOpacity,
          }}
        />
      )}
      <div
        style={{
          width: 46,
          height: 46,
          borderRadius: 99,
          backgroundColor: 'rgba(255, 255, 255, 0.34)',
          border: `2.5px solid ${accent}`,
          boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: 99,
            backgroundColor: accent,
          }}
        />
      </div>
    </div>
  );
};

/** Crisp Hardware Phone Shell */
const CinemaPhone: React.FC<{
  p: V8Palette;
  width: number;
  height: number;
  children: React.ReactNode;
}> = ({ p, width, height, children }) => (
  <div
    style={{
      width,
      height,
      borderRadius: Math.round(width * 0.11),
      background: p.phoneBezel,
      padding: Math.round(width * 0.024),
      boxShadow: p.phoneShadow,
      boxSizing: 'border-box',
      position: 'relative',
    }}
  >
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: Math.round(width * 0.088),
        backgroundColor: p.appBg,
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Dynamic camera pill */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: '50%',
          transform: 'translateX(-50%)',
          width: Math.round(width * 0.22),
          height: Math.round(width * 0.044),
          borderRadius: 999,
          backgroundColor: '#0E0D0C',
          zIndex: 45,
        }}
      />
      {children}
    </div>
  </div>
);

/** ACT 1 (0..115f): Pure Kinetic Hook -> Brand Stamp & 脆箋 (only 箋 gets ㄐㄧㄢ) */
const Act1HookAndBrand: React.FC<{ p: V8Palette; aspect: V8Aspect }> = ({ p, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hookIn = spring({ frame, fps, config: { damping: 18, stiffness: 210 } });
  const hookOut = interpolate(frame, [44, 58], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const brandIn = spring({
    frame: Math.max(0, frame - 54),
    fps,
    config: { damping: 16, stiffness: 190 },
  });
  const actFadeOut = interpolate(frame, [100, 115], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isWide = aspect === '16x9';

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: actFadeOut,
      }}
    >
      {/* Pure Minimal Hook */}
      <div
        style={{
          position: 'absolute',
          textAlign: 'center',
          padding: isWide ? '0 160px' : '0 80px',
          opacity: hookIn * hookOut,
          transform: `translateY(${(1 - hookIn) * 36 - (1 - hookOut) * 26}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: isWide ? 82 : 70,
            lineHeight: 1.32,
            color: p.titleInk,
            letterSpacing: 1.5,
          }}
        >
          Threads 珍藏滑不到？
        </div>
      </div>

      {/* Brand Stamp Reveal */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: brandIn,
          transform: `scale(${0.88 + brandIn * 0.12})`,
        }}
      >
        <Img
          src={staticFile('icon.png')}
          style={{
            width: isWide ? 148 : 164,
            height: isWide ? 148 : 164,
            borderRadius: 38,
            border: `1.5px solid ${p.appBorder}`,
            boxShadow: '0 24px 56px rgba(0,0,0,0.22)',
            marginBottom: 28,
          }}
        />
        <BrandWordmarkOnlyJian p={p} fontSize={isWide ? 96 : 104} />
        <div
          style={{
            marginTop: 18,
            fontFamily: FONT_SANS,
            fontWeight: 600,
            fontSize: isWide ? 28 : 30,
            color: p.subInk,
            letterSpacing: 2,
          }}
        >
          Threads 私人文章書庫
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** ACT 2 (115..395f / 280f): 150% Macro Push-In — Threads Share -> 5s Quick-Save Auto-Archive */
const Act2MacroShareFlow: React.FC<{ p: V8Palette; aspect: V8Aspect; theme: V8ThemeMode }> = ({
  p,
  aspect,
  theme,
}) => {
  const frame = useCurrentFrame(); // 0..280
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';
  const isDark = theme === 'charcoal';

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 170 } });
  const exit = interpolate(frame, [262, 280], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Timeline inside Act 2 (280f = 4.67s):
  // 0..55f:   Threads post -> fingertip glides to "分享" and taps at f=42
  // 55..130f: Android Share Sheet pops up -> fingertip glides to "脆箋" and taps at f=105
  // 130..280f: Instant switch into 《脆箋》 -> 5s Quick-Save Bar rises -> fingertip taps "#台北咖啡" at f=195 -> Sage "✓ 已歸入書庫"!
  const sheetIn = spring({
    frame: Math.max(0, frame - 52),
    fps,
    config: { damping: 17, stiffness: 210 },
  });
  const appSwitch = spring({
    frame: Math.max(0, frame - 122),
    fps,
    config: { damping: 18, stiffness: 190 },
  });
  const barIn = spring({
    frame: Math.max(0, frame - 138),
    fps,
    config: { damping: 16, stiffness: 210 },
  });
  const tagged = frame >= 198;

  // Gentle hardware camera motion (keeps 9:16 vertical phone 100% clear of the top headline!)
  const camScale = isWide
    ? interpolate(
        frame,
        [0, 55, 118, 145, 225, 280],
        [1.02, 1.12, 1.16, 1.08, 1.16, 1.06],
        { easing: Easing.inOut(Easing.cubic), extrapolateRight: 'clamp' }
      )
    : interpolate(
        frame,
        [0, 55, 118, 145, 225, 280],
        [0.98, 1.04, 1.06, 1.02, 1.06, 1.0],
        { easing: Easing.inOut(Easing.cubic), extrapolateRight: 'clamp' }
      );
  const camShiftY = isWide
    ? interpolate(
        frame,
        [0, 55, 118, 155, 225, 280],
        [12, 30, -56, -34, -54, -18],
        { easing: Easing.inOut(Easing.cubic), extrapolateRight: 'clamp' }
      )
    : interpolate(
        frame,
        [0, 55, 118, 155, 225, 280],
        [16, 26, 8, 14, 6, 16],
        { easing: Easing.inOut(Easing.cubic), extrapolateRight: 'clamp' }
      );

  // Fingertip cursor coordinates inside the phone viewport
  const phoneW = isWide ? 470 : 590;
  const phoneH = isWide ? 900 : 1120;

  let cursorX = phoneW * 0.52;
  let cursorY = phoneH * 0.44;
  let tapProgress = 0;

  if (frame < 54) {
    // Move to Threads share icon
    const t = interpolate(frame, [10, 38], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
    cursorX = interpolate(t, [0, 1], [phoneW * 0.72, phoneW * 0.44]);
    cursorY = interpolate(t, [0, 1], [phoneH * 0.56, phoneH * 0.37]);
    if (frame >= 39) tapProgress = interpolate(frame, [39, 54], [0, 1], { extrapolateRight: 'clamp' });
  } else if (frame < 124) {
    // Move to 《脆箋》 icon in share sheet
    const t = interpolate(frame, [62, 98], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
    cursorX = interpolate(t, [0, 1], [phoneW * 0.44, phoneW * 0.38]);
    cursorY = interpolate(t, [0, 1], [phoneH * 0.44, phoneH * 0.79]);
    if (frame >= 100) tapProgress = interpolate(frame, [100, 120], [0, 1], { extrapolateRight: 'clamp' });
  } else {
    // Move to #台北咖啡 tag in 5s quick-save bar
    const t = interpolate(frame, [152, 188], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
    cursorX = interpolate(t, [0, 1], [phoneW * 0.54, phoneW * 0.24]);
    cursorY = interpolate(t, [0, 1], [phoneH * 0.70, phoneH * 0.88]);
    if (frame >= 192) tapProgress = interpolate(frame, [192, 220], [0, 1], { extrapolateRight: 'clamp' });
  }

  const cursorVisible = frame >= 8 && frame <= 238;
  const barProgress = tagged
    ? interpolate(frame, [198, 275], [100, 20], { extrapolateRight: 'clamp' })
    : interpolate(frame, [138, 198], [100, 60], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const phoneNode = (
    <div
      style={{
        transform: `scale(${camScale}) translateY(${camShiftY}px)`,
        transformOrigin: 'center center',
      }}
    >
      <CinemaPhone p={p} width={phoneW} height={phoneH}>
        {/* Layer A: Threads Post + Share Sheet */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: isDark ? '#101010' : '#FFFFFF',
            padding: `${Math.round(phoneH * 0.068)}px ${Math.round(phoneW * 0.05)}px 20px`,
            opacity: 1 - appSwitch,
            transform: `scale(${1 - appSwitch * 0.05})`,
          }}
        >
          <div
            style={{
              textAlign: 'center',
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: isWide ? 19 : 24,
              color: isDark ? '#F5F5F5' : '#111111',
              paddingBottom: 14,
              borderBottom: `1px solid ${isDark ? '#262626' : '#EFEFEF'}`,
              marginBottom: 18,
            }}
          >
            Threads
          </div>

          <div style={{ display: 'flex', gap: 14 }}>
            <div
              style={{
                width: isWide ? 40 : 52,
                height: isWide ? 40 : 52,
                borderRadius: 99,
                backgroundColor: p.appSurface,
                color: p.accent,
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: isWide ? 18 : 22,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              台
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 16 : 20, color: isDark ? '#F5F5F5' : '#141414' }}>
                taipei.coffee.notes <span style={{ color: '#888', fontWeight: 400 }}>· 1h</span>
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 16.5 : 21,
                  lineHeight: 1.56,
                  color: isDark ? '#E8E6E3' : '#1E1E1E',
                  marginTop: 8,
                }}
              >
                大安區靜巷裡八席手沖吧台，下午陽光斜射超療癒，微苦焦糖布丁收尾超平衡。
              </div>
              <div
                style={{
                  marginTop: 18,
                  display: 'flex',
                  gap: 24,
                  fontSize: isWide ? 16 : 20,
                  color: isDark ? '#AAA' : '#555',
                }}
              >
                <span>♡ 1.4K</span>
                <span>💬 68</span>
                <span
                  style={{
                    color: frame >= 36 ? p.accent : isDark ? '#AAA' : '#555',
                    fontWeight: frame >= 36 ? 700 : 400,
                  }}
                >
                  ✈ 分享
                </span>
              </div>
            </div>
          </div>

          {/* Native Share Sheet */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: isDark ? '#1D1C1B' : '#F6F3EE',
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: '18px 20px 38px',
              boxShadow: '0 -16px 40px rgba(0,0,0,0.24)',
              transform: `translateY(${(1 - sheetIn) * 320}px)`,
            }}
          >
            <div style={{ width: 42, height: 4.5, borderRadius: 99, backgroundColor: isDark ? '#444' : '#CCC', margin: '0 auto 16px' }} />
            <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 14 : 18, color: p.appMuted, marginBottom: 16 }}>
              分享至應用程式
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
              {[
                { name: 'LINE', highlight: false },
                { name: '脆箋', highlight: true },
                { name: '複製連結', highlight: false },
                { name: '備忘錄', highlight: false },
              ].map((item) => (
                <div
                  key={item.name}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    transform: item.highlight && frame >= 100 && frame < 120 ? 'scale(0.88)' : 'scale(1)',
                  }}
                >
                  <div
                    style={{
                      width: isWide ? 60 : 76,
                      height: isWide ? 60 : 76,
                      borderRadius: 18,
                      backgroundColor: item.highlight ? '#FAF7F2' : p.appSurface,
                      border: item.highlight ? `2.5px solid ${p.accent}` : `1px solid ${p.appBorder}`,
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: item.highlight ? '0 10px 24px rgba(196,93,62,0.34)' : 'none',
                    }}
                  >
                    {item.highlight ? (
                      <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 13 : 16, color: p.appMuted }}>
                        {item.name.slice(0, 2)}
                      </span>
                    )}
                  </div>
                  <span
                    style={{
                      fontFamily: FONT_SANS,
                      fontWeight: item.highlight ? 700 : 500,
                      fontSize: isWide ? 13 : 16,
                      color: item.highlight ? p.accent : p.appSub,
                    }}
                  >
                    {item.name}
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
            paddingTop: Math.round(phoneH * 0.055),
          }}
        >
          {/* Centered Stamp Top Bar */}
          <div
            style={{
              height: isWide ? 50 : 62,
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'relative',
            }}
          >
            <div
              style={{
                width: isWide ? 32 : 40,
                height: isWide ? 32 : 40,
                borderRadius: 99,
                border: `2px solid ${p.accent}`,
                backgroundColor: p.appCard,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <Img src={staticFile('companions/sprites/paper-duck.png')} style={{ width: '78%', height: '78%', objectFit: 'contain' }} />
            </div>
            <Img
              src={staticFile('icon.png')}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: isWide ? 36 : 44,
                height: isWide ? 36 : 44,
                borderRadius: 11,
                border: `1px solid ${p.appBorder}`,
              }}
            />
            <div
              style={{
                backgroundColor: p.accent,
                color: p.accentText,
                borderRadius: 999,
                padding: isWide ? '5px 12px' : '7px 15px',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: isWide ? 12.5 : 15,
              }}
            >
              + 收連結
            </div>
          </div>

          {/* Saved Card */}
          <div
            style={{
              margin: '14px 18px',
              padding: isWide ? 16 : 22,
              borderRadius: 20,
              backgroundColor: p.appCard,
              border: `1.5px solid ${tagged ? p.sage : p.appBorder}`,
              borderBottom: `3px solid ${tagged ? p.sage : p.appBorderStrong}`,
            }}
          >
            <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 15 : 19, color: p.appInk, marginBottom: 6 }}>
              台北巷弄咖啡誌 · <span style={{ color: p.appMuted, fontWeight: 400, fontSize: isWide ? 12.5 : 15 }}>剛剛</span>
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 14.5 : 18.5, lineHeight: 1.56, color: p.appInk, marginBottom: 12 }}>
              大安區靜巷裡八席手沖吧台，下午陽光斜射超療癒，微苦焦糖布丁收尾超平衡。
            </div>
            <span
              style={{
                padding: '4px 12px',
                borderRadius: 999,
                backgroundColor: tagged ? p.appSurface : 'transparent',
                border: tagged ? '1px solid transparent' : `1px dashed ${p.appBorderStrong}`,
                fontFamily: FONT_SANS,
                fontSize: isWide ? 12.5 : 15,
                fontWeight: 600,
                color: p.appSub,
              }}
            >
              {tagged ? '#台北咖啡' : '+ 標籤'}
            </span>
          </div>

          {/* 5s Quick-Save Bar */}
          <div
            style={{
              position: 'absolute',
              left: 16,
              right: 16,
              bottom: isWide ? 30 : 44,
              borderRadius: 22,
              backgroundColor: p.appCard,
              border: `1.5px solid ${p.appBorderStrong}`,
              boxShadow: '0 22px 48px rgba(0,0,0,0.28)',
              overflow: 'hidden',
              transform: `translateY(${(1 - barIn) * 200}px)`,
            }}
          >
            <div style={{ height: 4.5, backgroundColor: p.appSurface }}>
              <div style={{ height: '100%', width: `${barProgress}%`, backgroundColor: tagged ? p.sage : p.accent }} />
            </div>
            <div style={{ padding: isWide ? '14px 16px' : '18px 20px' }}>
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 15.5 : 19.5, color: p.appInk, marginBottom: 3 }}>
                {tagged ? '✓ 已貼標並歸入書庫' : '已秒存至待整理'}
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 12 : 15, color: p.appMuted, marginBottom: 12 }}>
                {tagged ? '不打斷瀏覽，繼續滑 Threads' : '輕點下方標籤立即歸檔'}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { label: '#台北咖啡', active: tagged },
                  { label: '#Ai設計', active: false },
                  { label: '#周末散步', active: false },
                ].map((tag) => (
                  <span
                    key={tag.label}
                    style={{
                      padding: isWide ? '6px 12px' : '8px 15px',
                      borderRadius: 999,
                      backgroundColor: tag.active ? p.accent : p.appSurface,
                      color: tag.active ? p.accentText : p.appSub,
                      fontFamily: FONT_SANS,
                      fontWeight: tag.active ? 700 : 600,
                      fontSize: isWide ? 13 : 16,
                    }}
                  >
                    {tag.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <TouchCursor
          x={cursorX}
          y={cursorY}
          visible={cursorVisible}
          tapProgress={tapProgress}
          accent={p.accent}
        />
      </CinemaPhone>
    </div>
  );

  // Ultra-minimal single short headline (ZERO PPT bullets!)
  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: isWide ? 'space-between' : 'flex-start',
        padding: isWide ? '0 170px' : '136px 40px 0',
        boxSizing: 'border-box',
        opacity: enter * exit,
      }}
    >
      <div
        style={{
          textAlign: isWide ? 'left' : 'center',
          marginBottom: isWide ? 0 : 48,
          zIndex: 10,
          transform: `translateY(${(1 - enter) * 28}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: isWide ? 78 : 66,
            lineHeight: 1.2,
            color: p.titleInk,
            letterSpacing: 1.5,
          }}
        >
          按分享，
          <br />
          就收好。
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: FONT_SANS,
            fontSize: isWide ? 26 : 26,
            color: p.subInk,
          }}
        >
          5 秒貼標自動歸檔
        </div>
      </div>

      <div style={{ transform: `translateY(${(1 - enter) * 40}px)` }}>
        {phoneNode}
      </div>
    </AbsoluteFill>
  );
};

/** ACT 3 (395..645f / 250f): Fluid Scroll + Collapsing Stamp + 1-Second Keyword Search */
const Act3FluidScrollAndSearch: React.FC<{ p: V8Palette; aspect: V8Aspect }> = ({
  p,
  aspect,
}) => {
  const frame = useCurrentFrame(); // 0..250
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 175 } });
  const exit = interpolate(frame, [232, 250], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 0..95f: smooth scroll down collapsing side buttons -> 95..125f tap stamp back to top -> 125..250f type "手沖" instant match!
  const scrollDown = interpolate(frame, [10, 82], [0, 145], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const returnSpring = spring({
    frame: Math.max(0, frame - 95),
    fps,
    config: { damping: 18, stiffness: 200 },
  });
  const scrollY = frame < 95 ? scrollDown : scrollDown * (1 - returnSpring);
  const collapseT = interpolate(scrollY, [12, 80], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const typingMode = frame >= 122;
  const typedLen = Math.min(2, Math.floor(Math.max(0, frame - 126) / 14));
  const query = '手沖'.slice(0, typedLen);
  const resultsIn = spring({
    frame: Math.max(0, frame - 152),
    fps,
    config: { damping: 17, stiffness: 200 },
  });

  const camScale = isWide
    ? interpolate(frame, [0, 90, 140, 220], [1.04, 1.1, 1.16, 1.1], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateRight: 'clamp',
      })
    : interpolate(frame, [0, 90, 140, 220], [0.98, 1.03, 1.05, 1.02], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateRight: 'clamp',
      });
  const camY = isWide
    ? interpolate(frame, [0, 90, 140, 220], [10, 32, 48, 30], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateRight: 'clamp',
      })
    : interpolate(frame, [0, 90, 140, 220], [18, 28, 36, 26], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateRight: 'clamp',
      });

  const phoneW = isWide ? 470 : 590;
  const phoneH = isWide ? 900 : 1120;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: isWide ? 'space-between' : 'flex-start',
        padding: isWide ? '0 170px' : '136px 40px 0',
        boxSizing: 'border-box',
        opacity: enter * exit,
      }}
    >
      <div
        style={{
          textAlign: isWide ? 'left' : 'center',
          marginBottom: isWide ? 0 : 48,
          zIndex: 10,
          transform: `translateY(${(1 - enter) * 28}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: isWide ? 78 : 66,
            lineHeight: 1.2,
            color: p.titleInk,
            letterSpacing: 1.5,
          }}
        >
          {typingMode ? (
            <>
              打個字，
              <br />
              秒找到。
            </>
          ) : (
            <>
              滑起來，
              <br />
              就是乾淨。
            </>
          )}
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: FONT_SANS,
            fontSize: 26,
            color: p.subInk,
          }}
        >
          {typingMode ? '內文、筆記與作者直接標出關鍵字' : '動態極簡頂欄・底線分頁與和紙標籤'}
        </div>
      </div>

      <div style={{ transform: `scale(${camScale}) translateY(${camY}px)` }}>
        <CinemaPhone p={p} width={phoneW} height={phoneH}>
          <div style={{ width: '100%', height: '100%', backgroundColor: p.appBg, paddingTop: Math.round(phoneH * 0.052) }}>
            {/* Dynamic Collapsing Top Header */}
            <div
              style={{
                height: (isWide ? 48 : 58) - collapseT * 8,
                padding: '0 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                position: 'relative',
                zIndex: 20,
                backgroundColor: p.appBg,
                borderBottom: `1px solid ${collapseT > 0.1 ? p.appBorder : 'transparent'}`,
              }}
            >
              <div
                style={{
                  opacity: 1 - collapseT,
                  transform: `translateX(${-collapseT * 10}px)`,
                  width: isWide ? 30 : 38,
                  height: isWide ? 30 : 38,
                  borderRadius: 99,
                  border: `2px solid ${p.accent}`,
                  backgroundColor: p.appCard,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <Img src={staticFile('companions/sprites/paper-duck.png')} style={{ width: '78%', height: '78%', objectFit: 'contain' }} />
              </div>

              <Img
                src={staticFile('icon.png')}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) scale(${1 - collapseT * 0.14})`,
                  width: isWide ? 34 : 42,
                  height: isWide ? 34 : 42,
                  borderRadius: 10,
                  border: `1px solid ${p.appBorder}`,
                }}
              />

              <div
                style={{
                  opacity: 1 - collapseT,
                  transform: `translateX(${collapseT * 10}px)`,
                  backgroundColor: p.accent,
                  color: p.accentText,
                  borderRadius: 999,
                  padding: isWide ? '5px 11px' : '6px 14px',
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: isWide ? 12 : 14.5,
                }}
              >
                + 收連結
              </div>
            </div>

            {/* Scrolling Feed + Live Search */}
            <div style={{ transform: `translateY(${-scrollY}px)`, padding: '10px 18px 0' }}>
              {/* Search bar */}
              <div
                style={{
                  padding: isWide ? '10px 15px' : '13px 18px',
                  borderRadius: 999,
                  backgroundColor: p.appCard,
                  border: `2px solid ${typingMode ? p.accent : p.appBorder}`,
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 14 : 18,
                  color: typingMode ? p.appInk : p.appMuted,
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
              >
                <span>
                  🔍{' '}
                  {typingMode ? (
                    <>
                      <strong style={{ color: p.accent }}>{query}</strong>
                      <span style={{ color: p.accent, opacity: frame % 24 < 12 ? 1 : 0 }}>|</span>
                    </>
                  ) : (
                    '搜尋貼文、筆記、@作者或 #標籤'
                  )}
                </span>
                <span style={{ fontSize: isWide ? 12 : 15, color: p.appMuted }}>⇅</span>
              </div>

              {/* Underline Tabs */}
              <div
                style={{
                  borderBottom: `1px solid ${p.appBorder}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 13 : 16.5,
                  marginBottom: 12,
                }}
              >
                <div style={{ display: 'flex', gap: 16 }}>
                  <span style={{ paddingBottom: 8, color: p.appMuted }}>待整理 0</span>
                  <span style={{ paddingBottom: 8, color: p.appInk, fontWeight: 700, borderBottom: `2.5px solid ${p.appInk}` }}>
                    全部 12
                  </span>
                  <span style={{ paddingBottom: 8, color: p.appMuted }}>精選 3</span>
                  <span style={{ paddingBottom: 8, color: p.appMuted }}>歸檔 12</span>
                </div>
                <span style={{ paddingBottom: 8, color: p.accent, fontWeight: 700 }}>✦ 翻舊藏</span>
              </div>

              {/* Cards */}
              <div style={{ opacity: typingMode ? resultsIn : 1 }}>
                <div
                  style={{
                    padding: isWide ? 15 : 20,
                    borderRadius: 18,
                    backgroundColor: p.appCard,
                    border: `1px solid ${p.appBorder}`,
                    borderBottom: `2.5px solid ${p.appBorderStrong}`,
                    marginBottom: 12,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 14.5 : 18, color: p.appInk, marginBottom: 6 }}>
                    台北巷弄咖啡誌 · <span style={{ color: p.appMuted, fontWeight: 400, fontSize: isWide ? 12 : 15 }}>@taipei.coffee</span>
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 14 : 17.5, lineHeight: 1.56, color: p.appInk, marginBottom: 10 }}>
                    大安區靜巷裡八席
                    <span
                      style={{
                        backgroundColor: typingMode && typedLen >= 2 ? p.matchBg : 'transparent',
                        color: typingMode && typedLen >= 2 ? p.matchInk : p.appInk,
                        fontWeight: typingMode && typedLen >= 2 ? 700 : 400,
                        padding: typingMode && typedLen >= 2 ? '1px 5px' : 0,
                        borderRadius: 5,
                      }}
                    >
                      手沖
                    </span>
                    吧台，焦糖布丁收尾非常平衡。
                  </div>
                  <div
                    style={{
                      backgroundColor: p.appSurface,
                      borderLeft: `3.5px solid ${p.accent}`,
                      borderRadius: 8,
                      padding: '8px 11px',
                      fontFamily: FONT_SERIF,
                      fontSize: isWide ? 12.5 : 15.5,
                      color: p.appSub,
                    }}
                  >
                    週末約朋友去喝單品
                    <span
                      style={{
                        backgroundColor: typingMode && typedLen >= 2 ? p.matchBg : 'transparent',
                        color: typingMode && typedLen >= 2 ? p.matchInk : p.appSub,
                        fontWeight: typingMode && typedLen >= 2 ? 700 : 400,
                        padding: typingMode && typedLen >= 2 ? '0 4px' : 0,
                        borderRadius: 4,
                      }}
                    >
                      手沖
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    padding: isWide ? 15 : 20,
                    borderRadius: 18,
                    backgroundColor: p.appCard,
                    border: `1px solid ${p.appBorder}`,
                    borderBottom: `2.5px solid ${p.appBorderStrong}`,
                    marginBottom: 12,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 14.5 : 18, color: p.appInk, marginBottom: 6 }}>
                    咖啡器具研究所 · <span style={{ color: p.appMuted, fontWeight: 400, fontSize: isWide ? 12 : 15 }}>@brew.lab</span>
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 14 : 17.5, lineHeight: 1.56, color: p.appInk }}>
                    新手在家
                    <span
                      style={{
                        backgroundColor: typingMode && typedLen >= 2 ? p.matchBg : 'transparent',
                        color: typingMode && typedLen >= 2 ? p.matchInk : p.appInk,
                        fontWeight: typingMode && typedLen >= 2 ? 700 : 400,
                        padding: typingMode && typedLen >= 2 ? '1px 5px' : 0,
                        borderRadius: 5,
                      }}
                    >
                      手沖
                    </span>
                    90 秒參數：粉水比 1:15、水溫 91°C 三段注水。
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CinemaPhone>
      </div>
    </AbsoluteFill>
  );
};

/** ACT 4 (645..770f / 125f): Gentle, Subtle Companion Touch — Light & Charming */
const Act4SubtleCompanions: React.FC<{ p: V8Palette; aspect: V8Aspect }> = ({ p, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 17, stiffness: 180 } });
  const exit = interpolate(frame, [108, 125], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isWide = aspect === '16x9';
  const floatY = Math.sin(frame / 14) * 6;

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isWide ? '0 180px' : '0 76px',
        textAlign: 'center',
        opacity: enter * exit,
        transform: `translateY(${(1 - enter) * 24}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: isWide ? 36 : 24,
          marginBottom: 34,
          transform: `translateY(${floatY}px)`,
        }}
      >
        <Img
          src={staticFile('companions/sprites/paper-crane.png')}
          style={{ width: isWide ? 148 : 136, height: isWide ? 148 : 136, objectFit: 'contain' }}
        />
        <Img
          src={staticFile('companions/sprites/coffee-shiba.png')}
          style={{ width: isWide ? 168 : 154, height: isWide ? 168 : 154, objectFit: 'contain' }}
        />
        <Img
          src={staticFile('companions/sprites/glasses-fox.png')}
          style={{ width: isWide ? 148 : 136, height: isWide ? 148 : 136, objectFit: 'contain' }}
        />
      </div>

      <div
        style={{
          fontFamily: FONT_SERIF,
          fontWeight: 700,
          fontSize: isWide ? 62 : 54,
          lineHeight: 1.28,
          color: p.titleInk,
          marginBottom: 14,
        }}
      >
        順手整理，解鎖紙藝小夥伴。
      </div>
      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: isWide ? 26 : 26,
          color: p.subInk,
        }}
      >
        15 款手工摺紙夥伴安靜陪讀（可隨時關閉）
      </div>
    </AbsoluteFill>
  );
};

/** ACT 5 (770..900f / 130f): Clean Flagship Finale */
const Act5Finale: React.FC<{ p: V8Palette; aspect: V8Aspect }> = ({ p, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 175 } });
  const isWide = aspect === '16x9';

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: isWide ? '0 140px' : '0 72px',
        opacity: pop,
        transform: `scale(${0.92 + pop * 0.08})`,
      }}
    >
      <Img
        src={staticFile('icon.png')}
        style={{
          width: isWide ? 148 : 164,
          height: isWide ? 148 : 164,
          borderRadius: 36,
          border: `1.5px solid ${p.appBorder}`,
          boxShadow: '0 26px 60px rgba(0,0,0,0.28)',
          marginBottom: 24,
        }}
      />
      <BrandWordmarkOnlyJian p={p} fontSize={isWide ? 90 : 96} />

      <div
        style={{
          marginTop: 22,
          marginBottom: 34,
          fontFamily: FONT_SANS,
          fontWeight: 600,
          fontSize: isWide ? 28 : 28,
          color: p.subInk,
          letterSpacing: 3,
        }}
      >
        免登入 ・ 零廣告 ・ 純本機
      </div>

      <div
        style={{
          padding: isWide ? '16px 40px' : '18px 38px',
          borderRadius: 999,
          backgroundColor: p.accent,
          color: p.accentText,
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize: isWide ? 25 : 26,
          boxShadow: '0 16px 36px rgba(196,93,62,0.34)',
        }}
      >
        {isWide ? 'Google Play 免費下載 ｜ 支援電腦與 iPhone 網頁版' : 'Google Play 免費下載 ｜ 網頁版免裝即用'}
      </div>
    </AbsoluteFill>
  );
};

export const V8CinemaFilm: React.FC<{
  theme: V8ThemeMode;
  aspect: V8Aspect;
}> = ({ theme, aspect }) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const p = theme === 'washi' ? WASHI_PALETTE : CHARCOAL_PALETTE;
  const audioFile = theme === 'washi' ? 'v5a-cinema-audio.wav' : 'v5b-beat-audio.wav';
  const audioVol = interpolate(
    frame,
    [0, 15, V8_TOTAL_FRAMES - 35, V8_TOTAL_FRAMES],
    [0, 0.72, 0.72, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ background: p.stageBg, overflow: 'hidden' }}>
      {/* Ambient studio light */}
      <div
        style={{
          position: 'absolute',
          left: -180 + Math.sin(frame / 70) * 45,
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
          right: -180 - Math.sin(frame / 70) * 35,
          bottom: -240,
          width: 860,
          height: 860,
          borderRadius: 999,
          background: p.glowB,
        }}
      />

      <Audio src={staticFile(audioFile)} volume={audioVol} />

      <Sequence from={0} durationInFrames={115}>
        <Act1HookAndBrand p={p} aspect={aspect} />
      </Sequence>
      <Sequence from={115} durationInFrames={280}>
        <Act2MacroShareFlow p={p} aspect={aspect} theme={theme} />
      </Sequence>
      <Sequence from={395} durationInFrames={250}>
        <Act3FluidScrollAndSearch p={p} aspect={aspect} />
      </Sequence>
      <Sequence from={645} durationInFrames={125}>
        <Act4SubtleCompanions p={p} aspect={aspect} />
      </Sequence>
      <Sequence from={770} durationInFrames={130}>
        <Act5Finale p={p} aspect={aspect} />
      </Sequence>
    </AbsoluteFill>
  );
};
