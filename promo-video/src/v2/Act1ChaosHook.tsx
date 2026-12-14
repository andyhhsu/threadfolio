import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_SANS, FONT_SERIF } from '../fonts';
import { KeynoteStage } from './KeynoteStage';

const FLOATING_CARDS = [
  { x: -340, y: -560, z: -220, rx: 18, ry: 24, rz: -8, author: '@taipei.coffee', snippet: '大安區八席手沖吧台，焦糖布丁收尾超平衡…' },
  { x: 320, y: -470, z: -120, rx: -14, ry: -26, rz: 7, author: '@ai.workflow', snippet: '把工作效率拉滿的 7 個自動化提示詞模板…' },
  { x: -370, y: 420, z: -80, rx: 16, ry: 20, rz: 6, author: '@kyoto.slow', snippet: '鴨川清晨六點半沒有觀光客的散步豆餅路線…' },
  { x: 330, y: 520, z: -180, rx: -18, ry: -22, rz: -7, author: '@ui.craft', snippet: '讓產品真正順手的秘訣是減少一次多餘跳轉…' },
  { x: -240, y: -820, z: -340, rx: 22, ry: 15, rz: -12, author: '@tainan.eats', snippet: '台南老屋深夜牛肉湯口袋名單整理…' },
  { x: 260, y: 800, z: -310, rx: -20, ry: -18, rz: 10, author: '@indie.dev', snippet: '獨立開發者第一支上架 Google Play 實戰紀錄…' },
];

export const Act1ChaosHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pillIn = spring({ frame: frame - 8, fps, config: { damping: 16, stiffness: 120 } });
  const line1In = spring({ frame: frame - 22, fps, config: { damping: 15, stiffness: 110 } });
  const line2In = spring({ frame: frame - 46, fps, config: { damping: 14, stiffness: 105 } });
  const subIn = spring({ frame: frame - 74, fps, config: { damping: 16, stiffness: 110 } });

  // Implosive vortex collapse at end of Act 1 (frames 172 -> 204)
  const collapse = interpolate(frame, [172, 202], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const textExitScale = interpolate(collapse, [0, 1], [1, 0.86]);
  const textExitOpacity = interpolate(frame, [178, 202], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <KeynoteStage spotlightIntensity={1 - collapse * 0.3}>
      {/* 3D Spatial Tunnel of Lost Saved Posts */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          perspective: 1350,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 0,
            height: 0,
            transformStyle: 'preserve-3d',
          }}
        >
          {FLOATING_CARDS.map((c, idx) => {
            const enter = spring({
              frame: frame - idx * 4,
              fps,
              config: { damping: 18, stiffness: 90 },
            });
            const floatOffset = Math.sin(frame * 0.03 + idx * 1.4) * 18;
            const curX = c.x * (1 - collapse * 0.96);
            const curY = (c.y + floatOffset) * (1 - collapse * 0.96);
            const curZ = c.z + frame * 0.9 - collapse * 450;
            const cardOpacity =
              interpolate(enter, [0, 1], [0, 0.42]) * (1 - collapse);

            return (
              <div
                key={c.author}
                style={{
                  position: 'absolute',
                  left: -220,
                  top: -90,
                  width: 440,
                  padding: '22px 26px',
                  borderRadius: 26,
                  background:
                    'linear-gradient(135deg, rgba(44, 38, 34, 0.62) 0%, rgba(24, 21, 19, 0.42) 100%)',
                  border: '1.5px solid rgba(242, 213, 168, 0.16)',
                  boxShadow: '0 24px 50px rgba(0,0,0,0.55)',
                  transform: `translate3d(${curX}px, ${curY}px, ${curZ}px) rotateX(${
                    c.rx + frame * 0.05
                  }deg) rotateY(${c.ry}deg) rotateZ(${c.rz}deg)`,
                  opacity: cardOpacity,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 19,
                    color: '#E07A5F',
                    marginBottom: 8,
                  }}
                >
                  {c.author}
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 22,
                    lineHeight: 1.48,
                    color: 'rgba(244, 239, 230, 0.82)',
                  }}
                >
                  {c.snippet}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Center Spotlight Typography */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 72px',
          textAlign: 'center',
          opacity: textExitOpacity,
          transform: `scale(${textExitScale})`,
        }}
      >
        {/* Frosted glass pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 30px',
            borderRadius: 999,
            background: 'rgba(38, 32, 28, 0.76)',
            border: '1.5px solid rgba(224, 122, 95, 0.48)',
            boxShadow: '0 10px 32px rgba(196, 93, 62, 0.22)',
            marginBottom: 46,
            opacity: pillIn,
            transform: `translateY(${interpolate(pillIn, [0, 1], [28, 0])}px)`,
          }}
        >
          <div
            style={{
              width: 11,
              height: 11,
              borderRadius: 99,
              backgroundColor: '#E07A5F',
              boxShadow: '0 0 14px #E07A5F',
            }}
          />
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 24,
              color: '#F3D8B6',
              letterSpacing: 1.5,
            }}
          >
            Threads 重度使用者的痛
          </span>
        </div>

        {/* Metallic Champagne-Ivory Headline */}
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 82,
            lineHeight: 1.26,
            letterSpacing: 2,
            background: 'linear-gradient(180deg, #FFFDF9 0%, #DFCFB9 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            opacity: line1In,
            transform: `translateY(${interpolate(line1In, [0, 1], [46, 0])}px)`,
          }}
        >
          存了一百篇好文
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 84,
            lineHeight: 1.3,
            letterSpacing: 2,
            marginTop: 14,
            background: 'linear-gradient(135deg, #F5B78E 0%, #E07A5F 52%, #C45D3E 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 12px 34px rgba(196, 93, 62, 0.35))',
            opacity: line2In,
            transform: `translateY(${interpolate(line2In, [0, 1], [50, 0])}px)`,
          }}
        >
          想找卻像大海撈針？
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 31,
            lineHeight: 1.65,
            color: 'rgba(216, 206, 192, 0.78)',
            marginTop: 44,
            letterSpacing: 1.2,
            opacity: subIn,
            transform: `translateY(${interpolate(subIn, [0, 1], [28, 0])}px)`,
          }}
        >
          沒有標籤・沒有筆記・無法關鍵字搜尋
          <br />
          你的靈感值得一座真正的私人書庫
        </div>
      </AbsoluteFill>
    </KeynoteStage>
  );
};
