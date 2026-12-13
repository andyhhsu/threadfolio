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

export const Scene3QuickSave: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const phoneIn = spring({ frame: frame - 6, fps, config: { damping: 15, stiffness: 110 } });

  // Phase A (0-58): Threads post + Android Share Sheet -> tap 脆箋 icon at frame 42
  // Phase B (58-165): 脆箋 feed + 3-second QuickSaveBar -> tap +#台北咖啡 at frame 108 -> auto-archive!
  const shareSheetIn = spring({ frame: frame - 14, fps, config: { damping: 16, stiffness: 130 } });
  const tapShareIcon = frame >= 38 && frame <= 56;
  const shareRipple = interpolate(frame, [38, 56], [0.4, 2.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shareRippleOpacity = interpolate(frame, [38, 56], [0.75, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const inCuijian = frame >= 58;
  const cuijianFade = interpolate(frame, [56, 66], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const quickBarIn = spring({ frame: frame - 66, fps, config: { damping: 16, stiffness: 140 } });
  const tagTapped = frame >= 112;
  const tapTagRipple = interpolate(frame, [108, 126], [0.3, 2.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tapTagOpacity = interpolate(frame, [108, 126], [0.75, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Countdown bar shrinks from 100% -> 40% then locks to 100% sage green once tapped
  const barProgress = tagTapped
    ? 1
    : interpolate(frame, [70, 112], [1, 0.38], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const exitOpacity = interpolate(frame, [152, 165], [1, 0], {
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
      {/* Top Editorial Feature Heading */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          marginBottom: 44,
          opacity: headerIn,
          transform: `translateY(${interpolate(headerIn, [0, 1], [28, 0])}px)`,
        }}
      >
        <div
          style={{
            padding: '8px 24px',
            borderRadius: 999,
            backgroundColor: PALETTE.terracottaSoft,
            marginBottom: 20,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 24,
              color: PALETTE.terracotta,
              letterSpacing: 2,
            }}
          >
            01 · 零打擾秒存
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 66,
            color: PALETTE.inkPrimary,
            letterSpacing: 1,
          }}
        >
          小飛機分享，3 秒歸類
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 30,
            color: PALETTE.inkSecondary,
            marginTop: 14,
          }}
        >
          不打斷滑脆節奏・加標籤自動歸檔
        </div>
      </div>

      {/* Sleek Android Phone Frame */}
      <div
        style={{
          transform: `translateY(${interpolate(phoneIn, [0, 1], [110, 0])}px) scale(${interpolate(
            phoneIn,
            [0, 1],
            [0.94, 1]
          )})`,
          opacity: phoneIn,
        }}
      >
        <PhoneFrame screenBg={inCuijian ? PALETTE.paperBg : '#FFFFFF'}>
          {/* PHASE A: Simulated Threads Post + Android Share Sheet */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#FFFFFF',
              padding: '26px 28px',
              opacity: 1 - cuijianFade,
            }}
          >
            {/* Threads minimal top */}
            <div
              style={{
                textAlign: 'center',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 28,
                color: '#141414',
                marginBottom: 26,
              }}
            >
              Threads
            </div>

            {/* Simulated Threads Post */}
            <div style={{ display: 'flex', gap: 18 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 99,
                  backgroundColor: '#F3ECE0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: 26,
                  color: PALETTE.terracotta,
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
                    fontSize: 24,
                    color: '#141414',
                    marginBottom: 8,
                  }}
                >
                  taipei.coffee.notes <span style={{ color: '#999', fontWeight: 400 }}>2h</span>
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 24,
                    lineHeight: 1.55,
                    color: '#1E1E1E',
                    marginBottom: 18,
                  }}
                >
                  大安區靜巷裡藏著一間只有八個座位的手沖吧台，下午三點陽光斜射超療癒，布丁微苦焦糖收尾非常平衡。
                  <span style={{ color: '#2E6BD9' }}> #台北咖啡 #手沖</span>
                </div>

                {/* Warm illustrated photo preview block */}
                <div
                  style={{
                    width: '100%',
                    height: 250,
                    borderRadius: 20,
                    background:
                      'linear-gradient(135deg, #D9BFA3 0%, #B4825A 48%, #5D3D27 100%)',
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'flex-end',
                    padding: 20,
                    boxSizing: 'border-box',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: -40,
                      right: -20,
                      width: 200,
                      height: 200,
                      borderRadius: 999,
                      background: 'rgba(255,244,225,0.22)',
                    }}
                  />
                  <div
                    style={{
                      fontFamily: FONT_SERIF,
                      fontSize: 22,
                      color: '#FFFDF8',
                      letterSpacing: 1,
                    }}
                  >
                    ☕ 大安巷弄手沖吧台・衣索比亞水洗
                  </div>
                </div>

                {/* Action icons row with highlighted paper airplane */}
                <div
                  style={{
                    display: 'flex',
                    gap: 32,
                    marginTop: 22,
                    alignItems: 'center',
                    color: '#333',
                    fontSize: 24,
                  }}
                >
                  <span>♡ 1.2K</span>
                  <span>💬 48</span>
                  <span>↻ 92</span>
                  <span
                    style={{
                      padding: '6px 14px',
                      borderRadius: 99,
                      backgroundColor: PALETTE.terracottaSoft,
                      color: PALETTE.terracotta,
                      fontWeight: 700,
                    }}
                  >
                    ✈ 分享
                  </span>
                </div>
              </div>
            </div>

            {/* Android Share Sheet Overlay */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: `rgba(0,0,0,${interpolate(shareSheetIn, [0, 1], [0, 0.38])})`,
                display: 'flex',
                alignItems: 'flex-end',
              }}
            >
              <div
                style={{
                  width: '100%',
                  backgroundColor: '#FAF7F2',
                  borderTopLeftRadius: 38,
                  borderTopRightRadius: 38,
                  padding: '22px 32px 42px',
                  transform: `translateY(${interpolate(shareSheetIn, [0, 1], [340, 0])}px)`,
                  boxShadow: '0 -12px 36px rgba(0,0,0,0.16)',
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 6,
                    borderRadius: 99,
                    backgroundColor: '#D6C9B6',
                    margin: '0 auto 22px',
                  }}
                />
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 24,
                    color: PALETTE.inkPrimary,
                    marginBottom: 24,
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
                      gap: 12,
                      position: 'relative',
                    }}
                  >
                    {tapShareIcon ? (
                      <div
                        style={{
                          position: 'absolute',
                          top: 8,
                          width: 96,
                          height: 96,
                          borderRadius: 999,
                          backgroundColor: PALETTE.terracotta,
                          transform: `scale(${shareRipple})`,
                          opacity: shareRippleOpacity,
                        }}
                      />
                    ) : null}
                    <div
                      style={{
                        width: 108,
                        height: 108,
                        borderRadius: 28,
                        overflow: 'hidden',
                        border: `3.5px solid ${PALETTE.terracotta}`,
                        boxShadow: '0 10px 26px rgba(196,93,62,0.28)',
                        transform: tapShareIcon ? 'scale(0.93)' : 'scale(1)',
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
                        fontSize: 23,
                        color: PALETTE.terracotta,
                      }}
                    >
                      脆箋
                    </span>
                  </div>

                  {/* Muted sibling share targets */}
                  {['LINE', '備忘錄', '複製連結'].map((label) => (
                    <div
                      key={label}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 12,
                        opacity: 0.45,
                      }}
                    >
                      <div
                        style={{
                          width: 96,
                          height: 96,
                          borderRadius: 26,
                          backgroundColor: '#E8DFD1',
                        }}
                      />
                      <span
                        style={{
                          fontFamily: FONT_SANS,
                          fontSize: 21,
                          color: PALETTE.inkSecondary,
                        }}
                      >
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* PHASE B: Authentic 脆箋 Feed + 3-Second QuickSaveBar */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: PALETTE.paperBg,
              padding: '22px 26px',
              opacity: cuijianFade,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Polished Masthead */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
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
                  padding: '10px 22px',
                  borderRadius: 999,
                  backgroundColor: PALETTE.terracotta,
                  color: '#FFFDF9',
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 20,
                }}
              >
                + 收連結
              </div>
            </div>

            {/* Search Capsule */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: `1.5px solid ${PALETTE.paperBorder}`,
                borderRadius: 999,
                padding: '15px 22px',
                fontFamily: FONT_SANS,
                fontSize: 21,
                color: PALETTE.inkMuted,
                marginBottom: 18,
              }}
            >
              搜尋內文、筆記、@作者或 #標籤…
            </div>

            {/* Status Tabs */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 22 }}>
              {[
                { label: '待整理', count: tagTapped ? 0 : 1, active: !tagTapped },
                { label: '全部', count: 12, active: tagTapped },
                { label: '精選', count: 4, active: false },
                { label: '歸檔', count: tagTapped ? 12 : 11, active: false },
              ].map((t) => (
                <div
                  key={t.label}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 999,
                    backgroundColor: t.active ? PALETTE.inkPrimary : '#FFFFFF',
                    color: t.active ? PALETTE.paperBg : PALETTE.inkSecondary,
                    border: `1.5px solid ${t.active ? PALETTE.inkPrimary : PALETTE.paperBorder}`,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 20,
                  }}
                >
                  {t.label} {t.count}
                </div>
              ))}
            </div>

            {/* Newly Saved Editorial Card */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 28,
                border: `1.5px solid ${PALETTE.paperBorder}`,
                padding: '24px 26px',
                boxShadow: '0 8px 28px rgba(42,33,24,0.06)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 99,
                    backgroundColor: PALETTE.paperSurface,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_SERIF,
                    fontWeight: 700,
                    fontSize: 22,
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
                      fontSize: 22,
                      color: PALETTE.inkPrimary,
                    }}
                  >
                    台北巷弄咖啡誌
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 18,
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
                  fontSize: 22,
                  lineHeight: 1.58,
                  color: PALETTE.inkPrimary,
                  marginBottom: 18,
                }}
              >
                大安區靜巷裡藏著一間只有八個座位的手沖吧台，下午三點陽光斜射超療癒，布丁微苦焦糖收尾非常平衡。
              </div>

              <div
                style={{
                  width: '100%',
                  height: 210,
                  borderRadius: 18,
                  background:
                    'linear-gradient(135deg, #DEC5A8 0%, #B7845B 52%, #593924 100%)',
                  marginBottom: 16,
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  padding: '18px 22px',
                  boxSizing: 'border-box',
                }}
              >
                {/* Soft sunlit diagonal beam */}
                <div
                  style={{
                    position: 'absolute',
                    top: -40,
                    right: -20,
                    width: 240,
                    height: 240,
                    borderRadius: 999,
                    background:
                      'radial-gradient(circle, rgba(255,247,232,0.34) 0%, rgba(255,247,232,0) 70%)',
                  }}
                />
                <div
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: 21,
                    color: '#FFFDF8',
                    letterSpacing: 1,
                    zIndex: 2,
                  }}
                >
                  大安巷弄手沖・衣索比亞水洗
                </div>
                <svg
                  width="54"
                  height="54"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="rgba(255,253,248,0.88)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ zIndex: 2 }}
                >
                  <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                  <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                  <line x1="6" y1="2" x2="6" y2="4" />
                  <line x1="10" y1="2" x2="10" y2="4" />
                  <line x1="14" y1="2" x2="14" y2="4" />
                </svg>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                {tagTapped ? (
                  <div
                    style={{
                      padding: '6px 16px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.terracottaSoft,
                      color: '#9E4226',
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 18,
                    }}
                  >
                    ● #台北咖啡
                  </div>
                ) : (
                  <div
                    style={{
                      padding: '6px 16px',
                      borderRadius: 999,
                      border: `1.5px dashed ${PALETTE.paperBorder}`,
                      color: PALETTE.inkMuted,
                      fontFamily: FONT_SANS,
                      fontSize: 18,
                    }}
                  >
                    +台北咖啡
                  </div>
                )}
              </div>
            </div>

            {/* 3-Second Floating QuickSaveBar */}
            <div
              style={{
                position: 'absolute',
                left: 22,
                right: 22,
                bottom: 24,
                backgroundColor: '#FFFDF9',
                borderRadius: 28,
                border: `1.5px solid #D6C9B6`,
                overflow: 'hidden',
                boxShadow: '0 18px 42px rgba(42,33,24,0.22)',
                transform: `translateY(${interpolate(quickBarIn, [0, 1], [200, 0])}px)`,
                opacity: quickBarIn,
              }}
            >
              {/* Animated 3s countdown hairline */}
              <div style={{ height: 5, width: '100%', backgroundColor: PALETTE.paperSurface }}>
                <div
                  style={{
                    height: '100%',
                    width: `${barProgress * 100}%`,
                    backgroundColor: tagTapped ? PALETTE.sage : PALETTE.terracotta,
                  }}
                />
              </div>

              <div style={{ padding: '18px 22px 20px' }}>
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
                        width: 34,
                        height: 34,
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
                          fontSize: 21,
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
                        @taipei.coffee.notes · {tagTapped ? '整理完成' : '3 秒後自動收起'}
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

                {/* 1-tap suggested hashtag chips */}
                <div style={{ display: 'flex', gap: 10, position: 'relative' }}>
                  <div style={{ position: 'relative' }}>
                    {frame >= 108 && frame <= 126 ? (
                      <div
                        style={{
                          position: 'absolute',
                          left: 34,
                          top: -8,
                          width: 56,
                          height: 56,
                          borderRadius: 999,
                          backgroundColor: PALETTE.terracotta,
                          transform: `scale(${tapTagRipple})`,
                          opacity: tapTagOpacity,
                        }}
                      />
                    ) : null}
                    <div
                      style={{
                        padding: '8px 18px',
                        borderRadius: 999,
                        backgroundColor: tagTapped
                          ? PALETTE.terracotta
                          : PALETTE.terracottaSoft,
                        color: tagTapped ? '#FFFDF9' : PALETTE.terracotta,
                        border: `1.5px ${tagTapped ? 'solid' : 'dashed'} ${PALETTE.terracotta}`,
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: 19,
                      }}
                    >
                      {tagTapped ? '✓ #台北咖啡' : '✦ +台北咖啡'}
                    </div>
                  </div>

                  {['✦ +手沖', '#設計靈感', '#好店名單'].map((chip) => (
                    <div
                      key={chip}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 999,
                        backgroundColor: PALETTE.paperSurface,
                        color: PALETTE.inkSecondary,
                        fontFamily: FONT_SANS,
                        fontSize: 18,
                      }}
                    >
                      {chip}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </PhoneFrame>
      </div>
    </AbsoluteFill>
  );
};
