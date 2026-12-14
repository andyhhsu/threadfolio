import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';

export const FeatureGraphic1024x500: React.FC = () => {
  ensureFontsLoaded();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#13110F',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 64px',
        boxSizing: 'border-box',
      }}
    >
      {/* Warm volumetric spotlight */}
      <div
        style={{
          position: 'absolute',
          left: -120,
          top: -220,
          width: 900,
          height: 900,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(236,196,148,0.18) 0%, rgba(196,93,62,0.12) 40%, rgba(19,17,15,0) 72%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -120,
          bottom: -260,
          width: 780,
          height: 780,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(196,93,62,0.22) 0%, rgba(19,17,15,0) 68%)',
        }}
      />

      {/* Subtle border frame */}
      <div
        style={{
          position: 'absolute',
          inset: 18,
          borderRadius: 22,
          border: '1px solid rgba(236,198,152,0.16)',
        }}
      />

      {/* Left Brand & Copy Column */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          zIndex: 5,
          maxWidth: 540,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 22 }}>
          <div
            style={{
              width: 86,
              height: 86,
              borderRadius: 22,
              overflow: 'hidden',
              border: '1.5px solid rgba(255,244,228,0.45)',
              boxShadow: '0 14px 34px rgba(196,93,62,0.34)',
            }}
          >
            <Img
              src={staticFile('icon.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 64,
                lineHeight: 1.05,
                letterSpacing: 6,
                background: 'linear-gradient(180deg, #FFFDF9 0%, #E6D3BA 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              脆箋
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 17,
                color: '#E07A5F',
                letterSpacing: 1.8,
                marginTop: 4,
              }}
            >
              Threads 專屬文章收藏
            </div>
          </div>
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 30,
            color: '#F4EFE6',
            lineHeight: 1.4,
            marginBottom: 24,
          }}
        >
          把滑過的好文，好好留住。
        </div>

        {/* 3 crisp trust chips */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {['3 秒一鍵秒存', '中文毫秒秒搜', '免註冊純本機'].map((chip) => (
            <div
              key={chip}
              style={{
                padding: '7px 16px',
                borderRadius: 999,
                backgroundColor: 'rgba(255,253,249,0.08)',
                border: '1px solid rgba(236,198,152,0.28)',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 15,
                color: '#F3D8B6',
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>

      {/* Right Tilted Paper Card Stack Showcase */}
      <div
        style={{
          position: 'relative',
          width: 340,
          height: 360,
          perspective: 900,
          zIndex: 5,
        }}
      >
        {/* Back Dark Card */}
        <div
          style={{
            position: 'absolute',
            top: 18,
            left: 24,
            width: 300,
            padding: '18px 20px',
            borderRadius: 20,
            backgroundColor: PALETTE.darkCard,
            border: '1px solid rgba(236,198,152,0.22)',
            boxShadow: '0 22px 44px rgba(0,0,0,0.55)',
            transform: 'rotateY(-12deg) rotateZ(4deg)',
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 15, color: PALETTE.darkText, marginBottom: 6 }}>
            林森設計筆記
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 13.5, lineHeight: 1.5, color: PALETTE.darkSub }}>
            讓使用者覺得順手的關鍵，從來不是炫技動畫，而是減少一次不必要的跳轉…
          </div>
        </div>

        {/* Front Hero Warm Paper Card with Brand Bookmark Ribbon */}
        <div
          style={{
            position: 'absolute',
            top: 108,
            left: -8,
            width: 332,
            padding: '20px 22px',
            borderRadius: 22,
            backgroundColor: '#FAF7F2',
            border: '1.5px solid #E5DCCD',
            boxShadow: '0 28px 60px rgba(0,0,0,0.55)',
            transform: 'rotateY(-14deg) rotateX(6deg) rotateZ(-2deg)',
            overflow: 'hidden',
          }}
        >
          {/* Terracotta Miniature Bookmark Ribbon */}
          <div style={{ position: 'absolute', top: -1, right: 24 }}>
            <svg width="16" height="24" viewBox="0 0 13 20">
              <polygon points="0,0 13,0 13,20 6.5,15.2 0,20" fill={PALETTE.terracotta} />
            </svg>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 99,
                backgroundColor: '#F2ECE1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 15,
                color: PALETTE.terracotta,
              }}
            >
              台
            </div>
            <div>
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 15, color: PALETTE.inkPrimary }}>
                台北巷弄咖啡誌
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 12, color: PALETTE.inkMuted }}>
                @taipei.coffee.notes · 剛剛
              </div>
            </div>
          </div>

          <div style={{ fontFamily: FONT_SANS, fontSize: 14, lineHeight: 1.55, color: PALETTE.inkPrimary, marginBottom: 12 }}>
            大安區靜巷裡八席手沖吧台，下午三點陽光斜射超療癒，微苦焦糖布丁收尾非常平衡。
          </div>

          <div
            style={{
              backgroundColor: '#F2ECE1',
              borderLeft: `3.5px solid ${PALETTE.terracotta}`,
              borderRadius: 6,
              padding: '7px 10px',
              fontFamily: FONT_SERIF,
              fontSize: 12.5,
              color: PALETTE.inkSecondary,
              marginBottom: 12,
            }}
          >
            週末約朋友去，記得先看公告當日公休時間。
          </div>

          <div style={{ display: 'flex', gap: 7 }}>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                backgroundColor: PALETTE.terracottaSoft,
                color: '#9E4226',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 12,
              }}
            >
              ● #台北咖啡
            </span>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                backgroundColor: PALETTE.sageSoft,
                color: '#38573B',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 12,
              }}
            >
              ● #周末散步
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
