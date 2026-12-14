import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';
import { IvoryStudioStage } from './IvoryStudioStage';

/**
 * Scene 3 (0 - 210f / 4.5 - 8.0s): Kinetic Share -> 3-Second QuickSave Macro UI
 * 0-58f:    Giant kinetic words 「按分享」「3 秒歸檔」
 * 58-135f:  Macro Android Share Sheet card -> finger ripple taps 脆箋 at frame 114 (6.4s)
 * 135-210f: Enlarged 3-Second QuickSaveBar -> taps #台北咖啡 at frame 168 (7.3s) -> Auto-Archive!
 */
export const Act3KineticShare: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const word1 = spring({ frame: frame - 3, fps, config: { damping: 13, stiffness: 210 } });
  const word2 = spring({ frame: frame - 18, fps, config: { damping: 13, stiffness: 210 } });

  const stage = frame < 58 ? 'title' : frame < 135 ? 'share' : 'quicksave';

  // Share card springs
  const shareIn = spring({ frame: frame - 58, fps, config: { damping: 14, stiffness: 165 } });
  const tapProgress = spring({ frame: frame - 114, fps, config: { damping: 12, stiffness: 260 } });
  const iconPressed = frame >= 114 && frame < 126;

  // QuickSaveBar springs
  const qsIn = spring({ frame: frame - 135, fps, config: { damping: 14, stiffness: 175 } });
  const archived = frame >= 168;
  const archivePop = spring({ frame: frame - 168, fps, config: { damping: 12, stiffness: 240 } });

  const countdownWidth = archived
    ? 100
    : interpolate(frame, [138, 168], [100, 48], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <IvoryStudioStage>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '0 64px' }}>
        {stage === 'title' ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 30,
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
                fontSize: 122,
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
                fontSize: 112,
                color: PALETTE.terracotta,
                marginTop: 18,
                transform: `translateY(${interpolate(word2, [0, 1], [60, 0])}px)`,
                opacity: word2,
              }}
            >
              3 秒歸檔
            </div>
          </div>
        ) : null}

        {stage === 'share' ? (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              transform: `translateY(${interpolate(shareIn, [0, 1], [90, 0])}px)`,
              opacity: shareIn,
            }}
          >
            {/* Top label */}
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 28,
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
                fontSize: 66,
                color: PALETTE.inkPrimary,
                marginBottom: 48,
              }}
            >
              點選分享至「脆箋」
            </div>

            {/* Simulated Threads Post Preview Card */}
            <div
              style={{
                width: '100%',
                backgroundColor: '#FFFFFF',
                borderRadius: 34,
                border: `2px solid ${PALETTE.paperBorder}`,
                padding: '32px 36px',
                boxShadow: '0 24px 54px rgba(42,33,24,0.09)',
                marginBottom: 28,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div
                    style={{
                      width: 58,
                      height: 58,
                      borderRadius: 99,
                      backgroundColor: PALETTE.paperSurface,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: FONT_SERIF,
                      fontWeight: 700,
                      fontSize: 25,
                      color: PALETTE.terracotta,
                    }}
                  >
                    台
                  </div>
                  <div>
                    <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 27, color: PALETTE.inkPrimary }}>
                      taipei.coffee.notes
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 21, color: PALETTE.inkMuted }}>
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
                    fontSize: 21,
                  }}
                >
                  ↗ 分享中
                </span>
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, lineHeight: 1.55, color: PALETTE.inkPrimary }}>
                大安區靜巷裡藏著一間八席手沖吧台，下午三點陽光斜射超療癒，微苦焦糖布丁收尾超平衡 #台北咖啡 #手沖
              </div>
            </div>

            {/* Macro Android Share Sheet Drawer */}
            <div
              style={{
                width: '100%',
                backgroundColor: '#FFFDF9',
                borderRadius: 38,
                border: `2px solid #E2D8C7`,
                padding: '30px 36px 38px',
                boxShadow: '0 28px 64px rgba(42,33,24,0.14)',
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 7,
                  borderRadius: 99,
                  backgroundColor: '#D8CEBF',
                  margin: '0 auto 24px',
                }}
              />
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 24,
                  color: PALETTE.inkMuted,
                  marginBottom: 28,
                }}
              >
                分享連結至應用程式
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                {/* Hero Highlighted 脆箋 Share Target */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                  {/* Tap Ripple */}
                  {frame >= 114 ? (
                    <div
                      style={{
                        position: 'absolute',
                        top: -18,
                        width: 174,
                        height: 174,
                        borderRadius: 999,
                        border: `5px solid ${PALETTE.terracotta}`,
                        transform: `scale(${interpolate(tapProgress, [0, 1], [0.7, 1.38])})`,
                        opacity: interpolate(tapProgress, [0, 1], [0.9, 0]),
                      }}
                    />
                  ) : null}
                  <div
                    style={{
                      width: 138,
                      height: 138,
                      borderRadius: 34,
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
                      fontSize: 26,
                      color: PALETTE.terracotta,
                      marginTop: 14,
                    }}
                  >
                    脆箋
                  </span>
                </div>

                {/* Muted sibling apps */}
                {['訊息', '備忘錄', '複製連結'].map((name) => (
                  <div key={name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0.42 }}>
                    <div
                      style={{
                        width: 120,
                        height: 120,
                        borderRadius: 30,
                        backgroundColor: '#EAE2D6',
                      }}
                    />
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 23,
                        color: PALETTE.inkSecondary,
                        marginTop: 14,
                      }}
                    >
                      {name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {stage === 'quicksave' ? (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              transform: `scale(${interpolate(qsIn, [0, 1], [0.9, 1])})`,
              opacity: qsIn,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 28,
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
                fontSize: 66,
                color: PALETTE.inkPrimary,
                marginBottom: 52,
                textAlign: 'center',
              }}
            >
              {archived ? '點一下標籤，自動歸檔' : '3 秒底部快選標籤'}
            </div>

            {/* Enlarged Hero QuickSaveBar */}
            <div
              style={{
                width: '100%',
                backgroundColor: '#FFFFFF',
                borderRadius: 38,
                border: `3px solid ${archived ? PALETTE.sage : PALETTE.terracotta}`,
                boxShadow: archived
                  ? '0 28px 66px rgba(74, 112, 77, 0.2)'
                  : '0 28px 66px rgba(196, 93, 62, 0.18)',
                overflow: 'hidden',
                transform: `scale(${archived ? interpolate(archivePop, [0, 1], [1.04, 1]) : 1})`,
              }}
            >
              {/* Countdown / Success Top Bar */}
              <div style={{ height: 9, width: '100%', backgroundColor: '#F2ECE2' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${countdownWidth}%`,
                    backgroundColor: archived ? PALETTE.sage : PALETTE.terracotta,
                  }}
                />
              </div>

              <div style={{ padding: '36px 38px 40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
                  <div>
                    <div
                      style={{
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: 34,
                        color: archived ? '#2F4D32' : PALETTE.inkPrimary,
                      }}
                    >
                      {archived ? '✓ 已加標籤並自動歸檔' : '已秒存這篇 Threads 貼文'}
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 23, color: PALETTE.inkMuted, marginTop: 6 }}>
                      @taipei.coffee.notes · {archived ? '不再堆積在待整理' : '不操作 3 秒後自動收起'}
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
                      fontSize: 24,
                    }}
                  >
                    ✎ 筆記
                  </div>
                </div>

                {/* Tag Pills Row */}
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
                      fontSize: 28,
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
                      color: PALETTE.inkSecondary,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 26,
                    }}
                  >
                    ✦ +手沖
                  </div>
                  <div
                    style={{
                      padding: '15px 28px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.paperSurface,
                      color: PALETTE.inkSecondary,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 26,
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
    </IvoryStudioStage>
  );
};
