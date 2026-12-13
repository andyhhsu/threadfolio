import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';
import { KeynoteStage } from './KeynoteStage';
import { Phone3DRig } from './Phone3DRig';

interface HeroCard3DProps {
  dark: boolean;
  isStarred: boolean;
  ribbonScale: number;
}

const HeroCardSurface: React.FC<HeroCard3DProps> = ({
  dark,
  isStarred,
  ribbonScale,
}) => {
  const cardBg = dark ? '#231F1C' : '#FFFFFF';
  const surface = dark ? '#2E2925' : PALETTE.paperSurface;
  const textPrimary = dark ? PALETTE.darkText : PALETTE.inkPrimary;
  const textSecondary = dark ? PALETTE.darkSub : PALETTE.inkSecondary;
  const accent = dark ? PALETTE.terracottaLight : PALETTE.terracotta;
  const starColor = dark ? '#E2A84B' : PALETTE.amber;

  return (
    <div
      style={{
        backgroundColor: cardBg,
        borderRadius: 30,
        border: `2px solid ${
          isStarred
            ? dark
              ? 'rgba(226, 168, 75, 0.55)'
              : 'rgba(196, 93, 62, 0.45)'
            : dark
              ? PALETTE.darkBorder
              : PALETTE.paperBorder
        }`,
        padding: '24px 26px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Signature Miniature Bookmark Ribbon */}
      {isStarred ? (
        <div
          style={{
            position: 'absolute',
            top: -1,
            right: 36,
            transform: `scaleY(${ribbonScale})`,
            transformOrigin: 'top',
          }}
        >
          <svg width="22" height="34" viewBox="0 0 13 20">
            <polygon points="0,0 13,0 13,20 6.5,15.2 0,20" fill={accent} />
          </svg>
        </div>
      ) : null}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 99,
              backgroundColor: surface,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 22,
              color: accent,
            }}
          >
            台
          </div>
          <div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 22,
                color: textPrimary,
              }}
            >
              台北巷弄咖啡誌
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 17,
                color: textSecondary,
              }}
            >
              @taipei.coffee.notes · 2 小時前
            </div>
          </div>
        </div>
        <span style={{ fontSize: 25, color: isStarred ? starColor : textSecondary }}>
          {isStarred ? '★' : '☆'}
        </span>
      </div>

      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: 21,
          lineHeight: 1.56,
          color: textPrimary,
          marginBottom: 16,
        }}
      >
        大安區靜巷裡八席手沖吧台，下午三點陽光斜射超療癒，布丁微苦焦糖收尾非常平衡。
      </div>

      {/* Editorial Pull-Quote Note */}
      <div
        style={{
          backgroundColor: surface,
          borderLeft: `5px solid ${accent}`,
          borderRadius: 12,
          padding: '12px 18px',
          fontFamily: FONT_SERIF,
          fontSize: 19,
          color: textSecondary,
          marginBottom: 16,
        }}
      >
        週末約朋友去，記得先看公告當日公休時間。
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <span
            style={{
              padding: '6px 16px',
              borderRadius: 999,
              backgroundColor: dark ? '#3D251E' : PALETTE.terracottaSoft,
              color: dark ? '#F09A82' : '#9E4226',
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 17,
            }}
          >
            ● #台北咖啡
          </span>
          <span
            style={{
              padding: '6px 16px',
              borderRadius: 999,
              backgroundColor: dark ? '#223325' : PALETTE.sageSoft,
              color: dark ? '#95BF99' : '#38573B',
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 17,
            }}
          >
            ● #周末散步
          </span>
        </div>
        <span style={{ fontFamily: FONT_SANS, fontSize: 17, color: textSecondary }}>
          Threads ↗
        </span>
      </div>
    </div>
  );
};

export const Act4ParallaxCards: React.FC = () => {
  const frame = useCurrentFrame(); // 0..288 @ 60fps (4.8s)
  const { fps } = useVideoConfig();

  const hudIn = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });

  // Macro camera zooms into top search bar first (frames 0..90), then pulls back & orbits left->right (frames 90..260)
  const pullBack = interpolate(frame, [84, 140], [0, 1], {
    easing: Easing.bezier(0.22, 1, 0.36, 1),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const eclipseOrbit = interpolate(frame, [182, 252], [0, 1], {
    easing: Easing.bezier(0.32, 0, 0.24, 1),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const rotX = interpolate(pullBack, [0, 1], [15, 10]);
  const rotY =
    interpolate(pullBack, [0, 1], [-14, -17]) +
    interpolate(eclipseOrbit, [0, 1], [0, 33]);
  const rotZ = interpolate(eclipseOrbit, [0, 1], [-1.5, 1.8]);
  const camScale = interpolate(pullBack, [0, 1], [1.26, 1.04]);
  const camY = interpolate(pullBack, [0, 1], [160, 36]);

  // Typing "咖" (frame 36 = 13.0s) -> "咖啡" (frame 53 = 13.28s)
  const typedText = frame < 36 ? '' : frame < 53 ? '咖' : '咖啡';
  const showCursor = frame >= 24 && frame < 80;

  // Hero Card lifts out in 3D space at frame 96 (translateZ 0 -> 96px)
  const cardLift = spring({
    frame: frame - 96,
    fps,
    config: { damping: 14, stiffness: 115 },
  });
  const cardZ = interpolate(cardLift, [0, 1], [0, 96]);

  // Right-swipe gesture on the 3D floating card (frames 108 -> 152)
  const swipeX =
    frame < 108
      ? 0
      : frame < 134
        ? interpolate(frame, [108, 132], [0, 108], { extrapolateRight: 'clamp' })
        : interpolate(frame, [134, 152], [108, 0], { extrapolateRight: 'clamp' });

  const isStarred = frame >= 136;
  const ribbonScale = spring({
    frame: frame - 136,
    fps,
    config: { damping: 11, stiffness: 190 },
  });

  // Solar Eclipse wipe from Dark Mode -> Warm Paper Light Mode (frames 188 -> 244)
  const lightRevealPct = interpolate(frame, [188, 244], [0, 100], {
    easing: Easing.bezier(0.25, 0.8, 0.25, 1),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const sheen = interpolate(frame, [0, 288], [0.1, 0.9]);
  const exitOpacity = interpolate(frame, [264, 288], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderBaseScreen = (dark: boolean) => {
    const bg = dark ? PALETTE.darkBg : PALETTE.paperBg;
    const cardBg = dark ? PALETTE.darkCard : '#FFFFFF';
    const surface = dark ? PALETTE.darkSurface : PALETTE.paperSurface;
    const border = dark ? PALETTE.darkBorder : PALETTE.paperBorder;
    const textPrimary = dark ? PALETTE.darkText : PALETTE.inkPrimary;
    const textSecondary = dark ? PALETTE.darkSub : PALETTE.inkSecondary;
    const accent = dark ? PALETTE.terracottaLight : PALETTE.terracotta;

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: bg,
          padding: '22px 26px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Masthead */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Img
              src={staticFile('icon.png')}
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                border: `1px solid ${border}`,
              }}
            />
            <span
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 38,
                color: textPrimary,
              }}
            >
              脆箋
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 20,
                color: textSecondary,
                marginTop: 6,
              }}
            >
              共 28 箋
            </span>
          </div>
          <div
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: surface,
              color: accent,
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 18,
            }}
          >
            {dark ? '暖炭黑夜讀' : '米白紙感'}
          </div>
        </div>

        {/* Glowing Macro Search Capsule */}
        <div
          style={{
            backgroundColor: cardBg,
            border: `2px solid ${typedText ? accent : border}`,
            boxShadow: typedText ? '0 0 26px rgba(224,122,95,0.28)' : 'none',
            borderRadius: 999,
            padding: '15px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 22,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke={accent}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: typedText ? 700 : 400,
                fontSize: 23,
                color: typedText ? textPrimary : textSecondary,
              }}
            >
              {typedText || '搜尋內文、筆記、@作者…'}
              {showCursor ? <span style={{ color: accent }}>|</span> : null}
            </span>
          </div>
          <span style={{ fontSize: 18, color: accent, fontFamily: FONT_SANS, fontWeight: 700 }}>
            只看有筆記
          </span>
        </div>

        {/* Slot Underlay where the 3D Hero Card lifts out from! */}
        <div
          style={{
            height: 334,
            borderRadius: 28,
            backgroundColor:
              swipeX > 8
                ? dark
                  ? '#372E1E'
                  : PALETTE.amberSoft
                : dark
                  ? 'rgba(255,255,255,0.025)'
                  : 'rgba(31,29,26,0.035)',
            border: `1.5px dashed ${border}`,
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 32,
            gap: 12,
          }}
        >
          {swipeX > 8 ? (
            <>
              <span style={{ fontSize: 32, color: '#E2A84B' }}>★</span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 24,
                  color: '#E2A84B',
                }}
              >
                右滑加入精選
              </span>
            </>
          ) : null}
        </div>

        {/* Secondary Background Card */}
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: 28,
            border: `1.5px solid ${border}`,
            padding: '22px 26px',
            opacity: 0.86,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 99,
                backgroundColor: surface,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 20,
                color: accent,
              }}
            >
              焙
            </div>
            <div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 21,
                  color: textPrimary,
                }}
              >
                城南自家烘焙所
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 17, color: textSecondary }}>
                @roastery.south · 3 天前
              </div>
            </div>
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 20,
              lineHeight: 1.54,
              color: textPrimary,
            }}
          >
            淺焙肯亞冰手沖果酸明亮乾淨，吧台有插座很適合帶筆電安靜讀書整個下午…
          </div>
        </div>

        {/* Clean Monochrome Vector Tab Bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 94,
            backgroundColor: dark ? '#26221E' : '#FFFDF9',
            borderTop: `1px solid ${border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
          }}
        >
          {['收藏', '索引', '設定'].map((lbl, idx) => (
            <div
              key={lbl}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 34,
                  borderRadius: 999,
                  backgroundColor:
                    idx === 0
                      ? dark
                        ? '#3A2620'
                        : PALETTE.terracottaSoft
                      : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {idx === 0 ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                  </svg>
                ) : idx === 1 ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
                    <path d="M7 7h.01" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="21" y1="4" x2="14" y2="4" />
                    <line x1="10" y1="4" x2="3" y2="4" />
                    <line x1="21" y1="12" x2="12" y2="12" />
                    <line x1="8" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="20" x2="16" y2="20" />
                    <line x1="12" y1="20" x2="3" y2="20" />
                  </svg>
                )}
              </div>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: idx === 0 ? 700 : 400,
                  fontSize: 16,
                  color: idx === 0 ? accent : textSecondary,
                }}
              >
                {lbl}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // True 3D Floating Hero Card hovering 96px out in front of the screen!
  const floatingHeroCard = (
    <div
      style={{
        position: 'absolute',
        left: 24,
        right: 24,
        top: 246,
        transformStyle: 'preserve-3d',
        transform: `translate3d(${swipeX}px, 0px, ${cardZ}px)`,
      }}
    >
      {/* Deep parallax shadow cast onto the recessed slot */}
      <div
        style={{
          position: 'absolute',
          inset: 10,
          borderRadius: 30,
          backgroundColor: 'rgba(0, 0, 0, 0.52)',
          filter: 'blur(28px)',
          transform: `translateZ(${-cardZ + 4}px) translateY(24px)`,
          opacity: cardLift,
        }}
      />

      {/* Base Dark Hero Card */}
      <HeroCardSurface
        dark={true}
        isStarred={isStarred}
        ribbonScale={ribbonScale}
      />

      {/* Solar Eclipse Wipe to Warm Paper Light Hero Card */}
      {lightRevealPct > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `inset(0 ${100 - lightRevealPct}% 0 0)`,
          }}
        >
          <HeroCardSurface
            dark={false}
            isStarred={true}
            ribbonScale={1}
          />
        </div>
      ) : null}
    </div>
  );

  return (
    <KeynoteStage spotlightIntensity={1.18}>
      <AbsoluteFill
        style={{
          alignItems: 'center',
          opacity: exitOpacity,
        }}
      >
        {/* Top Keynote HUD */}
        <div
          style={{
            marginTop: 92,
            marginBottom: 24,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            zIndex: 30,
            opacity: hudIn,
            transform: `translateY(${interpolate(hudIn, [0, 1], [-24, 0])}px)`,
          }}
        >
          <div
            style={{
              padding: '8px 24px',
              borderRadius: 999,
              background: 'rgba(236, 198, 152, 0.14)',
              border: '1px solid rgba(236, 198, 152, 0.42)',
              marginBottom: 16,
            }}
          >
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 22,
                color: '#F3D8B6',
                letterSpacing: 3,
              }}
            >
              02 · SPATIAL FLOW & DUAL THEME
            </span>
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 64,
              background: 'linear-gradient(180deg, #FFFDF9 0%, #E2D2BC 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: 1.5,
            }}
          >
            毫秒秒搜・右滑精選・日夜雙生
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 28,
              color: 'rgba(216, 206, 192, 0.78)',
              marginTop: 10,
            }}
          >
            點卡片直回 Threads 原文・專屬精選紅書籤標記
          </div>
        </div>

        {/* 3D Phone Rig with Eclipse Theme Morph & Floating 3D Hero Card */}
        <Phone3DRig
          rotateX={rotX}
          rotateY={rotY}
          rotateZ={rotZ}
          scale={camScale}
          translateY={camY}
          screenBg={lightRevealPct > 50 ? PALETTE.paperBg : PALETTE.darkBg}
          darkStatus={lightRevealPct <= 50}
          sheenProgress={sheen}
          popOutLayer={floatingHeroCard}
        >
          {renderBaseScreen(true)}

          {lightRevealPct > 0 ? (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                clipPath: `inset(0 ${100 - lightRevealPct}% 0 0)`,
              }}
            >
              {renderBaseScreen(false)}
            </div>
          ) : null}

          {/* Glowing Golden Eclipse Seam Line */}
          {lightRevealPct > 2 && lightRevealPct < 98 ? (
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${lightRevealPct}%`,
                width: 4,
                backgroundColor: '#FFE3B3',
                boxShadow: '0 0 28px 6px rgba(245, 183, 110, 0.85)',
                zIndex: 35,
              }}
            />
          ) : null}
        </Phone3DRig>
      </AbsoluteFill>
    </KeynoteStage>
  );
};
