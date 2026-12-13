import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';

const DRIFTING_SAVES = [
  { top: 210, left: 72, rotate: -4, author: '@taipei.foodie', text: '大安區巷弄這間布丁超強，下午三點就賣完…' },
  { top: 430, left: 480, rotate: 3.5, author: '@ai.daily.tw', text: '10 個讓工作效率翻倍的提示詞架構分享…' },
  { top: 1270, left: 95, rotate: 2.5, author: '@kyoto.walk', text: '鴨川清晨六點半必去豆餅老店路線整理…' },
  { top: 1470, left: 430, rotate: -3, author: '@design.notes', text: '做完這 5 個介面細節調整，留存率直接翻倍…' },
];

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgeProgress = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const line1Progress = spring({ frame: frame - 10, fps, config: { damping: 15, stiffness: 130 } });
  const line2Progress = spring({ frame: frame - 26, fps, config: { damping: 14, stiffness: 125 } });
  const subProgress = spring({ frame: frame - 44, fps, config: { damping: 16, stiffness: 120 } });

  const exitOpacity = interpolate(frame, [88, 105], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.darkBg,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        opacity: exitOpacity,
      }}
    >
      {/* Subtle warm radial glow */}
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(196,93,62,0.18) 0%, rgba(22,20,18,0) 68%)',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      />

      {/* Drifting chaotic saved cards evoking "lost bookmarks" */}
      {DRIFTING_SAVES.map((card, i) => {
        const driftY = interpolate(frame, [0, 105], [0, -70 - i * 15]);
        const cardOpacity = interpolate(frame, [0, 18, 82, 105], [0, 0.22, 0.16, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return (
          <div
            key={card.author}
            style={{
              position: 'absolute',
              top: card.top,
              left: card.left,
              width: 520,
              padding: '24px 28px',
              borderRadius: 24,
              backgroundColor: PALETTE.darkCard,
              border: `1.5px solid ${PALETTE.darkBorder}`,
              transform: `translateY(${driftY}px) rotate(${card.rotate}deg)`,
              opacity: cardOpacity,
              filter: 'blur(1.2px)',
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 21,
                color: PALETTE.darkSub,
                marginBottom: 8,
              }}
            >
              {card.author}
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 25,
                color: PALETTE.darkText,
                lineHeight: 1.5,
              }}
            >
              {card.text}
            </div>
          </div>
        );
      })}

      {/* Center Kinetic Editorial Hook */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '0 76px',
          textAlign: 'center',
          zIndex: 5,
        }}
      >
        <div
          style={{
            padding: '12px 28px',
            borderRadius: 999,
            backgroundColor: 'rgba(224,122,95,0.16)',
            border: '1.5px solid rgba(224,122,95,0.45)',
            marginBottom: 42,
            opacity: badgeProgress,
            transform: `translateY(${interpolate(badgeProgress, [0, 1], [24, 0])}px)`,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 26,
              color: PALETTE.terracottaLight,
              letterSpacing: 2,
            }}
          >
            滑脆日常的真實困擾
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 80,
            lineHeight: 1.28,
            color: PALETTE.darkText,
            letterSpacing: 1.5,
            opacity: line1Progress,
            transform: `translateY(${interpolate(line1Progress, [0, 1], [40, 0])}px)`,
          }}
        >
          按了一堆珍藏…
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 84,
            lineHeight: 1.32,
            color: PALETTE.terracottaLight,
            letterSpacing: 1.5,
            marginTop: 14,
            opacity: line2Progress,
            transform: `translateY(${interpolate(line2Progress, [0, 1], [44, 0])}px)`,
          }}
        >
          回頭卻再也找不到？
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 32,
            lineHeight: 1.6,
            color: PALETTE.darkSub,
            marginTop: 40,
            opacity: subProgress,
            transform: `translateY(${interpolate(subProgress, [0, 1], [26, 0])}px)`,
          }}
        >
          沒分類、沒筆記、不能搜尋
          <br />
          好文章全沉進珍藏大海裡
        </div>
      </div>
    </AbsoluteFill>
  );
};
