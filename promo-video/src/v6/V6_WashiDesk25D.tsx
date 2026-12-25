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

/**
 * V6: 13.0s @ 60fps = 780 frames
 * 2.5D Sunlit Washi Desk Origami Companions + 7-Tap Secret Dragon Teaser
 */
export const V6_WASHI_25D_FRAMES = 780;

/* Shared 2.5D Sunlit Washi Desk Background with Parallax Pan & Dust Motes */
const SunlitDeskBackdrop: React.FC<{
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
  panY?: number;
  totalFrames: number;
  dimTop?: boolean;
}> = ({
  zoomFrom = 1.04,
  zoomTo = 1.13,
  panX = -18,
  panY = -22,
  totalFrames,
  dimTop = true,
}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, totalFrames], [zoomFrom, zoomTo], {
    extrapolateRight: 'clamp',
  });
  const tx = interpolate(frame, [0, totalFrames], [0, panX], {
    extrapolateRight: 'clamp',
  });
  const ty = interpolate(frame, [0, totalFrames], [0, panY], {
    extrapolateRight: 'clamp',
  });

  const motes = [
    { x: 180, y: 420, size: 7, speed: 0.9 },
    { x: 460, y: 560, size: 9, speed: 1.2 },
    { x: 780, y: 380, size: 6, speed: 0.75 },
    { x: 310, y: 880, size: 8, speed: 1.1 },
    { x: 860, y: 760, size: 7, speed: 0.95 },
  ];

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#D8C7AE' }}>
      <Img
        src={staticFile('washi-desk-stage.jpg')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
        }}
      />

      {/* Soft sunlit atmospheric vignette ensuring WCAG contrast for top editorial headline */}
      {dimTop ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(24,20,16,0.72) 0%, rgba(24,20,16,0.34) 27%, rgba(250,247,242,0.0) 48%, rgba(24,20,16,0.36) 100%)',
          }}
        />
      ) : null}

      {/* Warm diagonal golden sunbeam shimmer */}
      <div
        style={{
          position: 'absolute',
          inset: -120,
          background:
            'linear-gradient(125deg, rgba(255,244,214,0.22) 0%, rgba(255,244,214,0.06) 38%, transparent 65%)',
          transform: `translateX(${Math.sin(frame / 42) * 22}px)`,
          pointerEvents: 'none',
        }}
      />

      {/* Floating dust motes in morning light */}
      {motes.map((m, idx) => {
        const dy = -((frame * m.speed) % 140);
        const op = 0.28 + 0.25 * Math.sin(frame / 18 + idx * 1.4);
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: m.x + Math.sin(frame / 28 + idx) * 18,
              top: m.y + dy,
              width: m.size,
              height: m.size,
              borderRadius: 999,
              backgroundColor: '#FFF7E4',
              opacity: op,
              boxShadow: '0 0 14px rgba(255,245,215,0.8)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* Scene 1 (0–186f, 3.1s): 3 Paper-Craft Companions Awaken on the Sunlit Washi Notebook */
const SceneOrigamiDeskAwaken: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleIn = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });
  const subIn = spring({ frame: frame - 14, fps, config: { damping: 16, stiffness: 170 } });

  const puppets = [
    {
      id: 'christmas-penguin',
      label: '聖誕小企鵝',
      x: 150,
      y: 1090,
      size: 270,
      delay: 10,
      hopPhase: 0,
    },
    {
      id: 'coffee-shiba',
      label: '手沖咖啡柴犬',
      x: 415,
      y: 930,
      size: 295,
      delay: 24,
      hopPhase: 1.9,
    },
    {
      id: 'paper-crane',
      label: '和紙千鶴',
      x: 680,
      y: 1125,
      size: 255,
      delay: 38,
      hopPhase: 3.6,
    },
  ];

  return (
    <AbsoluteFill>
      <SunlitDeskBackdrop totalFrames={186} zoomFrom={1.03} zoomTo={1.12} panX={-24} panY={-18} />

      {/* Top Crisp Editorial Copy */}
      <div
        style={{
          position: 'absolute',
          top: 138,
          left: 64,
          right: 64,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 68,
            lineHeight: 1.24,
            color: '#FFFDF9',
            opacity: interpolate(titleIn, [0, 0.45], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${interpolate(titleIn, [0, 1], [28, 0])}px)`,
          }}
        >
          在 Threads 存下的每篇好文
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 72,
            lineHeight: 1.24,
            color: '#FFD7C2',
            marginTop: 8,
            opacity: interpolate(subIn, [0, 0.45], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${interpolate(subIn, [0, 1], [26, 0])}px)`,
          }}
        >
          都會摺成桌上的小夥伴
        </div>
      </div>

      {/* 2.5D Origami Figurines with Dynamic Contact Shadows on the Open Washi Pages */}
      {puppets.map((p) => {
        const pop = spring({
          frame: frame - p.delay,
          fps,
          config: { damping: 12, stiffness: 195 },
        });
        const localT = Math.max(0, frame - p.delay - 22);
        const hopWave = Math.max(0, Math.sin(localT / 9 + p.hopPhase));
        const liftY = hopWave * 24;
        const tilt = Math.sin(localT / 12 + p.hopPhase) * 4.5;
        const shadowScale = interpolate(liftY, [0, 24], [1, 0.68]);
        const shadowOp = interpolate(liftY, [0, 24], [0.34, 0.14]);

        return (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: p.x,
              top: p.y,
              width: p.size,
              height: p.size + 64,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: interpolate(pop, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
              transform: `scale(${interpolate(pop, [0, 1], [0.65, 1])})`,
            }}
          >
            {/* Ground Contact Shadow on Washi Paper */}
            <div
              style={{
                position: 'absolute',
                bottom: 50,
                width: p.size * 0.56,
                height: 24,
                borderRadius: 999,
                backgroundColor: '#3A2B1C',
                filter: 'blur(7px)',
                opacity: shadowOp,
                transform: `scale(${shadowScale})`,
              }}
            />
            <Img
              src={staticFile(`companions/sprites/${p.id}.png`)}
              style={{
                width: p.size,
                height: p.size,
                objectFit: 'contain',
                transform: `translateY(${-liftY}px) rotate(${tilt}deg)`,
                filter: 'drop-shadow(0 16px 22px rgba(42,30,18,0.25))',
              }}
            />
            <div
              style={{
                marginTop: 8,
                padding: '6px 18px',
                borderRadius: 999,
                backgroundColor: 'rgba(255, 253, 249, 0.92)',
                border: `1.5px solid ${PALETTE.paperBorder}`,
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 22,
                color: PALETTE.inkPrimary,
                boxShadow: '0 8px 18px rgba(31,29,26,0.12)',
              }}
            >
              {p.label}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* Scene 2 (186–396f, 3.5s): 2.5D Floating Saved Post Card + Strolling Shiba + 5s Auto-Archive */
const SceneDeskCardAndStroll: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame, fps, config: { damping: 15, stiffness: 175 } });
  const tagSelected = frame >= 68;
  const tagPop = tagSelected
    ? spring({ frame: frame - 68, fps, config: { damping: 11, stiffness: 240 } })
    : 0;

  // Shiba strolls smoothly from left to right along top edge of the card, then double-hops on tag archive!
  const strollX = interpolate(frame, [0, 68, 190], [64, 340, 560], {
    extrapolateRight: 'clamp',
  });
  const walkHop = frame < 68 ? Math.abs(Math.sin(frame / 5.5)) * 12 : 0;
  const celebrateHop =
    frame >= 68 && frame < 116 ? Math.abs(Math.sin(((frame - 68) / 48) * Math.PI * 2)) * 28 : 0;
  const totalLift = walkHop + celebrateHop;

  return (
    <AbsoluteFill>
      <SunlitDeskBackdrop totalFrames={210} zoomFrom={1.12} zoomTo={1.04} panX={20} panY={14} />

      <div
        style={{
          position: 'absolute',
          top: 136,
          left: 64,
          right: 64,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 66,
            color: '#FFFDF9',
            lineHeight: 1.24,
          }}
        >
          分享 5 秒貼標，自動歸檔
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 30,
            color: '#F3E7D8',
            marginTop: 12,
          }}
        >
          整理文章同步集紙箋，解鎖 15 款和紙夥伴
        </div>
      </div>

      {/* 2.5D Floating Tactile Reading Card */}
      <div
        style={{
          position: 'absolute',
          left: 74,
          right: 74,
          top: 640,
          transform: `translateY(${interpolate(cardIn, [0, 1], [90, 0])}px) scale(${interpolate(
            cardIn,
            [0, 1],
            [0.9, 1]
          )})`,
          opacity: interpolate(cardIn, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        {/* Strolling Origami Shiba perched right on the top edge of the card */}
        <div
          style={{
            position: 'absolute',
            top: -146,
            left: strollX,
            width: 162,
            height: 162,
            zIndex: 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {tagSelected ? (
            <div
              style={{
                position: 'absolute',
                top: -36 - interpolate(tagPop, [0, 1], [0, 16]),
                padding: '6px 18px',
                borderRadius: 999,
                backgroundColor: PALETTE.terracotta,
                color: '#FFFDF9',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 24,
                opacity: interpolate(frame, [68, 82, 168, 195], [0, 1, 1, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                boxShadow: '0 10px 24px rgba(196,93,62,0.34)',
                whiteSpace: 'nowrap',
              }}
            >
              紙箋 +2 ✦
            </div>
          ) : null}

          <div
            style={{
              position: 'absolute',
              bottom: 6,
              width: 82,
              height: 14,
              borderRadius: 999,
              backgroundColor: '#2B2118',
              opacity: 0.26,
              filter: 'blur(4px)',
              transform: `scale(${interpolate(totalLift, [0, 28], [1, 0.62])})`,
            }}
          />

          <Img
            src={staticFile('companions/sprites/coffee-shiba.png')}
            style={{
              width: 154,
              height: 154,
              objectFit: 'contain',
              transform: `translateY(${-totalLift}px)`,
              filter: 'drop-shadow(0 12px 16px rgba(31,24,17,0.25))',
            }}
          />
        </div>

        {/* Crisp Cotton Paper Card */}
        <div
          style={{
            backgroundColor: '#FFFDF9',
            borderRadius: 38,
            border: `2px solid ${PALETTE.paperBorder}`,
            padding: '44px 46px 40px',
            boxShadow: '0 38px 84px rgba(26,20,14,0.26)',
            position: 'relative',
          }}
        >
          {/* Terracotta Bookmark Ribbon */}
          <svg
            width="28"
            height="44"
            viewBox="0 0 14 22"
            style={{ position: 'absolute', top: -2, right: 48 }}
          >
            <polygon points="0,0 14,0 14,22 7,16.8 0,22" fill={PALETTE.terracotta} />
          </svg>

          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 26 }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: 999,
                backgroundColor: PALETTE.paperSurface,
                border: `1.5px solid ${PALETTE.paperBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 30,
                color: PALETTE.terracotta,
              }}
            >
              林
            </div>
            <div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 30,
                  color: PALETTE.inkPrimary,
                }}
              >
                林森設計筆記
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 23,
                  color: '#72695E',
                  marginTop: 2,
                }}
              >
                @ui.craft.studio · 剛從 Threads 收藏
              </div>
            </div>
          </div>

          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 33,
              lineHeight: 1.58,
              color: PALETTE.inkPrimary,
              marginBottom: 28,
            }}
          >
            整理了大稻埕 6 間安靜有插座的獨立咖啡廳，手沖淺焙跟肉桂捲都在水準之上，週末讀書清單直接收這篇。
          </div>

          <div
            style={{
              backgroundColor: PALETTE.paperSurface,
              borderLeft: `6px solid ${PALETTE.terracotta}`,
              borderRadius: 14,
              padding: '18px 22px',
              fontFamily: FONT_SERIF,
              fontSize: 26,
              color: PALETTE.inkSecondary,
              marginBottom: 30,
            }}
          >
            週六下午先去第二間試試耶加雪菲。
          </div>

          {/* 5s Quick-Save Tag Strip */}
          <div
            style={{
              borderTop: `1.5px dashed #D4C6B2`,
              paddingTop: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', gap: 14 }}>
              <div
                style={{
                  padding: '11px 24px',
                  borderRadius: 999,
                  backgroundColor: tagSelected ? PALETTE.terracotta : PALETTE.terracottaSoft,
                  color: tagSelected ? '#FFFDF9' : PALETTE.terracotta,
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 25,
                  transform: `scale(${tagSelected ? interpolate(tagPop, [0, 0.5, 1], [1, 1.12, 1]) : 1})`,
                }}
              >
                #台北咖啡
              </div>
              <div
                style={{
                  padding: '11px 24px',
                  borderRadius: 999,
                  backgroundColor: PALETTE.paperSurface,
                  color: PALETTE.inkSecondary,
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 25,
                }}
              >
                #口袋名單
              </div>
            </div>

            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 23,
                color: tagSelected ? '#456648' : '#72695E',
              }}
            >
              {tagSelected ? '✓ 已自動歸檔' : '輕點標籤即歸檔'}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Scene 3 (396–588f, 3.2s): 7-Tap Brand Stamp Secret Gold-Foil Dragon Easter Egg Teaser */
const SceneSecretDragonTeaser: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Rapid 7 taps across frames 8..64, then golden dragon reveal at frame 68!
  const tapNumber = Math.min(7, Math.max(1, Math.floor(interpolate(frame, [6, 62], [1, 7.9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }))));
  const unlocked = frame >= 66;
  const dragonIn = unlocked
    ? spring({ frame: frame - 66, fps, config: { damping: 12, stiffness: 185 } })
    : 0;
  const stampPulse = !unlocked ? 1 - 0.09 * Math.abs(Math.sin((frame / 8) * Math.PI)) : 1;
  const floatY = unlocked ? Math.sin((frame - 66) / 14) * 10 : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#191613',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 68px',
        overflow: 'hidden',
      }}
    >
      {/* Warm golden foil radial aura once unlocked */}
      <div
        style={{
          position: 'absolute',
          width: 920,
          height: 920,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(212,168,83,0.34) 0%, rgba(196,93,62,0.12) 45%, rgba(25,22,19,0) 72%)',
          opacity: unlocked ? interpolate(dragonIn, [0, 1], [0, 1]) : 0.2,
          transform: `scale(${unlocked ? interpolate(dragonIn, [0, 1], [0.6, 1.08]) : 0.7})`,
        }}
      />

      {!unlocked ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2 }}>
          <div
            style={{
              padding: '12px 28px',
              borderRadius: 999,
              backgroundColor: 'rgba(240,203,117,0.14)',
              border: '1.5px solid rgba(240,203,117,0.36)',
              color: '#F0CB75',
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 26,
              marginBottom: 42,
            }}
          >
            隱藏彩蛋小暗號
          </div>

          <div
            style={{
              width: 196,
              height: 196,
              borderRadius: 46,
              overflow: 'hidden',
              transform: `scale(${stampPulse})`,
              boxShadow: '0 24px 60px rgba(212,168,83,0.28)',
              border: '2px solid rgba(240,203,117,0.5)',
              marginBottom: 38,
            }}
          >
            <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%' }} />
          </div>

          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 64,
              color: '#F4EFE6',
              textAlign: 'center',
            }}
          >
            連點左上角印章 {tapNumber} 下…
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 3,
            transform: `scale(${interpolate(dragonIn, [0, 1], [0.78, 1])})`,
            opacity: interpolate(dragonIn, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <div
            style={{
              padding: '12px 30px',
              borderRadius: 999,
              backgroundColor: '#3A301A',
              border: '1.5px solid #D4A853',
              color: '#F0CB75',
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 26,
              marginBottom: 26,
            }}
          >
            ✦ 隱藏版傳說夥伴甦醒
          </div>

          <Img
            src={staticFile('companions/sprites/secret-dragon.png')}
            style={{
              width: 410,
              height: 410,
              objectFit: 'contain',
              transform: `translateY(${floatY}px)`,
              filter: 'drop-shadow(0 28px 44px rgba(212,168,83,0.34))',
            }}
          />

          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 72,
              color: '#FFFDF9',
              marginTop: 18,
            }}
          >
            金箔小書龍 · 墨麟
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 30,
              color: '#CFC5B6',
              marginTop: 14,
              textAlign: 'center',
            }}
          >
            不進抽卡池 · 連敲七下印章即可免費收編
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* Scene 4 (588–780f, 3.2s): Crisp Editorial Finale with 脆箋（ㄐㄧㄢ） Zhuyin Lockup */
const SceneZhuyinFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconIn = spring({ frame, fps, config: { damping: 14, stiffness: 185 } });
  const copyIn = spring({ frame: frame - 8, fps, config: { damping: 15, stiffness: 170 } });
  const ctaIn = spring({ frame: frame - 18, fps, config: { damping: 14, stiffness: 175 } });

  return (
    <IvoryStudioStage accentIntensity={1.2}>
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 64px',
        }}
      >
        <div
          style={{
            width: 184,
            height: 184,
            borderRadius: 44,
            overflow: 'hidden',
            boxShadow: '0 26px 58px rgba(31,29,26,0.15), 0 0 0 2px rgba(229,220,205,0.9)',
            marginBottom: 38,
            transform: `scale(${iconIn})`,
            backgroundColor: '#FAF7F2',
          }}
        >
          <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%' }} />
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: interpolate(copyIn, [0, 0.45], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${interpolate(copyIn, [0, 1], [22, 0])}px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'center',
              gap: 10,
              lineHeight: 1.05,
            }}
          >
            <span
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 106,
                color: PALETTE.inkPrimary,
                letterSpacing: 8,
              }}
            >
              脆箋
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 500,
                fontSize: 40,
                color: '#72695E',
                letterSpacing: 1,
              }}
            >
              （ㄐㄧㄢ）
            </span>
          </div>

          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 33,
              color: PALETTE.inkSecondary,
              marginTop: 18,
              textAlign: 'center',
            }}
          >
            專為 Threads 讀者打造的私人和紙書庫
          </div>

          <div
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 27,
              color: PALETTE.terracotta,
              marginTop: 22,
              marginBottom: 48,
            }}
          >
            免登入帳號 · 完全零廣告 · 純本機隱私儲存
          </div>
        </div>

        <div
          style={{
            opacity: interpolate(ctaIn, [0, 0.45], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `scale(${interpolate(ctaIn, [0, 1], [0.9, 1])})`,
            padding: '22px 44px',
            borderRadius: 999,
            backgroundColor: PALETTE.inkPrimary,
            color: '#FFFDF9',
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 30,
            boxShadow: '0 22px 48px rgba(31,29,26,0.22)',
          }}
        >
          Android · iPhone · 電腦免費使用
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

export const CuijianV6WashiDesk25D: React.FC = () => {
  ensureFontsLoaded();

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.paperBg }}>
      <Audio src={staticFile('v5b-beat-audio.wav')} volume={0.92} />

      <Sequence from={0} durationInFrames={186}>
        <SceneOrigamiDeskAwaken />
      </Sequence>

      <Sequence from={186} durationInFrames={210}>
        <SceneDeskCardAndStroll />
      </Sequence>

      <Sequence from={396} durationInFrames={192}>
        <SceneSecretDragonTeaser />
      </Sequence>

      <Sequence from={588} durationInFrames={192}>
        <SceneZhuyinFinale />
      </Sequence>
    </AbsoluteFill>
  );
};
