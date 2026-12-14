import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';
import { IvoryStudioStage } from './IvoryStudioStage';

/**
 * Scene 1 (0 - 150f / 0.0 - 2.5s): Apple Kinetic Editorial Pain-Point Slam
 * 0-54f:   「滑 Threads 又按了珍藏？」
 * 54-102f: 「上次那家店……」 + ghost saved cards drifting
 * 102-150f: 「找 · 不 · 到。」 triple beat punch + terracotta bookmark wipe
 */
export const Act1KineticHook: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase = frame < 54 ? 0 : frame < 102 ? 1 : 2;

  // Phase 0 springs
  const p0In = spring({ frame, fps, config: { damping: 14, stiffness: 210 } });
  const p0Sub = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 190 } });

  // Phase 1 springs
  const p1In = spring({ frame: frame - 54, fps, config: { damping: 14, stiffness: 220 } });

  // Phase 2 triple slam ("找" @ 102f, "不" @ 113f, "到。" @ 124f)
  const slam1 = spring({ frame: frame - 102, fps, config: { damping: 11, stiffness: 260 } });
  const slam2 = spring({ frame: frame - 113, fps, config: { damping: 11, stiffness: 260 } });
  const slam3 = spring({ frame: frame - 124, fps, config: { damping: 11, stiffness: 260 } });

  // Terracotta Bookmark Curtain Wipe at 136 - 150f
  const wipeX = interpolate(frame, [136, 150], [1180, -80], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <IvoryStudioStage>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 76px',
        }}
      >
        {phase === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                transform: `translateY(${interpolate(p0In, [0, 1], [70, 0])}px)`,
                opacity: p0In,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: 98,
                  color: PALETTE.inkPrimary,
                }}
              >
                滑
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 82,
                  color: '#FFFDF9',
                  backgroundColor: PALETTE.terracotta,
                  padding: '10px 36px',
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
                fontSize: 96,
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
            {/* Ghostly disorganized saved items behind */}
            {[
              { top: 340, left: 74, text: '大安區焦糖布丁手沖咖啡廳…', rot: -3.5 },
              { top: 1360, right: 78, text: '京都鴨川清晨散步路線清單…', rot: 2.8 },
            ].map((card, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  top: card.top,
                  left: card.left,
                  right: card.right,
                  padding: '22px 30px',
                  borderRadius: 24,
                  backgroundColor: 'rgba(255,255,255,0.72)',
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  fontFamily: FONT_SANS,
                  fontSize: 27,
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
                fontSize: 32,
                color: PALETTE.terracotta,
                letterSpacing: 4,
                marginBottom: 24,
                opacity: p1In,
              }}
            >
              三天後想回頭看
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 94,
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
                fontSize: 36,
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
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 22 }}>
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
                    fontSize: 176,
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
                width: interpolate(slam3, [0, 1], [0, 520]),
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
            width: 1300,
            backgroundColor: PALETTE.terracotta,
            zIndex: 20,
          }}
        />
      ) : null}
    </IvoryStudioStage>
  );
};
