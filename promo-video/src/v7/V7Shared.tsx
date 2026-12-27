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
import { FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';

export const V7StudioBackground: React.FC<{ accentShift?: number }> = ({
  accentShift = 0,
}) => (
  <AbsoluteFill
    style={{
      background: 'linear-gradient(155deg, #FCF9F4 0%, #F6F0E6 55%, #EDE3D3 100%)',
      overflow: 'hidden',
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: -180 + accentShift * 40,
        top: -220,
        width: 880,
        height: 880,
        borderRadius: 999,
        background:
          'radial-gradient(circle, rgba(255,253,249,0.96) 0%, rgba(196,93,62,0.06) 46%, rgba(250,247,242,0) 74%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        right: -180 - accentShift * 35,
        bottom: -240,
        width: 820,
        height: 820,
        borderRadius: 999,
        background:
          'radial-gradient(circle, rgba(196,93,62,0.10) 0%, rgba(245,239,228,0) 68%)',
      }}
    />
  </AbsoluteFill>
);

export const V7KickerPill: React.FC<{ text: string; size?: 'sm' | 'md' }> = ({
  text,
  size = 'md',
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 9,
      padding: size === 'sm' ? '7px 16px' : '9px 22px',
      borderRadius: 999,
      backgroundColor: PALETTE.terracottaSoft,
      color: PALETTE.terracotta,
      fontFamily: FONT_SANS,
      fontWeight: 700,
      fontSize: size === 'sm' ? 18 : 22,
      letterSpacing: 1.1,
    }}
  >
    <span
      style={{
        width: 8,
        height: 8,
        borderRadius: 99,
        backgroundColor: PALETTE.terracotta,
      }}
    />
    {text}
  </div>
);

/** Authentic v1.0.2 Phone Shell with crisp bezel */
export const V7PhoneShell: React.FC<{
  width: number;
  height: number;
  children: React.ReactNode;
}> = ({ width, height, children }) => (
  <div
    style={{
      width,
      height,
      borderRadius: Math.round(width * 0.105),
      backgroundColor: '#1E1B18',
      padding: Math.round(width * 0.024),
      boxShadow:
        '0 34px 74px rgba(34, 26, 18, 0.24), 0 8px 20px rgba(34, 26, 18, 0.12)',
      boxSizing: 'border-box',
      position: 'relative',
    }}
  >
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: Math.round(width * 0.082),
        backgroundColor: '#FAF7F2',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Dynamic Island notch */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          left: '50%',
          transform: 'translateX(-50%)',
          width: Math.round(width * 0.24),
          height: Math.round(width * 0.048),
          borderRadius: 999,
          backgroundColor: '#171513',
          zIndex: 40,
        }}
      />
      {children}
    </div>
  </div>
);

/**
 * Interactive Act 2 Phone Screen:
 * Threads post -> Share sheet highlights 《脆箋》 -> Instant transition to 《脆箋》 5s Quick-Save Bar -> 1-tap tag auto-archive!
 */
export const V7ShareToQuickSaveScreen: React.FC<{ localFrame: number }> = ({
  localFrame,
}) => {
  const { fps } = useVideoConfig();
  // 0..105f: Threads post + Android share sheet tapping 《脆箋》
  // 105..310f: 《脆箋》 feed with 5s Quick-Save Bar sliding up -> tapping #台北咖啡 -> Sage archived confirmation!
  const sheetIn = spring({
    frame: Math.max(0, localFrame - 24),
    fps,
    config: { damping: 16, stiffness: 200 },
  });
  const appSwitch = spring({
    frame: Math.max(0, localFrame - 102),
    fps,
    config: { damping: 18, stiffness: 190 },
  });
  const quickBarIn = spring({
    frame: Math.max(0, localFrame - 120),
    fps,
    config: { damping: 16, stiffness: 200 },
  });
  const isShareTapped = localFrame >= 84 && localFrame < 105;
  const isTagTapped = localFrame >= 198;
  const progressPct = isTagTapped
    ? interpolate(localFrame, [198, 290], [100, 14], { extrapolateRight: 'clamp' })
    : interpolate(localFrame, [120, 198], [100, 56], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', backgroundColor: '#FAF7F2' }}>
      {/* Layer A: Threads Post + Share Sheet */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#FFFFFF',
          padding: '54px 20px 20px',
          opacity: 1 - appSwitch,
          transform: `scale(${1 - appSwitch * 0.04})`,
        }}
      >
        <div
          style={{
            textAlign: 'center',
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 18,
            color: '#111111',
            paddingBottom: 14,
            borderBottom: '1px solid #EFEFEF',
            marginBottom: 16,
          }}
        >
          Threads
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 99,
              backgroundColor: '#F0EBE3',
              color: PALETTE.terracotta,
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            台
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 15, color: '#141414' }}>
              taipei.coffee.notes <span style={{ color: '#8A8A8A', fontWeight: 400 }}>· 2h</span>
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 15.5, lineHeight: 1.55, color: '#1B1B1B', marginTop: 6 }}>
              大安區靜巷裡只有八席的手沖吧台，下午三點陽光斜射超療癒，微苦焦糖布丁收尾超平衡！
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 18, color: '#555', fontSize: 15 }}>
              <span>♡ 1.4K</span>
              <span>💬 68</span>
              <span
                style={{
                  color: localFrame >= 14 ? PALETTE.terracotta : '#555',
                  fontWeight: localFrame >= 14 ? 700 : 400,
                }}
              >
                ✈ 分享
              </span>
            </div>
          </div>
        </div>

        {/* Android System Share Sheet */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: '#F7F5F2',
            borderTopLeftRadius: 26,
            borderTopRightRadius: 26,
            padding: '16px 20px 28px',
            boxShadow: '0 -14px 36px rgba(0,0,0,0.16)',
            transform: `translateY(${(1 - sheetIn) * 260}px)`,
          }}
        >
          <div style={{ width: 38, height: 4, borderRadius: 99, backgroundColor: '#CCC', margin: '0 auto 14px' }} />
          <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 14, color: '#666', marginBottom: 14 }}>
            分享連結至…
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
            {[
              { name: 'LINE', bg: '#E6F5E8', fg: '#06C755', highlight: false },
              { name: '脆箋', bg: '#FAF7F2', fg: PALETTE.terracotta, highlight: true },
              { name: '複製連結', bg: '#EAE7E2', fg: '#555', highlight: false },
              { name: '備忘錄', bg: '#FBF3DD', fg: '#B57B1C', highlight: false },
            ].map((item) => (
              <div
                key={item.name}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  transform: item.highlight && isShareTapped ? 'scale(0.88)' : 'scale(1)',
                }}
              >
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 16,
                    backgroundColor: item.bg,
                    border: item.highlight ? `2.5px solid ${PALETTE.terracotta}` : '1px solid #DFDCD7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    boxShadow: item.highlight ? '0 8px 20px rgba(196,93,62,0.28)' : 'none',
                  }}
                >
                  {item.highlight ? (
                    <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 13, color: item.fg }}>
                      {item.name.slice(0, 2)}
                    </span>
                  )}
                </div>
                <span
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: item.highlight ? 700 : 500,
                    fontSize: 13,
                    color: item.highlight ? PALETTE.terracotta : '#555',
                  }}
                >
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Layer B: 《脆箋》 v1.0.2 Feed + 5s Quick-Save Bar */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#FAF7F2',
          opacity: appSwitch,
          transform: `translateY(${(1 - appSwitch) * 28}px)`,
          paddingTop: 42,
        }}
      >
        {/* Centered Stamp Top Bar */}
        <div
          style={{
            height: 48,
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 99,
              border: `2px solid ${PALETTE.terracotta}`,
              backgroundColor: '#FFFDF9',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Img src={staticFile('companions/sprites/paper-duck.png')} style={{ width: 24, height: 24, objectFit: 'contain' }} />
          </div>
          <Img
            src={staticFile('icon.png')}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: 34,
              height: 34,
              borderRadius: 9,
              border: `1px solid ${PALETTE.paperBorder}`,
            }}
          />
          <div
            style={{
              backgroundColor: PALETTE.terracotta,
              color: '#FFFDF9',
              borderRadius: 999,
              padding: '5px 11px',
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 12,
            }}
          >
            + 收連結
          </div>
        </div>

        {/* Search & Underline Tabs */}
        <div
          style={{
            margin: '8px 16px 10px',
            padding: '9px 14px',
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${PALETTE.paperBorder}`,
            fontFamily: FONT_SANS,
            fontSize: 12.5,
            color: PALETTE.inkMuted,
          }}
        >
          🔍 搜尋貼文、筆記、@作者或 #標籤
        </div>

        <div
          style={{
            margin: '0 16px 10px',
            borderBottom: `1px solid ${PALETTE.paperBorder}`,
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_SANS,
            fontSize: 13,
          }}
        >
          <div style={{ display: 'flex', gap: 14 }}>
            <span style={{ paddingBottom: 7, color: PALETTE.inkMuted }}>待整理 {isTagTapped ? 0 : 1}</span>
            <span style={{ paddingBottom: 7, color: PALETTE.inkPrimary, fontWeight: 700, borderBottom: `2.5px solid ${PALETTE.inkPrimary}` }}>
              全部 12
            </span>
            <span style={{ paddingBottom: 7, color: PALETTE.inkMuted }}>精選 3</span>
            <span style={{ paddingBottom: 7, color: PALETTE.inkMuted }}>歸檔 {isTagTapped ? 12 : 11}</span>
          </div>
          <span style={{ paddingBottom: 7, color: PALETTE.terracotta, fontWeight: 700 }}>✦ 翻舊藏</span>
        </div>

        {/* Fresh Saved Card */}
        <div
          style={{
            margin: '0 16px',
            padding: '15px 16px',
            borderRadius: 18,
            backgroundColor: '#FFFFFF',
            border: `1.5px solid ${isTagTapped ? PALETTE.sage : PALETTE.paperBorder}`,
            borderBottom: `2.5px solid ${isTagTapped ? PALETTE.sage : PALETTE.paperBorderStrong}`,
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 14.5, color: PALETTE.inkPrimary, marginBottom: 4 }}>
            台北巷弄咖啡誌 · <span style={{ color: PALETTE.inkMuted, fontWeight: 400, fontSize: 12.5 }}>剛剛</span>
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 14, lineHeight: 1.55, color: PALETTE.inkPrimary, marginBottom: 10 }}>
            大安區靜巷裡只有八席的手沖吧台，下午三點陽光斜射超療癒，焦糖布丁收尾非常平衡！
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                backgroundColor: isTagTapped ? '#F2ECE1' : 'transparent',
                border: isTagTapped ? '1px solid transparent' : `1px dashed ${PALETTE.paperBorderStrong}`,
                fontFamily: FONT_SANS,
                fontSize: 12,
                fontWeight: 600,
                color: '#665F56',
              }}
            >
              {isTagTapped ? '#台北咖啡' : '+ 標籤'}
            </span>
            <span style={{ fontFamily: FONT_SANS, fontSize: 11.5, color: PALETTE.inkMuted }}>Threads 原文 ↗</span>
          </div>
        </div>

        {/* 5-Second Quick-Save Floating Sheet */}
        <div
          style={{
            position: 'absolute',
            left: 14,
            right: 14,
            bottom: 24,
            borderRadius: 20,
            backgroundColor: '#FFFDF9',
            border: `1.5px solid ${PALETTE.paperBorderStrong}`,
            boxShadow: '0 18px 40px rgba(42,33,24,0.2)',
            overflow: 'hidden',
            transform: `translateY(${(1 - quickBarIn) * 180}px)`,
          }}
        >
          <div style={{ height: 4, backgroundColor: '#F2ECE1' }}>
            <div
              style={{
                height: '100%',
                width: `${progressPct}%`,
                backgroundColor: isTagTapped ? PALETTE.sage : PALETTE.terracotta,
              }}
            />
          </div>
          <div style={{ padding: '13px 15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div>
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 14.5, color: PALETTE.inkPrimary }}>
                  {isTagTapped ? '✓ 已貼標並歸入書庫' : '已收入待整理（5 秒快選）'}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 11.5, color: PALETTE.inkMuted }}>
                  {isTagTapped ? '收納完成，不打斷你繼續滑 Threads' : '輕點下方標籤立即歸檔'}
                </div>
              </div>
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  backgroundColor: PALETTE.terracottaSoft,
                  color: PALETTE.terracotta,
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 11.5,
                }}
              >
                ✎ 筆記
              </span>
            </div>
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
              {[
                { label: '#台北咖啡', active: isTagTapped },
                { label: '#Ai設計', active: false },
                { label: '#周末散步', active: false },
                { label: '#書單', active: false },
              ].map((t) => (
                <span
                  key={t.label}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 999,
                    backgroundColor: t.active ? PALETTE.terracotta : '#F2ECE1',
                    color: t.active ? '#FFFDF9' : '#665F56',
                    fontFamily: FONT_SANS,
                    fontWeight: t.active ? 700 : 600,
                    fontSize: 12,
                  }}
                >
                  {t.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Interactive Act 3 Phone Screen:
 * Demonstrates the brand-new v1.0.2 UI fluidly:
 * 1) Scrolling down collapses left/right buttons into centered minimal stamp
 * 2) Ink underline slides between tabs
 * 3) Tapping thumbnail opens full-screen uncropped Lightbox!
 */
export const V7DeskFluidUIScreen: React.FC<{ localFrame: number }> = ({
  localFrame,
}) => {
  const { fps } = useVideoConfig();

  // Scroll down 0..105f, hold 105..140f, tap stamp back to top 140..175f, open Lightbox 205..330f
  const scrollDown = interpolate(localFrame, [20, 105], [0, 130], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scrollReturn = spring({
    frame: Math.max(0, localFrame - 140),
    fps,
    config: { damping: 18, stiffness: 180 },
  });
  const scrollY = localFrame < 140 ? scrollDown : scrollDown * (1 - scrollReturn);
  const collapseT = interpolate(scrollY, [14, 82], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const lightboxOpen = spring({
    frame: Math.max(0, localFrame - 205),
    fps,
    config: { damping: 16, stiffness: 200 },
  });

  const inkSlide = spring({
    frame: Math.max(0, localFrame - 168),
    fps,
    config: { damping: 18, stiffness: 220 },
  });

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#FAF7F2', position: 'relative', overflow: 'hidden', paddingTop: 38 }}>
      {/* Dynamic Collapsing Centered Header */}
      <div
        style={{
          height: 48 - collapseT * 8,
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          zIndex: 20,
          backgroundColor: 'rgba(250, 247, 242, 0.96)',
          borderBottom: `1px solid rgba(232, 223, 209, ${collapseT})`,
        }}
      >
        <div
          style={{
            opacity: 1 - collapseT,
            transform: `translateX(${-collapseT * 10}px)`,
            width: 32,
            height: 32,
            borderRadius: 99,
            border: `2px solid ${PALETTE.terracotta}`,
            backgroundColor: '#FFFDF9',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Img src={staticFile('companions/sprites/paper-duck.png')} style={{ width: 24, height: 24, objectFit: 'contain' }} />
        </div>

        <Img
          src={staticFile('icon.png')}
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) scale(${1 - collapseT * 0.14})`,
            width: 34,
            height: 34,
            borderRadius: 9,
            border: `1px solid ${PALETTE.paperBorder}`,
          }}
        />

        <div
          style={{
            opacity: 1 - collapseT,
            transform: `translateX(${collapseT * 10}px)`,
            backgroundColor: PALETTE.terracotta,
            color: '#FFFDF9',
            borderRadius: 999,
            padding: '5px 11px',
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 12,
          }}
        >
          + 收連結
        </div>
      </div>

      {/* Scrolling Feed Content */}
      <div style={{ transform: `translateY(${-scrollY}px)`, padding: '8px 16px 0' }}>
        <div
          style={{
            padding: '9px 14px',
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${PALETTE.paperBorder}`,
            fontFamily: FONT_SANS,
            fontSize: 12.5,
            color: PALETTE.inkMuted,
            marginBottom: 10,
          }}
        >
          🔍 搜尋貼文、筆記、@作者或 #標籤
        </div>

        {/* Underline Tabs with Sliding Ink Line */}
        <div
          style={{
            borderBottom: `1px solid ${PALETTE.paperBorder}`,
            display: 'flex',
            justifyContent: 'space-between',
            position: 'relative',
            marginBottom: 10,
            fontFamily: FONT_SANS,
            fontSize: 13,
          }}
        >
          <div style={{ display: 'flex', gap: 15, position: 'relative' }}>
            <span style={{ paddingBottom: 7, color: PALETTE.inkMuted }}>待整理 0</span>
            <span style={{ paddingBottom: 7, color: inkSlide < 0.5 ? PALETTE.inkPrimary : PALETTE.inkMuted, fontWeight: inkSlide < 0.5 ? 700 : 500 }}>
              全部 12
            </span>
            <span style={{ paddingBottom: 7, color: inkSlide >= 0.5 ? PALETTE.inkPrimary : PALETTE.inkMuted, fontWeight: inkSlide >= 0.5 ? 700 : 500 }}>
              精選 3
            </span>
            <span style={{ paddingBottom: 7, color: PALETTE.inkMuted }}>歸檔 12</span>
            {/* Sliding ink underline */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 66 + inkSlide * 60,
                width: 46,
                height: 2.5,
                borderRadius: 2,
                backgroundColor: PALETTE.inkPrimary,
              }}
            />
          </div>
          <span style={{ paddingBottom: 7, color: PALETTE.terracotta, fontWeight: 700 }}>✦ 翻舊藏</span>
        </div>

        {/* Calm Tags */}
        <div style={{ display: 'flex', gap: 7, marginBottom: 12 }}>
          <span style={{ padding: '4px 10px', borderRadius: 999, backgroundColor: PALETTE.terracotta, color: '#FFFDF9', fontFamily: FONT_SANS, fontWeight: 700, fontSize: 12 }}>
            #京都咖啡 4
          </span>
          <span style={{ padding: '4px 10px', borderRadius: 999, backgroundColor: '#F2ECE1', color: '#665F56', fontFamily: FONT_SANS, fontWeight: 600, fontSize: 12 }}>
            #Ai設計 3
          </span>
          <span style={{ padding: '4px 10px', borderRadius: 999, backgroundColor: '#F2ECE1', color: '#665F56', fontFamily: FONT_SANS, fontWeight: 600, fontSize: 12 }}>
            #蓋樓文 5
          </span>
        </div>

        {/* Card 1 with Thumbnail */}
        <div
          style={{
            padding: 15,
            borderRadius: 18,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${PALETTE.paperBorder}`,
            borderBottom: `2.5px solid ${PALETTE.paperBorderStrong}`,
            marginBottom: 12,
            position: 'relative',
          }}
        >
          <div style={{ position: 'absolute', top: -1, right: 24 }}>
            <svg width="13" height="20" viewBox="0 0 13 20">
              <polygon points="0,0 13,0 13,20 6.5,15.2 0,20" fill={PALETTE.terracotta} />
            </svg>
          </div>
          <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 14, color: PALETTE.inkPrimary, marginBottom: 6 }}>
            京都散步手記 · <span style={{ color: PALETTE.inkMuted, fontWeight: 400, fontSize: 12 }}>@kyoto.walk</span>
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 13.5, lineHeight: 1.5, color: PALETTE.inkPrimary, marginBottom: 10 }}>
            鴨川沿線 6 間早晨七點開門的町家咖啡館地圖整理：
          </div>
          <div style={{ height: 128, borderRadius: 12, overflow: 'hidden', position: 'relative', marginBottom: 10 }}>
            <Img src={staticFile('washi-desk-stage.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', right: 8, bottom: 8, width: 24, height: 24, borderRadius: 99, backgroundColor: 'rgba(18,16,14,0.62)', color: '#FAF7F2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
              ⤢
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ padding: '3px 9px', borderRadius: 999, backgroundColor: '#F2ECE1', color: '#665F56', fontFamily: FONT_SANS, fontSize: 11.5 }}>
              #京都咖啡
            </span>
            <span style={{ fontFamily: FONT_SANS, fontSize: 11.5, color: PALETTE.inkMuted }}>Threads 原文 ↗</span>
          </div>
        </div>

        {/* Card 2 */}
        <div
          style={{
            padding: 15,
            borderRadius: 18,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${PALETTE.paperBorder}`,
            borderBottom: `2.5px solid ${PALETTE.paperBorderStrong}`,
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 14, color: PALETTE.inkPrimary, marginBottom: 5 }}>
            林森設計筆記 · <span style={{ color: PALETTE.inkMuted, fontWeight: 400, fontSize: 12 }}>@ui.craft</span>
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 13.5, lineHeight: 1.5, color: PALETTE.inkSecondary }}>
            整理了今年最實用的 8 個免費排版與字體資源，存進書庫隨時翻。
          </div>
        </div>
      </div>

      {/* Full-Screen Uncropped Lightbox Overlay */}
      {localFrame >= 204 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(15, 13, 11, ${(lightboxOpen * 0.94).toFixed(2)})`,
            zIndex: 35,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '50px 16px 26px',
            opacity: lightboxOpen,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 14, color: '#FAF7F2' }}>京都散步手記</div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 11.5, color: 'rgba(250,247,242,0.68)' }}>
                @kyoto.walk · 上下滑動可關閉
              </div>
            </div>
            <div style={{ width: 32, height: 32, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.16)', color: '#FAF7F2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>
              ✕
            </div>
          </div>

          <div
            style={{
              width: '100%',
              height: 280,
              borderRadius: 14,
              overflow: 'hidden',
              transform: `scale(${0.86 + lightboxOpen * 0.14})`,
              boxShadow: '0 22px 50px rgba(0,0,0,0.45)',
            }}
          >
            <Img src={staticFile('washi-desk-stage.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                padding: '9px 18px',
                borderRadius: 999,
                backgroundColor: PALETTE.terracotta,
                color: '#FFFDF9',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              前往 Threads 原文 ↗
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Interactive Act 4 Phone Screen:
 * Instant keyword search highlighting + subtle evergreen origami companion touch at bottom.
 */
export const V7SearchAndSubtleCompanionScreen: React.FC<{ localFrame: number }> = ({
  localFrame,
}) => {
  const { fps } = useVideoConfig();
  const typedChars = Math.min(2, Math.floor(Math.max(0, localFrame - 12) / 16));
  const query = '手沖'.slice(0, typedChars);
  const showResults = localFrame >= 40;
  const resultIn = spring({
    frame: Math.max(0, localFrame - 40),
    fps,
    config: { damping: 17, stiffness: 200 },
  });

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#FAF7F2', padding: '44px 16px 20px', boxSizing: 'border-box', position: 'relative' }}>
      {/* Centered Header */}
      <div style={{ height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
        <Img
          src={staticFile('icon.png')}
          style={{ width: 32, height: 32, borderRadius: 9, border: `1px solid ${PALETTE.paperBorder}` }}
        />
      </div>

      {/* Typing Search Box */}
      <div
        style={{
          padding: '10px 14px',
          borderRadius: 999,
          backgroundColor: '#FFFFFF',
          border: `2px solid ${PALETTE.terracotta}`,
          fontFamily: FONT_SANS,
          fontSize: 14,
          color: PALETTE.inkPrimary,
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 14,
        }}
      >
        <span>
          🔍 <strong style={{ color: PALETTE.terracotta }}>{query}</strong>
          <span style={{ opacity: localFrame % 30 < 15 ? 1 : 0, color: PALETTE.terracotta }}>|</span>
        </span>
        <span style={{ fontSize: 12, color: PALETTE.inkMuted }}>1 秒命中</span>
      </div>

      {/* Highlighted Results */}
      <div style={{ opacity: showResults ? resultIn : 0.25, transform: `translateY(${(1 - resultIn) * 14}px)` }}>
        <div
          style={{
            padding: 14,
            borderRadius: 16,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${PALETTE.paperBorder}`,
            borderBottom: `2.5px solid ${PALETTE.paperBorderStrong}`,
            marginBottom: 10,
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 13.5, color: PALETTE.inkPrimary, marginBottom: 4 }}>
            台北巷弄咖啡誌 · @taipei.coffee
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 13, lineHeight: 1.5, color: PALETTE.inkPrimary, marginBottom: 8 }}>
            大安區靜巷裡八席
            <span style={{ backgroundColor: '#F8DED5', color: '#9A381D', fontWeight: 700, padding: '0 4px', borderRadius: 4 }}>
              手沖
            </span>
            吧台，焦糖布丁收尾非常平衡。
          </div>
          <div style={{ backgroundColor: '#F2ECE1', borderLeft: `3px solid ${PALETTE.terracotta}`, borderRadius: 6, padding: '6px 9px', fontFamily: FONT_SERIF, fontSize: 12, color: PALETTE.inkSecondary }}>
            筆記：週末約朋友來試單品
            <span style={{ backgroundColor: '#F8DED5', color: '#9A381D', fontWeight: 700, padding: '0 3px', borderRadius: 4 }}>
              手沖
            </span>
          </div>
        </div>

        <div
          style={{
            padding: 14,
            borderRadius: 16,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${PALETTE.paperBorder}`,
            borderBottom: `2.5px solid ${PALETTE.paperBorderStrong}`,
            marginBottom: 14,
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 13.5, color: PALETTE.inkPrimary, marginBottom: 4 }}>
            咖啡器具研究所 · @brew.lab
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 13, lineHeight: 1.5, color: PALETTE.inkPrimary }}>
            新手在家
            <span style={{ backgroundColor: '#F8DED5', color: '#9A381D', fontWeight: 700, padding: '0 4px', borderRadius: 4 }}>
              手沖
            </span>
            90 秒參數：1:15 粉水比、水溫 91°C。
          </div>
        </div>
      </div>

      {/* Gentle Evergreen Companion Mention Strip (Light Touch, Not Focus!) */}
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 24,
          padding: '12px 14px',
          borderRadius: 16,
          backgroundColor: '#F2ECE1',
          border: `1px solid ${PALETTE.paperBorder}`,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', gap: 4 }}>
          <Img src={staticFile('companions/sprites/paper-crane.png')} style={{ width: 34, height: 34, objectFit: 'contain' }} />
          <Img src={staticFile('companions/sprites/coffee-shiba.png')} style={{ width: 34, height: 34, objectFit: 'contain' }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 12.5, color: PALETTE.inkPrimary }}>
            順手整理，遇見 15 款紙藝小夥伴
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 11, color: PALETTE.inkMuted }}>
            陪讀點綴・隨時可於設定切換極簡模式
          </div>
        </div>
      </div>
    </div>
  );
};
