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

export const Act3MacroShare: React.FC = () => {
  const frame = useCurrentFrame(); // 0..336 @ 60fps (5.6s)
  const { fps } = useVideoConfig();

  const hudIn = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const phoneEnter = spring({ frame: frame - 6, fps, config: { damping: 15, stiffness: 90 } });

  // 3D Camera Macro Choreography:
  // Frames 0..115: Macro dive onto bottom Android Share Sheet (scale 1.24, tilted -18deg Y, shifted up so bottom fills spotlight)
  // Frames 115..336: Orbit smoothly to +16deg Y, pull back slightly so 3D extruded QuickSaveBar hovers dramatically out in space!
  const orbitProgress = interpolate(frame, [108, 156], [0, 1], {
    easing: Easing.bezier(0.22, 1, 0.36, 1),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const rotX = interpolate(orbitProgress, [0, 1], [15, 11]);
  const rotY = interpolate(orbitProgress, [0, 1], [-19, 17]);
  const rotZ = interpolate(orbitProgress, [0, 1], [-2.2, 1.8]);
  const camScale =
    interpolate(phoneEnter, [0, 1], [0.82, 1]) *
    interpolate(orbitProgress, [0, 1], [1.22, 1.05]);
  const camY =
    interpolate(phoneEnter, [0, 1], [180, 0]) +
    interpolate(orbitProgress, [0, 1], [-135, 38]);

  const sheen = interpolate(frame, [0, 336], [0.05, 0.95]);

  // Share tap at frame 100 (8.46s global)
  const shareSheetIn = spring({ frame: frame - 18, fps, config: { damping: 16, stiffness: 110 } });
  const isShareTapping = frame >= 96 && frame <= 122;
  const shareRippleScale = interpolate(frame, [96, 122], [0.4, 2.3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shareRippleAlpha = interpolate(frame, [96, 122], [0.85, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Transition inside screen from Threads -> 脆箋 at frame 118
  const cuijianOpacity = interpolate(frame, [114, 130], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 3D Pop-Out QuickSaveBar extrudes out of glass at frame 140 (9.13s global)
  const quickPopSpring = spring({
    frame: frame - 140,
    fps,
    config: { damping: 13, stiffness: 120 },
  });
  const quickZ = interpolate(quickPopSpring, [0, 1], [0, 96]);

  // Tap +#台北咖啡 at frame 234 (10.70s global)
  const tagTapped = frame >= 234;
  const tagTapRipple = interpolate(frame, [232, 262], [0.3, 2.4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tagTapAlpha = interpolate(frame, [232, 262], [0.9, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const countdownRatio = tagTapped
    ? 1
    : interpolate(frame, [145, 234], [1, 0.36], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const exitOpacity = interpolate(frame, [312, 336], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 3D Floating QuickSaveBar rendered at translateZ(96px) in front of glass!
  const floatingQuickBar =
    frame >= 136 ? (
      <div
        style={{
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: 54,
          transformStyle: 'preserve-3d',
          transform: `translateZ(${quickZ}px) scale(${interpolate(
            quickPopSpring,
            [0, 1],
            [0.92, 1.04]
          )})`,
          opacity: quickPopSpring,
        }}
      >
        {/* Parallax drop shadow cast onto the phone screen behind */}
        <div
          style={{
            position: 'absolute',
            inset: 6,
            borderRadius: 30,
            backgroundColor: 'rgba(18, 14, 10, 0.45)',
            filter: 'blur(26px)',
            transform: `translateZ(${-quickZ + 4}px) translateY(22px)`,
          }}
        />

        {/* Actual 3D Floating QuickSave Card */}
        <div
          style={{
            backgroundColor: '#FFFDF9',
            borderRadius: 30,
            border: `2px solid ${tagTapped ? PALETTE.sage : PALETTE.terracotta}`,
            boxShadow:
              '0 24px 55px rgba(0, 0, 0, 0.42), 0 0 0 1px rgba(255,255,255,0.6) inset',
            overflow: 'hidden',
          }}
        >
          {/* Animated 3s progress hairline */}
          <div style={{ height: 6, width: '100%', backgroundColor: '#EFE7DA' }}>
            <div
              style={{
                height: '100%',
                width: `${countdownRatio * 100}%`,
                backgroundColor: tagTapped ? PALETTE.sage : PALETTE.terracotta,
                boxShadow: `0 0 14px ${tagTapped ? PALETTE.sage : PALETTE.terracotta}`,
              }}
            />
          </div>

          <div style={{ padding: '20px 24px 22px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 99,
                    backgroundColor: PALETTE.sageSoft,
                    color: PALETTE.sage,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: 20,
                  }}
                >
                  ✓
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 22,
                      color: PALETTE.inkPrimary,
                    }}
                  >
                    {tagTapped ? '已加標籤並自動歸檔' : '已秒存至待整理'}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 16,
                      color: PALETTE.inkMuted,
                    }}
                  >
                    @taipei.coffee.notes · {tagTapped ? '自動移入歸檔書庫' : '3 秒不打擾快選'}
                  </div>
                </div>
              </div>
              <div
                style={{
                  padding: '8px 16px',
                  borderRadius: 999,
                  backgroundColor: PALETTE.terracottaSoft,
                  color: PALETTE.terracotta,
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 18,
                }}
              >
                ✎ 筆記
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                {frame >= 232 && frame <= 262 ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: 44,
                      top: -8,
                      width: 56,
                      height: 56,
                      borderRadius: 999,
                      backgroundColor: PALETTE.terracotta,
                      transform: `scale(${tagTapRipple})`,
                      opacity: tagTapAlpha,
                    }}
                  />
                ) : null}
                <div
                  style={{
                    padding: '9px 20px',
                    borderRadius: 999,
                    backgroundColor: tagTapped
                      ? PALETTE.terracotta
                      : PALETTE.terracottaSoft,
                    color: tagTapped ? '#FFFDF9' : PALETTE.terracotta,
                    border: `2px ${tagTapped ? 'solid' : 'dashed'} ${PALETTE.terracotta}`,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 19,
                    boxShadow: tagTapped
                      ? '0 6px 20px rgba(196, 93, 62, 0.35)'
                      : 'none',
                  }}
                >
                  {tagTapped ? '✓ #台北咖啡' : '✦ +台北咖啡'}
                </div>
              </div>

              {['✦ +手沖', '#好店名單'].map((c) => (
                <div
                  key={c}
                  style={{
                    padding: '9px 16px',
                    borderRadius: 999,
                    backgroundColor: PALETTE.paperSurface,
                    color: PALETTE.inkSecondary,
                    fontFamily: FONT_SANS,
                    fontSize: 18,
                  }}
                >
                  {c}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ) : null;

  return (
    <KeynoteStage spotlightIntensity={1.1}>
      <AbsoluteFill
        style={{
          alignItems: 'center',
          opacity: exitOpacity,
        }}
      >
        {/* Top Keynote Floating Callout HUD */}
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
            transform: `translateY(${interpolate(hudIn, [0, 1], [-26, 0])}px)`,
          }}
        >
          <div
            style={{
              padding: '8px 24px',
              borderRadius: 999,
              background: 'rgba(224, 122, 95, 0.16)',
              border: '1px solid rgba(224, 122, 95, 0.42)',
              marginBottom: 16,
            }}
          >
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 22,
                color: '#F09A82',
                letterSpacing: 3,
              }}
            >
              01 · INSTANT CAPTURE
            </span>
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 66,
              background: 'linear-gradient(180deg, #FFFDF9 0%, #E2D2BC 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: 1.5,
            }}
          >
            小飛機一鍵秒存，3 秒歸位
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 28,
              color: 'rgba(216, 206, 192, 0.78)',
              marginTop: 10,
            }}
          >
            自動擷取貼文 #Hashtag・點標籤即刻自動歸檔
          </div>
        </div>

        {/* 3D Tilted Titanium Phone with Macro Zoom & Z-Axis Pop-Out */}
        <Phone3DRig
          rotateX={rotX}
          rotateY={rotY}
          rotateZ={rotZ}
          scale={camScale}
          translateY={camY}
          screenBg={cuijianOpacity > 0.5 ? PALETTE.paperBg : '#121212'}
          darkStatus={cuijianOpacity <= 0.5}
          sheenProgress={sheen}
          popOutLayer={floatingQuickBar}
        >
          {/* PHASE 1: Dark Threads App + Android Share Sheet */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#101010',
              padding: '24px 28px',
              opacity: 1 - cuijianOpacity,
            }}
          >
            <div
              style={{
                textAlign: 'center',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 26,
                color: '#F5F5F5',
                marginBottom: 22,
              }}
            >
              Threads
            </div>

            <div style={{ display: 'flex', gap: 16 }}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 99,
                  backgroundColor: '#26221E',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: 24,
                  color: '#E07A5F',
                  flexShrink: 0,
                }}
              >
                咖
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 22,
                    color: '#F5F5F5',
                    marginBottom: 8,
                  }}
                >
                  taipei.coffee.notes <span style={{ color: '#777', fontWeight: 400 }}>2h</span>
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 23,
                    lineHeight: 1.54,
                    color: '#E6E6E6',
                    marginBottom: 16,
                  }}
                >
                  大安區靜巷裡八席手沖吧台，陽光斜射超療癒，微苦焦糖布丁收尾非常平衡。
                  <span style={{ color: '#E07A5F' }}> #台北咖啡 #手沖</span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: 220,
                    borderRadius: 20,
                    background:
                      'linear-gradient(135deg, #CFAF8E 0%, #9E6B43 52%, #472D1B 100%)',
                  }}
                />
              </div>
            </div>

            {/* Android Share Sheet */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(0,0,0,0.52)',
                display: 'flex',
                alignItems: 'flex-end',
              }}
            >
              <div
                style={{
                  width: '100%',
                  backgroundColor: '#1E1B18',
                  borderTopLeftRadius: 40,
                  borderTopRightRadius: 40,
                  borderTop: '1.5px solid rgba(255,240,220,0.16)',
                  padding: '22px 32px 54px',
                  transform: `translateY(${interpolate(shareSheetIn, [0, 1], [380, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 6,
                    borderRadius: 99,
                    backgroundColor: 'rgba(255,255,255,0.22)',
                    margin: '0 auto 22px',
                  }}
                />
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 24,
                    color: '#F4EFE6',
                    marginBottom: 28,
                  }}
                >
                  分享貼文至
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-around',
                    alignItems: 'center',
                  }}
                >
                  {/* Highlighted 脆箋 Share Target */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 14,
                      position: 'relative',
                    }}
                  >
                    {isShareTapping ? (
                      <div
                        style={{
                          position: 'absolute',
                          top: 8,
                          width: 108,
                          height: 108,
                          borderRadius: 999,
                          backgroundColor: '#E07A5F',
                          transform: `scale(${shareRippleScale})`,
                          opacity: shareRippleAlpha,
                        }}
                      />
                    ) : null}
                    <div
                      style={{
                        width: 118,
                        height: 118,
                        borderRadius: 30,
                        overflow: 'hidden',
                        border: '3.5px solid #E07A5F',
                        boxShadow: '0 0 36px rgba(224, 122, 95, 0.55)',
                        transform: isShareTapping ? 'scale(0.91)' : 'scale(1)',
                      }}
                    >
                      <Img
                        src={staticFile('icon.png')}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: 24,
                        color: '#F8B39E',
                      }}
                    >
                      脆箋
                    </span>
                  </div>

                  {['訊息', '備忘錄', '更多'].map((lbl) => (
                    <div
                      key={lbl}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 14,
                        opacity: 0.35,
                      }}
                    >
                      <div
                        style={{
                          width: 102,
                          height: 102,
                          borderRadius: 26,
                          backgroundColor: '#332E2A',
                        }}
                      />
                      <span
                        style={{
                          fontFamily: FONT_SANS,
                          fontSize: 21,
                          color: '#ABA397',
                        }}
                      >
                        {lbl}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* PHASE 2: 脆箋 Warm Paper Feed underneath the 3D floating QuickSaveBar */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: PALETTE.paperBg,
              padding: '22px 26px',
              opacity: cuijianOpacity,
            }}
          >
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
                    border: `1px solid ${PALETTE.paperBorder}`,
                  }}
                />
                <span
                  style={{
                    fontFamily: FONT_SERIF,
                    fontWeight: 700,
                    fontSize: 38,
                    color: PALETTE.inkPrimary,
                  }}
                >
                  脆箋
                </span>
                <span
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 20,
                    color: PALETTE.inkMuted,
                    marginTop: 6,
                  }}
                >
                  共 12 箋
                </span>
              </div>
              <div
                style={{
                  padding: '9px 20px',
                  borderRadius: 999,
                  backgroundColor: PALETTE.terracotta,
                  color: '#FFFDF9',
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 19,
                }}
              >
                + 收連結
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              {[
                { label: '待整理', count: tagTapped ? 0 : 1, active: !tagTapped },
                { label: '全部', count: 12, active: tagTapped },
                { label: '精選', count: 4, active: false },
                { label: '歸檔', count: tagTapped ? 12 : 11, active: false },
              ].map((t) => (
                <div
                  key={t.label}
                  style={{
                    padding: '9px 18px',
                    borderRadius: 999,
                    backgroundColor: t.active ? PALETTE.inkPrimary : '#FFFFFF',
                    color: t.active ? PALETTE.paperBg : PALETTE.inkSecondary,
                    border: `1.5px solid ${t.active ? PALETTE.inkPrimary : PALETTE.paperBorder}`,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 19,
                  }}
                >
                  {t.label} {t.count}
                </div>
              ))}
            </div>

            {/* Saved Card inside screen */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 28,
                border: `1.5px solid ${PALETTE.paperBorder}`,
                padding: '22px 24px',
                boxShadow: '0 8px 26px rgba(42,33,24,0.06)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 99,
                    backgroundColor: PALETTE.paperSurface,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_SERIF,
                    fontWeight: 700,
                    fontSize: 21,
                    color: PALETTE.terracotta,
                  }}
                >
                  台
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 21,
                      color: PALETTE.inkPrimary,
                    }}
                  >
                    台北巷弄咖啡誌
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 17,
                      color: PALETTE.inkMuted,
                    }}
                  >
                    @taipei.coffee.notes · 剛剛
                  </div>
                </div>
              </div>

              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 21,
                  lineHeight: 1.56,
                  color: PALETTE.inkPrimary,
                  marginBottom: 16,
                }}
              >
                大安區靜巷裡八席手沖吧台，陽光斜射超療癒，微苦焦糖布丁收尾非常平衡。
              </div>

              <div
                style={{
                  width: '100%',
                  height: 190,
                  borderRadius: 18,
                  background:
                    'linear-gradient(135deg, #DEC5A8 0%, #B7845B 52%, #593924 100%)',
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: '16px 20px',
                  boxSizing: 'border-box',
                }}
              >
                <span style={{ fontFamily: FONT_SERIF, fontSize: 19, color: '#FFFDF8' }}>
                  大安巷弄手沖・衣索比亞水洗
                </span>
              </div>
            </div>
          </div>
        </Phone3DRig>
      </AbsoluteFill>
    </KeynoteStage>
  );
};
