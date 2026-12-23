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
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';
import { IvoryStudioStage } from '../v3/IvoryStudioStage';

export interface V5CompanionCard {
  id: string;
  name: string;
  rarityLabel: string;
  limited?: boolean;
  ring: string;
  badgeBg: string;
  badgeFg: string;
}

export const V5_COMPANION_SHOWCASE: V5CompanionCard[] = [
  {
    id: 'christmas-penguin',
    name: '聖誕小企鵝',
    rarityLabel: '原紙',
    limited: true,
    ring: '#2E593F',
    badgeBg: '#E6F0EA',
    badgeFg: '#244A33',
  },
  {
    id: 'christmas-snowman',
    name: '雪人燈籠',
    rarityLabel: '彩箋',
    limited: true,
    ring: '#C45D3E',
    badgeBg: '#FCECE6',
    badgeFg: '#A84225',
  },
  {
    id: 'christmas-reindeer',
    name: '星光小馴鹿',
    rarityLabel: '金箔',
    limited: true,
    ring: '#D4A853',
    badgeBg: '#FBF1D6',
    badgeFg: '#8E6212',
  },
  {
    id: 'coffee-shiba',
    name: '咖啡柴犬',
    rarityLabel: '彩箋',
    ring: '#C45D3E',
    badgeBg: '#FCECE6',
    badgeFg: '#A84225',
  },
  {
    id: 'gold-owl',
    name: '金箔貓頭鷹',
    rarityLabel: '金箔',
    ring: '#D4A853',
    badgeBg: '#FBF1D6',
    badgeFg: '#8E6212',
  },
  {
    id: 'paper-crane',
    name: '和紙千鶴',
    rarityLabel: '原紙',
    ring: '#C9BEA9',
    badgeBg: '#EFE8DC',
    badgeFg: '#6B6054',
  },
];

export const V5HeaderPill: React.FC<{ text: string; dark?: boolean }> = ({ text, dark }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '12px 26px',
      borderRadius: 999,
      backgroundColor: dark ? 'rgba(255,253,249,0.12)' : '#FFFFFF',
      border: `1.5px solid ${dark ? 'rgba(255,253,249,0.22)' : PALETTE.paperBorder}`,
      fontFamily: FONT_SANS,
      fontWeight: 700,
      fontSize: 24,
      color: dark ? '#F8DFC8' : PALETTE.terracotta,
      boxShadow: dark ? 'none' : '0 10px 24px rgba(31,29,26,0.06)',
    }}
  >
    {text}
  </div>
);

/** Clean geometric Google Play triangle icon (crisp vector SVG) */
export const GooglePlayBadge: React.FC<{ subtitle?: string; scale?: number }> = ({
  subtitle = 'Google Play 正式上架・免費下載',
  scale = 1,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 18,
      padding: '20px 38px',
      borderRadius: 999,
      backgroundColor: PALETTE.inkPrimary,
      color: '#FFFDF9',
      boxShadow: '0 22px 46px rgba(31,29,26,0.22)',
      transform: `scale(${scale})`,
    }}
  >
    <svg width="34" height="36" viewBox="0 0 24 26" fill="none">
      <path d="M1.5 1.8C1.2 2.2 1 2.8 1 3.6V22.4C1 23.2 1.2 23.8 1.5 24.2L12.7 13L1.5 1.8Z" fill="#46A8F5" />
      <path d="M16.5 9.2L12.7 13L16.5 16.8L20.8 14.3C22 13.6 22 12.4 20.8 11.7L16.5 9.2Z" fill="#F6C244" />
      <path d="M1.5 24.2C2 24.8 2.9 24.9 3.9 24.3L16.5 16.8L12.7 13L1.5 24.2Z" fill="#E35D4E" />
      <path d="M16.5 9.2L3.9 1.7C2.9 1.1 2 1.2 1.5 1.8L12.7 13L16.5 9.2Z" fill="#51B878" />
    </svg>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
      <span
        style={{
          fontFamily: FONT_SANS,
          fontSize: 18,
          color: '#CFC6B8',
          letterSpacing: 1,
          lineHeight: 1.1,
        }}
      >
        Android 免費下載
      </span>
      <span
        style={{
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize: 28,
          color: '#FFFDF9',
          lineHeight: 1.25,
        }}
      >
        {subtitle}
      </span>
    </div>
  </div>
);

/** Reusable 3-Beat Trust Slam */
export const V5TrustSlam: React.FC<{ beatFrames: number; compact?: boolean }> = ({
  beatFrames,
  compact = false,
}) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beat = frame < beatFrames ? 0 : frame < beatFrames * 2 ? 1 : 2;
  const localFrame = frame - beat * beatFrames;
  const pop = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 260 } });

  const slides = [
    {
      bg: '#FAF7F2',
      pill: '✓ 零盜帳風險',
      pillBg: PALETTE.sageSoft,
      pillFg: '#294A2F',
      title: '免登入帳號',
      titleColor: PALETTE.inkPrimary,
      sub: '完全不碰你的 Threads / IG 密碼',
      subColor: PALETTE.inkSecondary,
    },
    {
      bg: PALETTE.terracotta,
      pill: '✓ 純粹無干擾',
      pillBg: 'rgba(255,253,249,0.2)',
      pillFg: '#FFFDF9',
      title: '完全零廣告',
      titleColor: '#FFFDF9',
      sub: '無插頁廣告・無第三方追蹤器',
      subColor: 'rgba(255,253,249,0.9)',
    },
    {
      bg: PALETTE.darkBg,
      pill: '✓ 100% 隱私掌控',
      pillBg: 'rgba(244,239,230,0.14)',
      pillFg: '#F4EFE6',
      title: '純本機儲存',
      titleColor: '#F4EFE6',
      sub: '所有書籤與筆記只留在你手機裡',
      subColor: '#B8AFA1',
    },
  ];

  const c = slides[beat];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: c.bg,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 72px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${interpolate(pop, [0, 1], [0.84, 1])}) translateY(${interpolate(pop, [0, 1], [26, 0])}px)`,
          opacity: interpolate(pop, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <div
          style={{
            padding: '14px 30px',
            borderRadius: 999,
            backgroundColor: c.pillBg,
            color: c.pillFg,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 28,
            marginBottom: 42,
          }}
        >
          {c.pill}
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: compact ? 132 : 120,
            color: c.titleColor,
            letterSpacing: 4,
            lineHeight: 1.08,
            textAlign: 'center',
          }}
        >
          {c.title}
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 36,
            color: c.subColor,
            marginTop: 28,
            textAlign: 'center',
          }}
        >
          {c.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Google Play Official Launch End Card */
export const V5LaunchFinale: React.FC<{ ctaText?: string; subline?: string }> = ({
  ctaText = 'Google Play 搜尋「脆箋」',
  subline = '專為 Threads 閱讀者打造的私人書籤',
}) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconIn = spring({ frame, fps, config: { damping: 13, stiffness: 190 } });
  const textIn = spring({ frame: frame - 8, fps, config: { damping: 15, stiffness: 165 } });
  const btnIn = spring({ frame: frame - 18, fps, config: { damping: 13, stiffness: 175 } });
  const gentleFloat = Math.sin(frame / 18) * 5;

  return (
    <IvoryStudioStage accentIntensity={1.25}>
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 64px',
        }}
      >
        <div
          style={{
            transform: `scale(${iconIn}) translateY(${gentleFloat}px)`,
            width: 192,
            height: 192,
            borderRadius: 46,
            overflow: 'hidden',
            boxShadow: '0 28px 64px rgba(31,29,26,0.16), 0 0 0 2px rgba(229,220,205,0.9)',
            marginBottom: 42,
            backgroundColor: '#FAF7F2',
          }}
        >
          <Img
            src={staticFile('icon.png')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        <div
          style={{
            opacity: interpolate(textIn, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${interpolate(textIn, [0, 1], [24, 0])}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              backgroundColor: PALETTE.terracottaSoft,
              color: PALETTE.terracotta,
              borderRadius: 999,
              padding: '10px 24px',
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 24,
              marginBottom: 24,
            }}
          >
            ✦ 正式上架・免費開放下載
          </div>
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
                fontSize: 104,
                color: PALETTE.inkPrimary,
                letterSpacing: 8,
              }}
            >
              脆箋
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 400,
                fontSize: 38,
                color: PALETTE.inkMuted,
                letterSpacing: 1,
              }}
            >
              （ㄐㄧㄢ）
            </span>
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 32,
              color: PALETTE.inkSecondary,
              marginTop: 18,
              marginBottom: 56,
              textAlign: 'center',
            }}
          >
            {subline}
          </div>
        </div>

        <div
          style={{
            opacity: interpolate(btnIn, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `scale(${interpolate(btnIn, [0, 1], [0.9, 1])})`,
          }}
        >
          <GooglePlayBadge subtitle={ctaText} />
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 104,
            fontFamily: FONT_SANS,
            fontSize: 20,
            color: PALETTE.inkMuted,
            textAlign: 'center',
            letterSpacing: 0.4,
          }}
        >
          獨立第三方個人書籤工具，與 Meta / Threads 官方無隸屬關係
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/** Premium 1080×1350 Washi Quote Card used in Revisit scene */
export const V5WashiQuoteCard: React.FC<{ progress: number }> = ({ progress }) => (
  <div
    style={{
      width: 780,
      background: 'linear-gradient(165deg, #FFFDF9 0%, #F9F2E6 100%)',
      border: `2.5px solid #E5D7C2`,
      borderRadius: 38,
      padding: '48px 50px 42px',
      boxShadow: '0 36px 80px rgba(31,29,26,0.16)',
      transform: `scale(${interpolate(progress, [0, 1], [0.88, 1])}) translateY(${interpolate(progress, [0, 1], [48, 0])}px)`,
      opacity: interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
      <span
        style={{
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize: 22,
          color: PALETTE.terracotta,
          letterSpacing: 2,
        }}
      >
        Threads 閱讀書摘・翻舊藏
      </span>
      <span
        style={{
          backgroundColor: PALETTE.terracotta,
          color: '#FFFDF9',
          fontFamily: FONT_SERIF,
          fontWeight: 700,
          fontSize: 22,
          padding: '6px 14px',
          borderRadius: 8,
        }}
      >
        脆箋
      </span>
    </div>

    <div
      style={{
        fontFamily: FONT_SERIF,
        fontSize: 72,
        color: '#E2C9B5',
        lineHeight: 0.7,
        marginBottom: 14,
      }}
    >
      “
    </div>

    <div
      style={{
        fontFamily: FONT_SERIF,
        fontWeight: 700,
        fontSize: 38,
        lineHeight: 1.62,
        color: PALETTE.inkPrimary,
        marginBottom: 30,
      }}
    >
      真正值得留下的貼文，不是滑過當下按了愛心，而是三個月後翻回來，依然能給你靈感的那一句。
    </div>

    <div
      style={{
        backgroundColor: '#F3EAE0',
        borderLeft: `6px solid ${PALETTE.terracotta}`,
        borderRadius: 12,
        padding: '18px 22px',
        fontFamily: FONT_SANS,
        fontSize: 24,
        color: '#5A5045',
        marginBottom: 32,
      }}
    >
      ✎ 筆記：每週五用「翻舊藏」重溫 3 篇舊文，超療癒！
    </div>

    <div
      style={{
        borderTop: `1.5px solid ${PALETTE.paperBorder}`,
        paddingTop: 22,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div>
        <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 24, color: PALETTE.inkPrimary }}>
          林森設計筆記
        </div>
        <div style={{ fontFamily: FONT_SANS, fontSize: 19, color: PALETTE.inkMuted, marginTop: 4 }}>
          @ui.craft.studio · #閱讀靈感
        </div>
      </div>
      <div style={{ fontFamily: FONT_SANS, fontSize: 20, color: PALETTE.inkMuted }}>
        已收藏 14 天
      </div>
    </div>
  </div>
);
