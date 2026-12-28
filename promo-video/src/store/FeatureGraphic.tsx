import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';

export const FeatureGraphic1024x500: React.FC = () => {
  ensureFontsLoaded();

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #FCF9F4 0%, #F5EFE4 56%, #EDE3D3 100%)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 60px',
        boxSizing: 'border-box',
      }}
    >
      {/* Soft sunlit studio radial glow */}
      <div
        style={{
          position: 'absolute',
          left: -140,
          top: -220,
          width: 780,
          height: 780,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(255,253,249,0.95) 0%, rgba(196,93,62,0.06) 45%, rgba(250,247,242,0) 72%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -120,
          bottom: -240,
          width: 700,
          height: 700,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(196,93,62,0.11) 0%, rgba(245,239,228,0) 68%)',
        }}
      />

      {/* Delicate editorial hairline border frame */}
      <div
        style={{
          position: 'absolute',
          inset: 16,
          borderRadius: 22,
          border: '1.5px solid rgba(196, 178, 154, 0.42)',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 18 }}>
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 22,
              overflow: 'hidden',
              border: '1.5px solid #E5DBCB',
              boxShadow: '0 14px 32px rgba(42, 33, 24, 0.14)',
              backgroundColor: '#FAF7F2',
            }}
          >
            <Img
              src={staticFile('icon.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'flex-end', gap: 10 }}>
              <span
                style={{
                  fontFamily: FONT_SERIF,
                  fontWeight: 700,
                  fontSize: 66,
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
                    fontSize: 15,
                    color: PALETTE.terracotta,
                    letterSpacing: 1.5,
                    marginBottom: 5,
                    lineHeight: 1,
                  }}
                >
                  ㄐㄧㄢ
                </span>
                <span
                  style={{
                    fontFamily: FONT_SERIF,
                    fontWeight: 700,
                    fontSize: 66,
                    lineHeight: 1,
                    color: PALETTE.inkPrimary,
                  }}
                >
                  箋
                </span>
              </span>
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 19,
                color: PALETTE.terracotta,
                letterSpacing: 1.2,
                marginTop: 9,
              }}
            >
              Threads 專屬私人文章書庫
            </div>
          </div>
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 25,
            color: PALETTE.inkSecondary,
            lineHeight: 1.45,
            marginBottom: 24,
          }}
        >
          按分享輕鬆歸檔，打字立刻找回好文與筆記。
        </div>

        {/* 3 crisp trust chips */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {['免登入帳號', '關鍵字快搜', '純本機無廣告'].map((chip) => (
            <div
              key={chip}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '8px 16px',
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: '1.5px solid #E3D9C8',
                boxShadow: '0 4px 12px rgba(42, 33, 24, 0.05)',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 15,
                color: PALETTE.inkPrimary,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 99,
                  backgroundColor: PALETTE.terracotta,
                }}
              />
              {chip}
            </div>
          ))}
        </div>
      </div>

      {/* Right Tilted Paper Card Stack Showcase (Light Hero + Dark Night-Mode Peek) */}
      <div
        style={{
          position: 'relative',
          width: 344,
          height: 372,
          perspective: 900,
          zIndex: 5,
        }}
      >
        {/* Back Dark Night-Mode Peek Card */}
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: 26,
            width: 300,
            padding: '18px 20px',
            borderRadius: 20,
            backgroundColor: PALETTE.darkCard,
            border: '1px solid #39342E',
            boxShadow: '0 22px 42px rgba(42, 33, 24, 0.2)',
            transform: 'rotateY(-12deg) rotateZ(4.5deg)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 14.5, color: PALETTE.darkText }}>
              林森設計筆記
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 11,
                fontWeight: 700,
                color: PALETTE.terracottaLight,
                backgroundColor: 'rgba(224,122,95,0.16)',
                padding: '2px 8px',
                borderRadius: 99,
              }}
            >
              夜讀暖炭墨
            </span>
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 13.5, lineHeight: 1.5, color: PALETTE.darkSub }}>
            好工具從來不是炫技動畫，而是減少一次不必要的跳轉與找文章的焦慮…
          </div>
        </div>

        {/* Front Hero Pure-White Warm Paper Card with Brand Bookmark Ribbon */}
        <div
          style={{
            position: 'absolute',
            top: 106,
            left: -10,
            width: 336,
            padding: '20px 22px',
            borderRadius: 22,
            backgroundColor: '#FFFFFF',
            border: '1.5px solid #E5DCCD',
            borderBottom: '3px solid #D6C9B6',
            boxShadow: '0 24px 48px rgba(42, 33, 24, 0.14), 0 4px 12px rgba(42, 33, 24, 0.05)',
            transform: 'rotateY(-13deg) rotateX(5deg) rotateZ(-2deg)',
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
            大安區靜巷裡八席手沖吧台，下午三點陽光斜射超療癒，焦糖布丁收尾非常平衡。
          </div>

          <div
            style={{
              backgroundColor: '#F5EFE5',
              borderLeft: `3.5px solid ${PALETTE.terracotta}`,
              borderRadius: 6,
              padding: '7px 10px',
              fontFamily: FONT_SERIF,
              fontSize: 12.5,
              color: PALETTE.inkSecondary,
              marginBottom: 12,
            }}
          >
            週末約朋友去，記得先看公告公休時間。
          </div>

          {/* Calm uniform paper-ink tags (matching v1.0.2 UI!) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 7 }}>
              <span
                style={{
                  padding: '4px 11px',
                  borderRadius: 999,
                  backgroundColor: '#F2ECE1',
                  color: '#665F56',
                  fontFamily: FONT_SANS,
                  fontWeight: 600,
                  fontSize: 12,
                }}
              >
                #台北咖啡
              </span>
              <span
                style={{
                  padding: '4px 11px',
                  borderRadius: 999,
                  backgroundColor: '#F2ECE1',
                  color: '#665F56',
                  fontFamily: FONT_SANS,
                  fontWeight: 600,
                  fontSize: 12,
                }}
              >
                #周末散步
              </span>
            </div>
            <span style={{ fontFamily: FONT_SANS, fontSize: 11.5, color: PALETTE.inkMuted }}>
              Threads 原文 ↗
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
