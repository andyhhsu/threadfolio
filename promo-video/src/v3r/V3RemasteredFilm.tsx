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
import { PALETTE } from '../theme';

export type V3RAspect = '9x16' | '16x9';

// Exact 15.0 seconds @ 60fps = 900 frames — locked 1:1 to kinetic-audio-v3.wav!
export const V3R_DURATION_FRAMES = 900;

/**
 * Responsive Sunlit Warm Ivory Studio Stage (faithful to V3 IvoryStudioStage)
 * Supports both 9:16 vertical (1080x1920) and 16:9 widescreen (1920x1080).
 */
const ResponsiveIvoryStage: React.FC<{
  aspect: V3RAspect;
  accentIntensity?: number;
  children: React.ReactNode;
}> = ({ aspect, accentIntensity = 1, children }) => {
  const frame = useCurrentFrame();
  const isWide = aspect === '16x9';
  const driftX = Math.sin(frame / 45) * 38;
  const driftY = Math.cos(frame / 60) * 24;

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #FCF9F4 0%, #F6F0E5 54%, #EFE6D7 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle morning window light bloom */}
      <div
        style={{
          position: 'absolute',
          left: (isWide ? -120 : -180) + driftX,
          top: (isWide ? -260 : -220) + driftY,
          width: isWide ? 1280 : 1120,
          height: isWide ? 1280 : 1120,
          borderRadius: 999,
          background: `radial-gradient(circle, rgba(255,254,250,0.96) 0%, rgba(196,93,62,${0.065 * accentIntensity}) 44%, rgba(250,247,242,0) 72%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: (isWide ? -160 : -240) - driftX * 0.7,
          bottom: -240,
          width: isWide ? 1080 : 960,
          height: isWide ? 1080 : 960,
          borderRadius: 999,
          background: `radial-gradient(circle, rgba(196,93,62,${0.095 * accentIntensity}) 0%, rgba(245,239,228,0) 68%)`,
        }}
      />

      {/* Ultra-fine editorial registration frame */}
      <div
        style={{
          position: 'absolute',
          inset: isWide ? 36 : 44,
          borderRadius: isWide ? 28 : 34,
          border: '1px solid rgba(190, 173, 148, 0.34)',
          pointerEvents: 'none',
        }}
      />

      {/* Corner editorial micro-header */}
      <div
        style={{
          position: 'absolute',
          top: isWide ? 56 : 68,
          left: isWide ? 68 : 72,
          right: isWide ? 68 : 72,
          display: 'flex',
          justifyContent: 'space-between',
          opacity: interpolate(frame, [0, 15], [0, 0.52], { extrapolateRight: 'clamp' }),
          fontFamily: FONT_SANS,
          fontSize: isWide ? 16 : 18,
          letterSpacing: 3,
          color: '#8D8172',
          pointerEvents: 'none',
        }}
      >
        <span>脆箋 · ISSUE 01</span>
        <span>For Threads</span>
      </div>

      {children}
    </AbsoluteFill>
  );
};

/** Brand Wordmark: ONLY 「箋」 carries the delicate ㄐㄧㄢ phonetic (NEVER on 「脆」!) */
const BrandWordmarkOnlyJian: React.FC<{ fontSize: number }> = ({ fontSize }) => (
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
        color: PALETTE.inkPrimary,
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
          fontSize: Math.round(fontSize * 0.22),
          color: PALETTE.terracotta,
          letterSpacing: 2,
          marginBottom: Math.round(fontSize * 0.09),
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
          color: PALETTE.inkPrimary,
        }}
      >
        箋
      </span>
    </span>
  </div>
);

/** Keyword terracotta mark (warm paper tint) */
const Mark: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span
    style={{
      backgroundColor: '#F8DED5',
      color: '#9A381D',
      fontWeight: 700,
      padding: '2px 8px',
      borderRadius: 8,
    }}
  >
    {children}
  </span>
);

/**
 * ACT 1 (0 - 150f / 0.0 - 2.5s): Kinetic Pain-Point Slam + Terracotta Curtain Wipe
 * 0-54f:    「滑 [Threads] 又按了珍藏？」
 * 54-102f:  「三天後想回頭看 / 上次那家店…… / 沒有標籤・沒有筆記・不能搜尋」
 * 102-150f: 「找 · 不 · 到」 triple beat slam + terracotta curtain wipe
 */
const Act1KineticHook: React.FC<{ aspect: V3RAspect }> = ({ aspect }) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const isWide = aspect === '16x9';

  const phase = frame < 54 ? 0 : frame < 102 ? 1 : 2;

  const p0In = spring({ frame, fps, config: { damping: 14, stiffness: 210 } });
  const p0Sub = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 190 } });
  const p1In = spring({ frame: frame - 54, fps, config: { damping: 14, stiffness: 220 } });

  // Exact beat-synced triple slam ("找" @ 102f, "不" @ 113f, "到" @ 124f)
  const slam1 = spring({ frame: frame - 102, fps, config: { damping: 11, stiffness: 260 } });
  const slam2 = spring({ frame: frame - 113, fps, config: { damping: 11, stiffness: 260 } });
  const slam3 = spring({ frame: frame - 124, fps, config: { damping: 11, stiffness: 260 } });

  // Terracotta Curtain Wipe at 136 - 150f
  const wipeX = interpolate(frame, [136, 150], [width + 100, -80], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <ResponsiveIvoryStage aspect={aspect}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: isWide ? '0 140px' : '0 76px',
        }}
      >
        {phase === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: isWide ? 24 : 20,
                transform: `translateY(${interpolate(p0In, [0, 1], [70, 0])}px)`,
                opacity: p0In,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: isWide ? 108 : 98,
                  color: PALETTE.inkPrimary,
                }}
              >
                滑
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: isWide ? 88 : 82,
                  color: '#FFFDF9',
                  backgroundColor: PALETTE.terracotta,
                  padding: isWide ? '10px 42px' : '10px 36px',
                  borderRadius: 28,
                  boxShadow: '0 16px 36px rgba(196, 93, 62, 0.28)',
                }}
              >
                Threads
              </span>
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: isWide ? 108 : 96,
                color: PALETTE.inkPrimary,
                marginTop: 26,
                letterSpacing: 3,
                transform: `translateY(${interpolate(p0Sub, [0, 1], [60, 0])}px)`,
                opacity: p0Sub,
              }}
            >
              又按了珍藏？
            </div>
          </div>
        ) : null}

        {phase === 1 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              width: '100%',
            }}
          >
            {/* Ghostly disorganized saved items drifting behind */}
            {[
              {
                top: isWide ? 156 : 340,
                left: isWide ? 148 : 74,
                right: undefined,
                text: '大安區焦糖布丁手沖咖啡廳…',
                rot: -3.2,
              },
              {
                top: isWide ? 812 : 1360,
                left: undefined,
                right: isWide ? 156 : 78,
                text: '京都鴨川清晨散步路線清單…',
                rot: 2.6,
              },
            ].map((card, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  top: card.top,
                  left: card.left,
                  right: card.right,
                  padding: isWide ? '18px 28px' : '22px 30px',
                  borderRadius: 24,
                  backgroundColor: 'rgba(255,255,255,0.74)',
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  fontFamily: FONT_SANS,
                  fontSize: isWide ? 24 : 27,
                  color: PALETTE.inkMuted,
                  transform: `rotate(${card.rot}deg) scale(${interpolate(p1In, [0, 1], [0.85, 1])})`,
                  opacity: interpolate(p1In, [0, 1], [0, 0.72]),
                }}
              >
                {card.text}
              </div>
            ))}

            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: isWide ? 32 : 32,
                color: PALETTE.terracotta,
                letterSpacing: 4,
                marginBottom: 22,
                opacity: p1In,
              }}
            >
              三天後想回頭看
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: isWide ? 106 : 94,
                color: PALETTE.inkPrimary,
                lineHeight: 1.24,
                transform: `scale(${interpolate(p1In, [0, 1], [0.88, 1])})`,
                opacity: p1In,
              }}
            >
              上次那家店……
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: isWide ? 36 : 36,
                color: PALETTE.inkSecondary,
                marginTop: 26,
                opacity: p1In,
              }}
            >
              沒有標籤・沒有筆記・不能搜尋
            </div>
          </div>
        ) : null}

        {phase === 2 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: isWide ? 36 : 22 }}>
              {[
                { char: '找', s: slam1, accent: false },
                { char: '不', s: slam2, accent: false },
                { char: '到', s: slam3, accent: true },
              ].map((item) => (
                <div
                  key={item.char}
                  style={{
                    fontFamily: FONT_SERIF,
                    fontWeight: 700,
                    fontSize: isWide ? 196 : 176,
                    color: item.accent ? PALETTE.terracotta : PALETTE.inkPrimary,
                    transform: `scale(${interpolate(item.s, [0, 1], [1.45, 1])}) translateY(${interpolate(
                      item.s,
                      [0, 1],
                      [30, 0]
                    )}px)`,
                    opacity: item.s,
                  }}
                >
                  {item.char}
                </div>
              ))}
            </div>
            <div
              style={{
                marginTop: 22,
                height: 10,
                width: interpolate(slam3, [0, 1], [0, isWide ? 620 : 520]),
                borderRadius: 99,
                backgroundColor: PALETTE.terracotta,
              }}
            />
          </div>
        ) : null}
      </AbsoluteFill>

      {/* Terracotta Editorial Curtain Wipe */}
      {frame >= 134 ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: wipeX,
            width: width + 240,
            backgroundColor: PALETTE.terracotta,
            zIndex: 20,
          }}
        />
      ) : null}
    </ResponsiveIvoryStage>
  );
};

/**
 * ACT 2 (0 - 120f / 2.5 - 4.5s): Terracotta Curtain Part -> Brand Hero Reveal
 * Updated copy: 脆 箋(ㄐㄧㄢ) + 「Threads 好文，好好留住」 + 「你的私人 Threads 收藏書庫」
 */
const Act2PaperReveal: React.FC<{ aspect: V3RAspect }> = ({ aspect }) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const isWide = aspect === '16x9';

  const curtainExitX = interpolate(frame, [0, 16], [0, -(width + 180)], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const iconSpring = spring({ frame: frame - 8, fps, config: { damping: 13, stiffness: 160 } });
  const titleSpring = spring({ frame: frame - 18, fps, config: { damping: 14, stiffness: 170 } });
  const subSpring = spring({ frame: frame - 30, fps, config: { damping: 15, stiffness: 150 } });
  const ringScale = interpolate(frame, [10, 80], [0.85, 1.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <ResponsiveIvoryStage aspect={aspect} accentIntensity={1.2}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 72px' }}>
        {/* Architectural hairline halos */}
        <div
          style={{
            position: 'absolute',
            width: isWide ? 500 : 520,
            height: isWide ? 500 : 520,
            borderRadius: 999,
            border: '1.5px solid rgba(196, 93, 62, 0.18)',
            transform: `scale(${ringScale})`,
            opacity: iconSpring,
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: isWide ? 660 : 680,
            height: isWide ? 660 : 680,
            borderRadius: 999,
            border: '1px solid rgba(190, 173, 148, 0.28)',
            transform: `scale(${ringScale * 0.96})`,
            opacity: iconSpring * 0.8,
          }}
        />

        {/* Real 脆箋 App Icon */}
        <div
          style={{
            width: isWide ? 210 : 254,
            height: isWide ? 210 : 254,
            borderRadius: isWide ? 52 : 62,
            overflow: 'hidden',
            backgroundColor: '#FAF7F2',
            border: '2px solid #E4D9C8',
            boxShadow: '0 32px 68px rgba(42, 33, 24, 0.16), 0 8px 20px rgba(196, 93, 62, 0.12)',
            transform: `scale(${interpolate(iconSpring, [0, 1], [0.65, 1])}) translateY(${interpolate(
              iconSpring,
              [0, 1],
              [50, 0]
            )}px)`,
            opacity: iconSpring,
            marginBottom: isWide ? 34 : 44,
          }}
        >
          <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        {/* Brand Name with ㄐㄧㄢ ONLY on 「箋」 */}
        <div
          style={{
            transform: `translateY(${interpolate(titleSpring, [0, 1], [64, 0])}px)`,
            opacity: titleSpring,
          }}
        >
          <BrandWordmarkOnlyJian fontSize={isWide ? 116 : 128} />
        </div>

        {/* Crisp Terracotta Rule */}
        <div
          style={{
            width: interpolate(subSpring, [0, 1], [0, 120]),
            height: 5,
            borderRadius: 99,
            backgroundColor: PALETTE.terracotta,
            marginTop: isWide ? 22 : 26,
            marginBottom: isWide ? 22 : 28,
          }}
        />

        {/* Updated Tagline */}
        <div
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: isWide ? 42 : 42,
            color: PALETTE.terracotta,
            letterSpacing: 2,
            transform: `translateY(${interpolate(subSpring, [0, 1], [28, 0])}px)`,
            opacity: subSpring,
          }}
        >
          Threads 好文，好好留住
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: isWide ? 32 : 34,
            color: PALETTE.inkSecondary,
            marginTop: 14,
            opacity: subSpring,
          }}
        >
          你的私人 Threads 收藏書庫
        </div>
      </AbsoluteFill>

      {/* Departing Terracotta Curtain */}
      {frame < 20 ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: curtainExitX,
            width: width + 180,
            backgroundColor: PALETTE.terracotta,
            zIndex: 20,
          }}
        />
      ) : null}
    </ResponsiveIvoryStage>
  );
};

/**
 * ACT 3 (0 - 210f / 4.5 - 8.0s): Kinetic Share -> QuickSave Auto-Archive
 * 0-58f:    Giant kinetic words 「按分享」「輕鬆歸檔」 (centered on both 9:16 & 16:9)
 * 58-135f:  Macro Threads post + Android Share Sheet -> tap ripple on 脆箋 @ 114f (6.4s)
 * 135-210f: Enlarged QuickSaveBar -> taps #台北咖啡 @ 168f (7.3s) -> Auto-Archive!
 * On 16:9: Left-title / Right-floating-UI widescreen layout for stages 'share' & 'quicksave'!
 */
const Act3KineticShare: React.FC<{ aspect: V3RAspect }> = ({ aspect }) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';

  const word1 = spring({ frame: frame - 3, fps, config: { damping: 13, stiffness: 210 } });
  const word2 = spring({ frame: frame - 18, fps, config: { damping: 13, stiffness: 210 } });

  const stage = frame < 58 ? 'title' : frame < 135 ? 'share' : 'quicksave';

  const shareIn = spring({ frame: frame - 58, fps, config: { damping: 14, stiffness: 165 } });
  const tapProgress = spring({ frame: frame - 114, fps, config: { damping: 12, stiffness: 260 } });
  const iconPressed = frame >= 114 && frame < 126;

  const qsIn = spring({ frame: frame - 135, fps, config: { damping: 14, stiffness: 175 } });
  const archived = frame >= 168;
  const archivePop = spring({ frame: frame - 168, fps, config: { damping: 12, stiffness: 240 } });

  const progressBarWidth = archived
    ? 100
    : interpolate(frame, [138, 168], [100, 62], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <ResponsiveIvoryStage aspect={aspect}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: isWide ? '0 124px' : '0 64px',
        }}
      >
        {stage === 'title' ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: isWide ? 32 : 30,
                color: PALETTE.inkMuted,
                letterSpacing: 4,
                marginBottom: 24,
                opacity: word1,
              }}
            >
              在 Threads 看到好文
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: isWide ? 132 : 122,
                color: PALETTE.inkPrimary,
                transform: `translateY(${interpolate(word1, [0, 1], [60, 0])}px)`,
                opacity: word1,
              }}
            >
              按分享
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: isWide ? 122 : 112,
                color: PALETTE.terracotta,
                marginTop: 18,
                transform: `translateY(${interpolate(word2, [0, 1], [60, 0])}px)`,
                opacity: word2,
              }}
            >
              輕鬆歸檔
            </div>
          </div>
        ) : null}

        {stage === 'share' ? (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: isWide ? 'row' : 'column',
              alignItems: 'center',
              justifyContent: isWide ? 'space-between' : 'center',
              gap: isWide ? 72 : 0,
              transform: `translateY(${interpolate(shareIn, [0, 1], [isWide ? 48 : 90, 0])}px)`,
              opacity: shareIn,
            }}
          >
            {/* Title Column */}
            <div
              style={{
                flex: isWide ? '0 0 600px' : undefined,
                textAlign: isWide ? 'left' : 'center',
                marginBottom: isWide ? 0 : 44,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: isWide ? 24 : 28,
                  color: PALETTE.terracotta,
                  letterSpacing: 2,
                  marginBottom: 14,
                }}
              >
                STEP 01 · 不中斷閱讀節奏
              </div>
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: isWide ? 68 : 66,
                  lineHeight: 1.24,
                  color: PALETTE.inkPrimary,
                }}
              >
                {isWide ? (
                  <>
                    點選分享至
                    <br />
                    <span style={{ color: PALETTE.terracotta }}>「脆箋」</span>
                  </>
                ) : (
                  '點選分享至「脆箋」'
                )}
              </div>
              {isWide ? (
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 25,
                    color: PALETTE.inkSecondary,
                    marginTop: 20,
                    lineHeight: 1.5,
                  }}
                >
                  從 Android 分享選單直接收入，
                  <br />
                  不用複製連結也不用切換畫面
                </div>
              ) : null}
            </div>

            {/* Macro Floating UI Column */}
            <div style={{ flex: isWide ? 1 : undefined, width: isWide ? undefined : '100%', maxWidth: isWide ? 940 : undefined }}>
              {/* Threads Post Preview Card */}
              <div
                style={{
                  width: '100%',
                  backgroundColor: '#FFFFFF',
                  borderRadius: isWide ? 28 : 34,
                  border: `2px solid ${PALETTE.paperBorder}`,
                  padding: isWide ? '26px 32px' : '32px 36px',
                  boxShadow: '0 24px 54px rgba(42,33,24,0.09)',
                  marginBottom: isWide ? 22 : 28,
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div
                      style={{
                        width: isWide ? 52 : 58,
                        height: isWide ? 52 : 58,
                        borderRadius: 99,
                        backgroundColor: PALETTE.paperSurface,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: FONT_SERIF,
                        fontWeight: 700,
                        fontSize: isWide ? 23 : 25,
                        color: PALETTE.terracotta,
                      }}
                    >
                      台
                    </div>
                    <div>
                      <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 24 : 27, color: PALETTE.inkPrimary }}>
                        taipei.coffee.notes
                      </div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 19 : 21, color: PALETTE.inkMuted }}>
                        Threads · 2 小時前
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      padding: '8px 20px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.terracottaSoft,
                      color: PALETTE.terracotta,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: isWide ? 19 : 21,
                    }}
                  >
                    ↗ 分享中
                  </span>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 24 : 28, lineHeight: 1.55, color: PALETTE.inkPrimary }}>
                  大安區靜巷裡藏著一間八席手沖吧台，下午三點陽光斜射超舒服，微苦焦糖布丁收尾超平衡 #台北咖啡 #手沖
                </div>
              </div>

              {/* Authentic Android Share Sheet Card (Circular Adaptive Icons!) */}
              <div
                style={{
                  width: '100%',
                  backgroundColor: '#FFFDF9',
                  borderRadius: isWide ? 32 : 38,
                  border: '2px solid #E2D8C7',
                  padding: isWide ? '24px 32px 30px' : '30px 36px 38px',
                  boxShadow: '0 28px 64px rgba(42,33,24,0.14)',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 7,
                    borderRadius: 99,
                    backgroundColor: '#D8CEBF',
                    margin: '0 auto 20px',
                  }}
                />
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: isWide ? 21 : 24,
                    color: PALETTE.inkMuted,
                    marginBottom: isWide ? 22 : 28,
                  }}
                >
                  分享連結至應用程式
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                  {/* Hero Highlighted 脆箋 Share Target */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                    {frame >= 114 ? (
                      <div
                        style={{
                          position: 'absolute',
                          top: isWide ? -15 : -18,
                          width: isWide ? 150 : 174,
                          height: isWide ? 150 : 174,
                          borderRadius: 999,
                          border: `5px solid ${PALETTE.terracotta}`,
                          transform: `scale(${interpolate(tapProgress, [0, 1], [0.7, 1.38])})`,
                          opacity: interpolate(tapProgress, [0, 1], [0.9, 0]),
                        }}
                      />
                    ) : null}
                    <div
                      style={{
                        width: isWide ? 120 : 138,
                        height: isWide ? 120 : 138,
                        borderRadius: 999,
                        overflow: 'hidden',
                        border: `4px solid ${PALETTE.terracotta}`,
                        boxShadow: '0 18px 40px rgba(196, 93, 62, 0.3)',
                        transform: `scale(${iconPressed ? 0.9 : 1})`,
                        backgroundColor: '#FAF7F2',
                      }}
                    >
                      <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: isWide ? 23 : 26,
                        color: PALETTE.terracotta,
                        marginTop: 12,
                      }}
                    >
                      脆箋
                    </span>
                  </div>

                  {/* Muted Android sibling targets */}
                  {[
                    { name: 'LINE', short: 'LINE' },
                    { name: '訊息', short: '訊息' },
                    { name: '複製連結', short: '複製' },
                  ].map((item) => (
                    <div key={item.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0.45 }}>
                      <div
                        style={{
                          width: isWide ? 106 : 120,
                          height: isWide ? 106 : 120,
                          borderRadius: 999,
                          backgroundColor: '#EAE2D6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontFamily: FONT_SANS,
                          fontWeight: 700,
                          fontSize: isWide ? 20 : 22,
                          color: PALETTE.inkMuted,
                        }}
                      >
                        {item.short}
                      </div>
                      <span
                        style={{
                          fontFamily: FONT_SANS,
                          fontSize: isWide ? 20 : 23,
                          color: PALETTE.inkSecondary,
                          marginTop: 12,
                        }}
                      >
                        {item.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {stage === 'quicksave' ? (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: isWide ? 'row' : 'column',
              alignItems: 'center',
              justifyContent: isWide ? 'space-between' : 'center',
              gap: isWide ? 72 : 0,
              transform: `scale(${interpolate(qsIn, [0, 1], [0.92, 1])})`,
              opacity: qsIn,
            }}
          >
            {/* Title Column */}
            <div
              style={{
                flex: isWide ? '0 0 600px' : undefined,
                textAlign: isWide ? 'left' : 'center',
                marginBottom: isWide ? 0 : 52,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: isWide ? 24 : 28,
                  color: archived ? PALETTE.sage : PALETTE.terracotta,
                  letterSpacing: 2,
                  marginBottom: 14,
                }}
              >
                {archived ? '✓ DONE · 整理完成' : 'STEP 02 · 自動擷取 #Hashtag'}
              </div>
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: isWide ? 66 : 66,
                  lineHeight: 1.24,
                  color: PALETTE.inkPrimary,
                }}
              >
                {archived ? (
                  isWide ? (
                    <>
                      點一下標籤，
                      <br />
                      <span style={{ color: PALETTE.sage }}>自動歸檔</span>
                    </>
                  ) : (
                    '點一下標籤，自動歸檔'
                  )
                ) : (
                  '底部快選標籤'
                )}
              </div>
              {isWide ? (
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 25,
                    color: PALETTE.inkSecondary,
                    marginTop: 20,
                    lineHeight: 1.5,
                  }}
                >
                  貼完標籤立刻歸位，
                  <br />
                  也可以順手寫下一句個人筆記
                </div>
              ) : null}
            </div>

            {/* Enlarged Hero QuickSaveBar (ZERO "3 秒" or "秒存"!) */}
            <div
              style={{
                flex: isWide ? 1 : undefined,
                width: isWide ? undefined : '100%',
                maxWidth: isWide ? 940 : undefined,
                backgroundColor: '#FFFFFF',
                borderRadius: isWide ? 34 : 38,
                border: `3px solid ${archived ? PALETTE.sage : PALETTE.terracotta}`,
                boxShadow: archived
                  ? '0 28px 66px rgba(74, 112, 77, 0.2)'
                  : '0 28px 66px rgba(196, 93, 62, 0.18)',
                overflow: 'hidden',
                transform: `scale(${archived ? interpolate(archivePop, [0, 1], [1.04, 1]) : 1})`,
              }}
            >
              <div style={{ height: 9, width: '100%', backgroundColor: '#F2ECE2' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${progressBarWidth}%`,
                    backgroundColor: archived ? PALETTE.sage : PALETTE.terracotta,
                  }}
                />
              </div>

              <div style={{ padding: isWide ? '34px 36px 38px' : '36px 38px 40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
                  <div>
                    <div
                      style={{
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: isWide ? 32 : 34,
                        color: archived ? '#2F4D32' : PALETTE.inkPrimary,
                      }}
                    >
                      {archived ? '✓ 已加標籤並自動歸檔' : '已存進待整理'}
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 21 : 23, color: PALETTE.inkMuted, marginTop: 6 }}>
                      @taipei.coffee.notes · {archived ? '不再堆積在待整理' : '點一下標籤即可完成分類'}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '12px 24px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.terracottaSoft,
                      color: PALETTE.terracotta,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: isWide ? 22 : 24,
                    }}
                  >
                    ✎ 筆記
                  </div>
                </div>

                {/* Calm Editorial Tag Pills */}
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  <div
                    style={{
                      padding: '15px 30px',
                      borderRadius: 999,
                      backgroundColor: archived ? PALETTE.terracotta : PALETTE.terracottaSoft,
                      color: archived ? '#FFFDF9' : '#9E4226',
                      border: `2px solid ${PALETTE.terracotta}`,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: isWide ? 26 : 28,
                      transform: `scale(${archived ? interpolate(archivePop, [0, 1], [0.88, 1]) : 1})`,
                      boxShadow: archived ? '0 10px 24px rgba(196, 93, 62, 0.3)' : 'none',
                    }}
                  >
                    {archived ? '✓ #台北咖啡' : '✦ +#台北咖啡'}
                  </div>
                  <div
                    style={{
                      padding: '15px 28px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.paperSurface,
                      border: `1.5px solid ${PALETTE.paperBorder}`,
                      color: PALETTE.inkSecondary,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: isWide ? 24 : 26,
                    }}
                  >
                    + 手沖
                  </div>
                  <div
                    style={{
                      padding: '15px 28px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.paperSurface,
                      border: `1.5px solid ${PALETTE.paperBorder}`,
                      color: PALETTE.inkSecondary,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: isWide ? 24 : 26,
                    }}
                  >
                    #好店名單
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
    </ResponsiveIvoryStage>
  );
};

/**
 * ACT 4 (0 - 192f / 8.0 - 11.2s): Instant Search ("布丁") + Categorized Index & Origami Companions
 * 0-108f:   Typing "布" @ 30f -> "布丁" @ 46f -> 2 matched cards pop @ 58f & 66f ("找到 2 篇")
 * 108-192f: Calm warm-paper tags + authors directory + subtle Origami Companions strip (NO gold dragon!)
 * On 16:9: Left-title / Right-floating-UI widescreen layout!
 */
const Act4SearchAndIndex: React.FC<{ aspect: V3RAspect }> = ({ aspect }) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';

  const isIndexPhase = frame >= 108;

  const searchIn = spring({ frame, fps, config: { damping: 14, stiffness: 185 } });
  const typedText = frame < 30 ? '' : frame < 46 ? '布' : '布丁';
  const showCaret = frame < 60 && Math.floor(frame / 8) % 2 === 0;
  const resultsIn = spring({ frame: frame - 58, fps, config: { damping: 13, stiffness: 180 } });
  const result2In = spring({ frame: frame - 66, fps, config: { damping: 13, stiffness: 180 } });

  const idxHeaderIn = spring({ frame: frame - 108, fps, config: { damping: 14, stiffness: 190 } });
  const companionIn = spring({ frame: frame - 144, fps, config: { damping: 14, stiffness: 185 } });

  // Updated v1.0.2 calm warm-paper editorial tags with subtle terracotta accent on primary tag
  const TAGS = [
    { name: '#台北咖啡', count: 8, primary: true },
    { name: '#設計靈感', count: 6, primary: false },
    { name: '#京都散步', count: 5, primary: false },
    { name: '#AI工作流', count: 4, primary: false },
    { name: '#拉麵名單', count: 3, primary: false },
  ];

  const AUTHORS = [
    { char: '台', name: '台北巷弄咖啡誌', handle: '@taipei.coffee.notes', count: '6 篇' },
    { char: '林', name: '林森設計筆記', handle: '@ui.craft.studio', count: '5 篇' },
    { char: '京', name: '京都慢旅手札', handle: '@kyoto.slowtravel', count: '4 篇' },
  ];

  return (
    <ResponsiveIvoryStage aspect={aspect}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: isWide ? '0 124px' : '0 64px',
        }}
      >
        {!isIndexPhase ? (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: isWide ? 'row' : 'column',
              alignItems: 'center',
              justifyContent: isWide ? 'space-between' : 'center',
              gap: isWide ? 72 : 0,
            }}
          >
            {/* Title Column */}
            <div
              style={{
                flex: isWide ? '0 0 580px' : undefined,
                textAlign: isWide ? 'left' : 'center',
                marginBottom: isWide ? 0 : 42,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: isWide ? 24 : 28,
                  color: PALETTE.terracotta,
                  letterSpacing: 2,
                  marginBottom: 14,
                  opacity: searchIn,
                }}
              >
                關鍵字即時搜尋
              </div>
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: isWide ? 66 : 68,
                  lineHeight: 1.24,
                  color: PALETTE.inkPrimary,
                  transform: `translateY(${interpolate(searchIn, [0, 1], [40, 0])}px)`,
                  opacity: searchIn,
                }}
              >
                {isWide ? (
                  <>
                    打兩個字，
                    <br />
                    <span style={{ color: PALETTE.terracotta }}>立刻找到</span>
                  </>
                ) : (
                  '打兩個字，立刻找到'
                )}
              </div>
              {isWide ? (
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 25,
                    color: PALETTE.inkSecondary,
                    marginTop: 20,
                    lineHeight: 1.5,
                    opacity: searchIn,
                  }}
                >
                  貼文內文、個人筆記與作者名稱，
                  <br />
                  打字立刻幫你標出關鍵字
                </div>
              ) : null}
            </div>

            {/* Search Capsule + Matched Results Column */}
            <div style={{ flex: isWide ? 1 : undefined, width: isWide ? undefined : '100%', maxWidth: isWide ? 960 : undefined }}>
              {/* Search Capsule */}
              <div
                style={{
                  width: '100%',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 999,
                  border: `3px solid ${PALETTE.terracotta}`,
                  padding: isWide ? '20px 32px' : '24px 36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: '0 20px 48px rgba(196, 93, 62, 0.16)',
                  marginBottom: isWide ? 24 : 34,
                  transform: `scale(${interpolate(searchIn, [0, 1], [0.92, 1])})`,
                  opacity: searchIn,
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: isWide ? 28 : 32 }}>🔍</span>
                  <span
                    style={{
                      fontFamily: FONT_SANS,
                      fontWeight: typedText ? 700 : 400,
                      fontSize: isWide ? 30 : 34,
                      color: typedText ? PALETTE.inkPrimary : PALETTE.inkMuted,
                    }}
                  >
                    {typedText || '搜尋貼文、筆記或作者…'}
                    {showCaret ? <span style={{ color: PALETTE.terracotta }}>|</span> : null}
                  </span>
                </div>
                {frame >= 58 ? (
                  <span
                    style={{
                      padding: '8px 20px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.terracottaSoft,
                      color: PALETTE.terracotta,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: isWide ? 20 : 22,
                      opacity: resultsIn,
                    }}
                  >
                    找到 2 篇
                  </span>
                ) : null}
              </div>

              {/* Matched Card 1 */}
              <div
                style={{
                  width: '100%',
                  backgroundColor: '#FFFFFF',
                  borderRadius: isWide ? 28 : 32,
                  border: `2px solid ${PALETTE.paperBorder}`,
                  padding: isWide ? '24px 30px' : '28px 32px',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 20px 44px rgba(42,33,24,0.08)',
                  marginBottom: isWide ? 18 : 22,
                  transform: `translateY(${interpolate(resultsIn, [0, 1], [54, 0])}px)`,
                  opacity: resultsIn,
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ position: 'absolute', top: -1, right: 34 }}>
                  <svg width="24" height="36" viewBox="0 0 13 20">
                    <polygon points="0,0 13,0 13,20 6.5,15.2 0,20" fill={PALETTE.terracotta} />
                  </svg>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 23 : 26, color: PALETTE.inkPrimary, marginBottom: 8 }}>
                  台北巷弄咖啡誌{' '}
                  <span style={{ fontWeight: 400, fontSize: isWide ? 19 : 21, color: PALETTE.inkMuted }}>
                    @taipei.coffee.notes
                  </span>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 23 : 26, lineHeight: 1.55, color: PALETTE.inkPrimary, marginBottom: 12 }}>
                  大安區靜巷八席手沖吧台，微苦焦糖<Mark>布丁</Mark>收尾非常平衡。
                </div>
                <div
                  style={{
                    backgroundColor: PALETTE.paperSurface,
                    borderLeft: `5px solid ${PALETTE.terracotta}`,
                    borderRadius: 10,
                    padding: '10px 16px',
                    fontFamily: FONT_SERIF,
                    fontSize: isWide ? 20 : 22,
                    color: PALETTE.inkSecondary,
                  }}
                >
                  筆記：週末約朋友去，招牌<Mark>布丁</Mark>每天限量要早點到！
                </div>
              </div>

              {/* Matched Card 2 */}
              <div
                style={{
                  width: '100%',
                  backgroundColor: '#FFFFFF',
                  borderRadius: isWide ? 28 : 32,
                  border: `2px solid ${PALETTE.paperBorder}`,
                  padding: isWide ? '22px 30px' : '26px 32px',
                  boxShadow: '0 16px 38px rgba(42,33,24,0.06)',
                  transform: `translateY(${interpolate(result2In, [0, 1], [54, 0])}px)`,
                  opacity: result2In,
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 23 : 26, color: PALETTE.inkPrimary, marginBottom: 8 }}>
                  京都慢旅手札{' '}
                  <span style={{ fontWeight: 400, fontSize: isWide ? 19 : 21, color: PALETTE.inkMuted }}>
                    @kyoto.slowtravel
                  </span>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 22 : 25, lineHeight: 1.52, color: PALETTE.inkPrimary }}>
                  鴨川旁昭和純喫茶，深焙咖啡配硬質手工<Mark>布丁</Mark>，窗外整片秋日銀杏。
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Phase 2: Categorized Index + Subtle Origami Companions Strip */
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: isWide ? 'row' : 'column',
              alignItems: 'center',
              justifyContent: isWide ? 'space-between' : 'center',
              gap: isWide ? 72 : 0,
            }}
          >
            {/* Title Column */}
            <div
              style={{
                flex: isWide ? '0 0 580px' : undefined,
                textAlign: isWide ? 'left' : 'center',
                marginBottom: isWide ? 0 : 36,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: isWide ? 24 : 28,
                  color: PALETTE.terracotta,
                  letterSpacing: 2,
                  marginBottom: 14,
                  opacity: idxHeaderIn,
                }}
              >
                分類索引・紙藝小夥伴
              </div>
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: isWide ? 64 : 64,
                  lineHeight: 1.24,
                  color: PALETTE.inkPrimary,
                  transform: `translateY(${interpolate(idxHeaderIn, [0, 1], [36, 0])}px)`,
                  opacity: idxHeaderIn,
                }}
              >
                {isWide ? (
                  <>
                    標籤與作者，
                    <br />
                    <span style={{ color: PALETTE.terracotta }}>整齊歸位</span>
                  </>
                ) : (
                  '標籤與作者，整齊歸位'
                )}
              </div>
              {isWide ? (
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 24,
                    color: PALETTE.inkSecondary,
                    marginTop: 20,
                    lineHeight: 1.5,
                    opacity: idxHeaderIn,
                  }}
                >
                  自動整理所有標籤與創作者，
                  <br />
                  收藏文章還能順手解鎖摺紙小夥伴陪你讀
                </div>
              ) : null}
            </div>

            {/* Tags + Authors + Origami Companion Column */}
            <div style={{ flex: isWide ? 1 : undefined, width: isWide ? undefined : '100%', maxWidth: isWide ? 960 : undefined }}>
              {/* Calm Warm-Paper Editorial Tag Pills */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: isWide ? 'flex-start' : 'center',
                  gap: isWide ? 12 : 14,
                  marginBottom: isWide ? 24 : 32,
                }}
              >
                {TAGS.map((tag, i) => {
                  const s = spring({ frame: frame - 114 - i * 5, fps, config: { damping: 12, stiffness: 220 } });
                  return (
                    <div
                      key={tag.name}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: isWide ? '12px 22px' : '14px 26px',
                        borderRadius: 999,
                        backgroundColor: tag.primary ? PALETTE.terracottaSoft : '#FFFFFF',
                        border: `1.5px solid ${tag.primary ? PALETTE.terracotta : PALETTE.paperBorder}`,
                        color: tag.primary ? '#9E4226' : PALETTE.inkPrimary,
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: isWide ? 23 : 27,
                        boxShadow: '0 6px 16px rgba(42,33,24,0.05)',
                        transform: `scale(${interpolate(s, [0, 1], [0.7, 1])})`,
                        opacity: s,
                      }}
                    >
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: 99,
                          backgroundColor: tag.primary ? PALETTE.terracotta : '#B3A694',
                        }}
                      />
                      <span>{tag.name}</span>
                      <span style={{ opacity: 0.65, fontSize: isWide ? 19 : 22 }}>{tag.count}</span>
                    </div>
                  );
                })}
              </div>

              {/* Authors Directory Card */}
              <div
                style={{
                  width: '100%',
                  backgroundColor: '#FFFFFF',
                  borderRadius: isWide ? 28 : 34,
                  border: `2px solid ${PALETTE.paperBorder}`,
                  boxShadow: '0 22px 48px rgba(42,33,24,0.08)',
                  overflow: 'hidden',
                  marginBottom: isWide ? 18 : 24,
                }}
              >
                {AUTHORS.map((a, idx) => {
                  const rowS = spring({ frame: frame - 128 - idx * 6, fps, config: { damping: 14, stiffness: 190 } });
                  return (
                    <div
                      key={a.handle}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: isWide ? '18px 28px' : '22px 32px',
                        borderTop: idx > 0 ? `1.5px solid ${PALETTE.paperBorder}` : 'none',
                        transform: `translateX(${interpolate(rowS, [0, 1], [60, 0])}px)`,
                        opacity: rowS,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                        <div
                          style={{
                            width: isWide ? 52 : 60,
                            height: isWide ? 52 : 60,
                            borderRadius: 99,
                            backgroundColor: PALETTE.paperSurface,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontFamily: FONT_SERIF,
                            fontWeight: 700,
                            fontSize: isWide ? 23 : 26,
                            color: PALETTE.terracotta,
                          }}
                        >
                          {a.char}
                        </div>
                        <div>
                          <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: isWide ? 23 : 27, color: PALETTE.inkPrimary }}>
                            {a.name}
                          </div>
                          <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 18 : 20, color: PALETTE.inkMuted }}>
                            {a.handle}
                          </div>
                        </div>
                      </div>
                      <span
                        style={{
                          padding: '7px 18px',
                          borderRadius: 999,
                          backgroundColor: PALETTE.paperSurface,
                          fontFamily: FONT_SANS,
                          fontWeight: 700,
                          fontSize: isWide ? 19 : 21,
                          color: PALETTE.inkSecondary,
                        }}
                      >
                        {a.count} ›
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Subtle Origami Companions Strip (Paper Crane & Coffee Shiba — ZERO Gold Dragon spoiler!) */}
              <div
                style={{
                  width: '100%',
                  backgroundColor: '#FFFDF9',
                  borderRadius: isWide ? 24 : 28,
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  padding: isWide ? '14px 24px' : '18px 28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: '0 12px 30px rgba(42,33,24,0.06)',
                  transform: `translateY(${interpolate(companionIn, [0, 1], [32, 0])}px)`,
                  opacity: companionIn,
                  boxSizing: 'border-box',
                }}
              >
                <div>
                  <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: isWide ? 22 : 26, color: PALETTE.inkPrimary }}>
                    紙藝小夥伴陪讀
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: isWide ? 17 : 20, color: PALETTE.inkMuted, marginTop: 4 }}>
                    收藏與整理可集紙箋，解鎖書桌摺紙夥伴
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  {['companions/paper-crane.jpg', 'companions/coffee-shiba.jpg'].map((src) => (
                    <div
                      key={src}
                      style={{
                        width: isWide ? 64 : 78,
                        height: isWide ? 64 : 78,
                        borderRadius: 18,
                        overflow: 'hidden',
                        border: `1.5px solid ${PALETTE.paperBorder}`,
                        backgroundColor: PALETTE.paperSurface,
                      }}
                    >
                      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </AbsoluteFill>
    </ResponsiveIvoryStage>
  );
};

/**
 * ACT 5 (0 - 108f / 11.2 - 13.0s): Apple "Don't Blink" Trust Triple-Beat Slam
 * 0-36f:   免登入帳號 (Ivory + Sage)
 * 36-72f:  完全無廣告 (Terracotta Punch)
 * 72-108f: 純本機儲存 (Charcoal Night-Read Punch)
 */
const Act5TrustBeat: React.FC<{ aspect: V3RAspect }> = ({ aspect }) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';

  const beat = frame < 36 ? 0 : frame < 72 ? 1 : 2;
  const localFrame = frame - beat * 36;
  const pop = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 260 } });

  const configs = [
    {
      bg: '#FAF7F2',
      badgeBg: PALETTE.sageSoft,
      badgeFg: '#2F4D32',
      badge: '✓ 零盜帳風險',
      title: '免登入帳號',
      titleColor: PALETTE.inkPrimary,
      sub: '不用輸入 Threads 或 IG 密碼',
      subColor: PALETTE.inkSecondary,
    },
    {
      bg: PALETTE.terracotta,
      badgeBg: 'rgba(255,253,249,0.2)',
      badgeFg: '#FFFDF9',
      badge: '✓ 純粹安靜',
      title: '完全無廣告',
      titleColor: '#FFFDF9',
      sub: '沒有插頁廣告・不追蹤你的行為',
      subColor: 'rgba(255,253,249,0.9)',
    },
    {
      bg: '#1A1714',
      badgeBg: 'rgba(224,122,95,0.22)',
      badgeFg: '#F3B69D',
      badge: '✓ 支援米白／夜讀雙主題',
      title: '純本機儲存',
      titleColor: '#FAF7F2',
      sub: '資料只留手機・隨時匯出備份',
      subColor: '#B8AEA2',
    },
  ];

  const cfg = configs[beat];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: cfg.bg,
        justifyContent: 'center',
        alignItems: 'center',
        padding: isWide ? '0 120px' : '0 72px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          transform: `scale(${interpolate(pop, [0, 1], [1.2, 1])})`,
          opacity: pop,
        }}
      >
        <div
          style={{
            padding: '12px 32px',
            borderRadius: 999,
            backgroundColor: cfg.badgeBg,
            color: cfg.badgeFg,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: isWide ? 28 : 30,
            letterSpacing: 2,
            marginBottom: isWide ? 28 : 34,
          }}
        >
          {cfg.badge}
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: isWide ? 142 : 130,
            color: cfg.titleColor,
            letterSpacing: 4,
            lineHeight: 1.12,
          }}
        >
          {cfg.title}
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: isWide ? 36 : 36,
            color: cfg.subColor,
            marginTop: 28,
          }}
        >
          {cfg.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * ACT 6 (0 - 120f / 13.0 - 15.0s): Sunlit Warm Ivory Finale
 * App Icon + 脆 箋(ㄐㄧㄢ) + Tagline + Google Play CTA + Trust Footer + Web PWA note
 */
const Act6IvoryFinale: React.FC<{ aspect: V3RAspect }> = ({ aspect }) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isWide = aspect === '16x9';

  const iconIn = spring({ frame: frame - 2, fps, config: { damping: 14, stiffness: 170 } });
  const textIn = spring({ frame: frame - 12, fps, config: { damping: 14, stiffness: 165 } });
  const ctaIn = spring({ frame: frame - 24, fps, config: { damping: 13, stiffness: 180 } });
  const ctaPulse = 1 + Math.sin((frame - 36) * 0.14) * 0.018 * (frame > 36 ? 1 : 0);

  return (
    <ResponsiveIvoryStage aspect={aspect} accentIntensity={1.25}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 68px' }}>
        {/* App Icon + Brand Wordmark */}
        <div
          style={{
            display: 'flex',
            flexDirection: isWide ? 'row' : 'column',
            alignItems: 'center',
            gap: isWide ? 34 : 30,
            marginBottom: isWide ? 26 : 22,
          }}
        >
          <div
            style={{
              width: isWide ? 168 : 210,
              height: isWide ? 168 : 210,
              borderRadius: isWide ? 42 : 52,
              overflow: 'hidden',
              backgroundColor: '#FAF7F2',
              border: '2px solid #E4D9C8',
              boxShadow: '0 28px 60px rgba(42, 33, 24, 0.16), 0 8px 20px rgba(196, 93, 62, 0.12)',
              transform: `scale(${interpolate(iconIn, [0, 1], [0.74, 1])})`,
              opacity: iconIn,
            }}
          >
            <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>

          <div
            style={{
              transform: `translateY(${interpolate(textIn, [0, 1], [30, 0])}px)`,
              opacity: textIn,
            }}
          >
            <BrandWordmarkOnlyJian fontSize={isWide ? 114 : 112} />
          </div>
        </div>

        {/* Tagline */}
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: isWide ? 40 : 39,
            color: PALETTE.inkSecondary,
            marginTop: isWide ? 8 : 6,
            marginBottom: isWide ? 44 : 52,
            textAlign: 'center',
            opacity: textIn,
          }}
        >
          把滑過的 Threads 好文，好好留住。
        </div>

        {/* Official-Style Google Play CTA Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 18,
            padding: isWide ? '22px 52px' : '24px 54px',
            borderRadius: 999,
            backgroundColor: PALETTE.terracotta,
            boxShadow: '0 20px 44px rgba(196, 93, 62, 0.34)',
            transform: `scale(${interpolate(ctaIn, [0, 1], [0.84, 1]) * ctaPulse})`,
            opacity: ctaIn,
          }}
        >
          <svg width="32" height="34" viewBox="0 0 36 38" fill="none">
            <path d="M2.2 1.8C1.7 2.4 1.4 3.3 1.4 4.5V33.5C1.4 34.7 1.7 35.6 2.2 36.2L2.4 36.4L19.4 19.4V18.6L2.4 1.6L2.2 1.8Z" fill="#FFFDF9" />
            <path d="M25.1 25.1L19.4 19.4V18.6L25.1 12.9L25.3 13L32 16.8C33.9 17.9 33.9 19.7 32 20.8L25.3 24.9L25.1 25.1Z" fill="#FFE6D5" />
            <path d="M25.3 24.9L19.4 19L2.2 36.2C2.9 36.9 4.1 37 5.5 36.2L25.3 24.9Z" fill="#FFD3C2" />
            <path d="M25.3 13.1L5.5 1.8C4.1 1 2.9 1.1 2.2 1.8L19.4 19L25.3 13.1Z" fill="#FFFFFF" />
          </svg>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: isWide ? 34 : 36,
              color: '#FFFDF9',
              letterSpacing: 1.5,
            }}
          >
            Google Play 免費下載
          </span>
        </div>

        {/* Trust Footer Chips */}
        <div
          style={{
            display: 'flex',
            gap: 20,
            marginTop: isWide ? 34 : 40,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: isWide ? 24 : 25,
            color: PALETTE.inkSecondary,
            opacity: ctaIn,
          }}
        >
          <span>免登入</span>
          <span>·</span>
          <span>無廣告</span>
          <span>·</span>
          <span>資料只留手機</span>
        </div>

        {/* Web PWA Note (Google Play 16:9 stays platform-neutral; Threads 9:16 mentions iPhone) */}
        <div
          style={{
            marginTop: 14,
            fontFamily: FONT_SANS,
            fontSize: isWide ? 20 : 22,
            color: PALETTE.inkMuted,
            letterSpacing: 0.8,
            opacity: ctaIn,
          }}
        >
          {isWide ? '另支援電腦瀏覽器網頁版' : '另支援電腦／iPhone 網頁版'}
        </div>
      </AbsoluteFill>
    </ResponsiveIvoryStage>
  );
};

export const V3RemasteredFilm: React.FC<{ aspect: V3RAspect }> = ({ aspect }) => {
  ensureFontsLoaded();
  return (
    <AbsoluteFill style={{ backgroundColor: '#FAF7F2' }}>
      {/* Exact original V3 music & sound effects (15.0s, frame-locked!) */}
      <Audio src={staticFile('kinetic-audio-v3.wav')} volume={0.95} />

      {/* 0.0 - 2.5s: Kinetic Pain-Point Slam + Terracotta Curtain Wipe */}
      <Sequence from={0} durationInFrames={150}>
        <Act1KineticHook aspect={aspect} />
      </Sequence>

      {/* 2.5 - 4.5s: Sunlit Ivory Brand Hero Reveal */}
      <Sequence from={150} durationInFrames={120}>
        <Act2PaperReveal aspect={aspect} />
      </Sequence>

      {/* 4.5 - 8.0s: Share Sheet Tap -> QuickSave Auto-Archive */}
      <Sequence from={270} durationInFrames={210}>
        <Act3KineticShare aspect={aspect} />
      </Sequence>

      {/* 8.0 - 11.2s: Instant Search ("布丁") + Index & Origami Companions */}
      <Sequence from={480} durationInFrames={192}>
        <Act4SearchAndIndex aspect={aspect} />
      </Sequence>

      {/* 11.2 - 13.0s: Trust Triple-Beat Slam */}
      <Sequence from={672} durationInFrames={108}>
        <Act5TrustBeat aspect={aspect} />
      </Sequence>

      {/* 13.0 - 15.0s: Sunlit Ivory Finale */}
      <Sequence from={780} durationInFrames={120}>
        <Act6IvoryFinale aspect={aspect} />
      </Sequence>
    </AbsoluteFill>
  );
};
