import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PhoneFrame } from '../components/PhoneFrame';
import { FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';

interface FeedVisualProps {
  dark: boolean;
  typedText: string;
  showCursor: boolean;
  swipeX: number;
  isStarred: boolean;
  ribbonScale: number;
}

const CuijianFeedMock: React.FC<FeedVisualProps> = ({
  dark,
  typedText,
  showCursor,
  swipeX,
  isStarred,
  ribbonScale,
}) => {
  const bg = dark ? PALETTE.darkBg : PALETTE.paperBg;
  const cardBg = dark ? PALETTE.darkCard : '#FFFFFF';
  const surface = dark ? PALETTE.darkSurface : PALETTE.paperSurface;
  const border = dark ? PALETTE.darkBorder : PALETTE.paperBorder;
  const textPrimary = dark ? PALETTE.darkText : PALETTE.inkPrimary;
  const textSecondary = dark ? PALETTE.darkSub : PALETTE.inkSecondary;
  const accent = dark ? PALETTE.terracottaLight : PALETTE.terracotta;
  const starColor = dark ? '#E2A84B' : PALETTE.amber;
  const starSoft = dark ? '#372E1E' : PALETTE.amberSoft;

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
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 18,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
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
            color: textSecondary,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 18,
          }}
        >
          {dark ? '🌙 暖炭黑夜讀' : '☀ 米白紙感'}
        </div>
      </div>

      {/* Live Search Capsule */}
      <div
        style={{
          backgroundColor: cardBg,
          border: `1.5px solid ${typedText ? accent : border}`,
          borderRadius: 999,
          padding: '14px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke={textSecondary}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 22,
              color: typedText ? textPrimary : textSecondary,
            }}
          >
            {typedText || '搜尋內文、筆記、@作者或 #標籤…'}
            {showCursor ? <span style={{ color: accent }}>|</span> : null}
          </span>
        </div>
        <span style={{ fontSize: 18, color: accent, fontFamily: FONT_SANS, fontWeight: 700 }}>
          ⇅ 排序
        </span>
      </div>

      {/* Swipeable First Card with Star Underlay & Brand Bookmark Ribbon */}
      <div style={{ position: 'relative', marginBottom: 20 }}>
        {/* Amber Star Underlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 28,
            backgroundColor: starSoft,
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 32,
            gap: 12,
            opacity: interpolate(swipeX, [10, 90], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <span style={{ fontSize: 32, color: starColor }}>★</span>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 24,
              color: starColor,
            }}
          >
            加入精選
          </span>
        </div>

        {/* Main Card */}
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: 28,
            border: `1.5px solid ${border}`,
            padding: '24px 26px',
            position: 'relative',
            overflow: 'hidden',
            transform: `translateX(${swipeX}px)`,
            boxShadow: dark
              ? '0 10px 26px rgba(0,0,0,0.4)'
              : '0 8px 26px rgba(42,33,24,0.06)',
          }}
        >
          {/* Signature miniature bookmark ribbon when starred */}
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
              <svg width="20" height="32" viewBox="0 0 13 20">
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
            <span style={{ fontSize: 24, color: isStarred ? starColor : textSecondary }}>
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
            大安區靜巷裡藏著一間只有八個座位的手沖吧台，下午三點陽光斜射超療癒，布丁微苦焦糖收尾非常平衡。
          </div>

          {/* Editorial pull-quote note */}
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

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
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
      </div>

      {/* Second Editorial Card */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 28,
          border: `1.5px solid ${border}`,
          padding: '22px 26px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            marginBottom: 12,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 99,
              backgroundColor: surface,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 21,
              color: accent,
            }}
          >
            林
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
              林森設計筆記
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 17,
                color: textSecondary,
              }}
            >
              @ui.craft.studio · 昨天
            </div>
          </div>
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 21,
            lineHeight: 1.56,
            color: textPrimary,
          }}
        >
          讓使用者覺得「順手」的關鍵，從來不是炫技動畫，而是減少一次不必要的跳轉…
        </div>
      </div>

      {/* Bottom Tab Bar with soft terracotta pill glow */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 98,
          backgroundColor: dark ? '#282420' : '#FFFDF9',
          borderTop: `1px solid ${border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingBottom: 8,
        }}
      >
        {[
          { label: '收藏', active: true },
          { label: '索引', active: false },
          { label: '設定', active: false },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <div
              style={{
                width: 68,
                height: 36,
                borderRadius: 999,
                backgroundColor: item.active
                  ? dark
                    ? '#3A2620'
                    : PALETTE.terracottaSoft
                  : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {item.label === '收藏' ? (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={item.active ? accent : textSecondary}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                </svg>
              ) : item.label === '索引' ? (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={item.active ? accent : textSecondary}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
                  <path d="M7 7h.01" />
                </svg>
              ) : (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={item.active ? accent : textSecondary}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="21" y1="4" x2="14" y2="4" />
                  <line x1="10" y1="4" x2="3" y2="4" />
                  <line x1="21" y1="12" x2="12" y2="12" />
                  <line x1="8" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="20" x2="16" y2="20" />
                  <line x1="12" y1="20" x2="3" y2="20" />
                  <line x1="14" y1="2" x2="14" y2="6" />
                  <line x1="8" y1="10" x2="8" y2="14" />
                  <line x1="16" y1="18" x2="16" y2="22" />
                </svg>
              )}
            </div>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: item.active ? 700 : 400,
                fontSize: 17,
                color: item.active ? accent : textSecondary,
              }}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const Scene4GesturesAndDark: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const phoneIn = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 120 } });

  // Search typing "咖啡" between frame 14 and 32
  const typedText = frame < 16 ? '' : frame < 26 ? '咖' : '咖啡';

  // Right swipe card animation (frames 36 -> 68)
  const swipeX =
    frame < 36
      ? 0
      : frame < 56
        ? interpolate(frame, [36, 54], [0, 128], { extrapolateRight: 'clamp' })
        : interpolate(frame, [56, 70], [128, 0], { extrapolateRight: 'clamp' });

  const isStarred = frame >= 56;
  const ribbonScale = spring({
    frame: frame - 56,
    fps,
    config: { damping: 12, stiffness: 180 },
  });

  // Diagonal sweep from Light Paper -> Dark Charcoal Night Mode (frames 82 -> 112)
  const darkRevealPct = interpolate(frame, [82, 110], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isDarkBg = frame >= 96;
  const bgTransition = interpolate(frame, [84, 108], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const exitOpacity = interpolate(frame, [132, 145], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.paperBg,
        alignItems: 'center',
        paddingTop: 108,
        opacity: exitOpacity,
      }}
    >
      {/* Smooth ambient dark overlay when theme flips */}
      <AbsoluteFill
        style={{
          backgroundColor: PALETTE.darkBg,
          opacity: bgTransition,
        }}
      />

      {/* Top Editorial Feature Heading */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          marginBottom: 44,
          zIndex: 5,
          opacity: headerIn,
          transform: `translateY(${interpolate(headerIn, [0, 1], [24, 0])}px)`,
        }}
      >
        <div
          style={{
            padding: '8px 24px',
            borderRadius: 999,
            backgroundColor: isDarkBg ? 'rgba(224,122,95,0.2)' : PALETTE.terracottaSoft,
            marginBottom: 20,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 24,
              color: isDarkBg ? PALETTE.terracottaLight : PALETTE.terracotta,
              letterSpacing: 2,
            }}
          >
            02 · 單手流暢 ＋ 雙主題
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 64,
            color: isDarkBg ? PALETTE.darkText : PALETTE.inkPrimary,
            letterSpacing: 1,
          }}
        >
          右滑精選・中文秒搜
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 30,
            color: isDarkBg ? PALETTE.darkSub : PALETTE.inkSecondary,
            marginTop: 14,
          }}
        >
          點卡片直回原文・米白紙感 ⇄ 暖炭黑夜讀
        </div>
      </div>

      {/* Phone showcasing live search, swipe-to-star ribbon, and light->dark sweep */}
      <div
        style={{
          zIndex: 5,
          transform: `translateY(${interpolate(phoneIn, [0, 1], [50, 0])}px)`,
          opacity: phoneIn,
        }}
      >
        <PhoneFrame
          darkStatus={darkRevealPct > 50}
          screenBg={darkRevealPct > 50 ? PALETTE.darkBg : PALETTE.paperBg}
        >
          {/* Base Light Mode Screen */}
          <CuijianFeedMock
            dark={false}
            typedText={typedText}
            showCursor={frame >= 16 && frame < 38}
            swipeX={swipeX}
            isStarred={isStarred}
            ribbonScale={ribbonScale}
          />

          {/* Sweeping Dark Mode Layer */}
          {darkRevealPct > 0 ? (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                clipPath: `inset(0 0 ${100 - darkRevealPct}% 0)`,
              }}
            >
              <CuijianFeedMock
                dark={true}
                typedText={typedText}
                showCursor={false}
                swipeX={0}
                isStarred={true}
                ribbonScale={1}
              />
            </div>
          ) : null}
        </PhoneFrame>
      </div>
    </AbsoluteFill>
  );
};
