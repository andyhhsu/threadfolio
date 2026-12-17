import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';
import { IvoryStudioStage } from '../v3/IvoryStudioStage';

export interface V4CompanionItem {
  id: string;
  name: string;
  rarity: 'common' | 'rare' | 'legendary';
  rarityLabel: string;
  ringColor: string;
  badgeBg: string;
  badgeFg: string;
}

export const V4_COMPANIONS: V4CompanionItem[] = [
  {
    id: 'paper-kitten',
    name: '摺紙小貓',
    rarity: 'common',
    rarityLabel: '原紙',
    ringColor: '#C9BEA9',
    badgeBg: '#EFE8DC',
    badgeFg: '#6B6054',
  },
  {
    id: 'paper-crane',
    name: '和紙千鶴',
    rarity: 'common',
    rarityLabel: '原紙',
    ringColor: '#C9BEA9',
    badgeBg: '#EFE8DC',
    badgeFg: '#6B6054',
  },
  {
    id: 'paper-duck',
    name: '茶杯小鴨',
    rarity: 'common',
    rarityLabel: '原紙',
    ringColor: '#C9BEA9',
    badgeBg: '#EFE8DC',
    badgeFg: '#6B6054',
  },
  {
    id: 'paper-squirrel',
    name: '松鼠書童',
    rarity: 'common',
    rarityLabel: '原紙',
    ringColor: '#C9BEA9',
    badgeBg: '#EFE8DC',
    badgeFg: '#6B6054',
  },
  {
    id: 'paper-bear',
    name: '午睡小熊',
    rarity: 'common',
    rarityLabel: '原紙',
    ringColor: '#C9BEA9',
    badgeBg: '#EFE8DC',
    badgeFg: '#6B6054',
  },
  {
    id: 'paper-rabbit',
    name: '長耳紙兔',
    rarity: 'common',
    rarityLabel: '原紙',
    ringColor: '#C9BEA9',
    badgeBg: '#EFE8DC',
    badgeFg: '#6B6054',
  },
  {
    id: 'coffee-shiba',
    name: '手沖咖啡柴犬',
    rarity: 'rare',
    rarityLabel: '彩箋',
    ringColor: '#C45D3E',
    badgeBg: '#FCECE6',
    badgeFg: '#A84225',
  },
  {
    id: 'glasses-fox',
    name: '閱讀狐狸',
    rarity: 'rare',
    rarityLabel: '彩箋',
    ringColor: '#C45D3E',
    badgeBg: '#FCECE6',
    badgeFg: '#A84225',
  },
  {
    id: 'matcha-frog',
    name: '抹茶和菓子蛙',
    rarity: 'rare',
    rarityLabel: '彩箋',
    ringColor: '#C45D3E',
    badgeBg: '#FCECE6',
    badgeFg: '#A84225',
  },
  {
    id: 'lantern-hedgehog',
    name: '提燈刺蝟',
    rarity: 'rare',
    rarityLabel: '彩箋',
    ringColor: '#C45D3E',
    badgeBg: '#FCECE6',
    badgeFg: '#A84225',
  },
  {
    id: 'gold-owl',
    name: '金箔夜讀貓頭鷹',
    rarity: 'legendary',
    rarityLabel: '金箔',
    ringColor: '#D4A853',
    badgeBg: '#FBF1D6',
    badgeFg: '#8E6212',
  },
  {
    id: 'gold-deer',
    name: '星夜金箔白鹿',
    rarity: 'legendary',
    rarityLabel: '金箔',
    ringColor: '#D4A853',
    badgeBg: '#FBF1D6',
    badgeFg: '#8E6212',
  },
];

/**
 * 3-Beat Trust Slam (132f = 2.2s, 44 frames per beat)
 * Synced to audio beats at +0.00s, +0.73s, +1.46s
 */
export const V4TrustSlam: React.FC = () => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beat = frame < 44 ? 0 : frame < 88 ? 1 : 2;
  const localFrame = frame - beat * 44;
  const pop = spring({ frame: localFrame, fps, config: { damping: 13, stiffness: 250 } });

  const configs = [
    {
      bg: '#FAF7F2',
      badgeBg: PALETTE.sageSoft,
      badgeFg: '#2F4D32',
      badge: '✓ 零盜帳風險',
      title: '免登入帳號',
      titleColor: PALETTE.inkPrimary,
      sub: '不用輸入 Threads 或 IG 密碼',
      subColor: PALETTE.inkSecondary,
    },
    {
      bg: PALETTE.terracotta,
      badgeBg: 'rgba(255,253,249,0.2)',
      badgeFg: '#FFFDF9',
      badge: '✓ 純粹安靜',
      title: '完全零廣告',
      titleColor: '#FFFDF9',
      sub: '無插頁廣告・無第三方追蹤',
      subColor: 'rgba(255,253,249,0.9)',
    },
    {
      bg: '#1A1714',
      badgeBg: 'rgba(224,122,95,0.22)',
      badgeFg: '#F3B69D',
      badge: '✓ 支援米白／夜讀雙主題',
      title: '純本機儲存',
      titleColor: '#FAF7F2',
      sub: '資料 100% 留你手機・隨時一鍵備份',
      subColor: '#B8AEA2',
    },
  ];

  const cfg = configs[beat];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: cfg.bg,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 72px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          transform: `scale(${interpolate(pop, [0, 1], [1.18, 1])})`,
          opacity: pop,
        }}
      >
        <div
          style={{
            padding: '12px 32px',
            borderRadius: 999,
            backgroundColor: cfg.badgeBg,
            color: cfg.badgeFg,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: 2,
            marginBottom: 34,
          }}
        >
          {cfg.badge}
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 132,
            color: cfg.titleColor,
            letterSpacing: 4,
            lineHeight: 1.12,
          }}
        >
          {cfg.title}
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 36,
            color: cfg.subColor,
            marginTop: 28,
          }}
        >
          {cfg.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Sunlit Ivory Finale (144f = 2.4s)
 */
export const V4IvoryFinale: React.FC<{ subtitle?: string }> = ({
  subtitle = '把滑過的 Threads 好文，好好留住。',
}) => {
  ensureFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hero = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const badge = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 15, stiffness: 160 } });
  const pets = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 12, stiffness: 170 } });

  const bobLeft = Math.sin(frame / 10) * 5;
  const bobRight = Math.cos(frame / 11) * 5;

  return (
    <IvoryStudioStage accentIntensity={1.15}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 80px',
        }}
      >
        {/* App Icon with crisp paper plinth */}
        <div
          style={{
            width: 248,
            height: 248,
            borderRadius: 62,
            overflow: 'hidden',
            boxShadow:
              '0 34px 72px rgba(196, 93, 62, 0.22), 0 12px 28px rgba(31, 29, 26, 0.14)',
            border: '4px solid #FFFDF9',
            transform: `scale(${interpolate(hero, [0, 1], [0.78, 1])})`,
            opacity: hero,
            marginBottom: 46,
          }}
        >
          <Img
            src={staticFile('icon.png')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        {/* Brand Title */}
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 136,
            color: PALETTE.inkPrimary,
            letterSpacing: 14,
            lineHeight: 1.08,
            transform: `translateY(${interpolate(hero, [0, 1], [32, 0])}px)`,
            opacity: hero,
          }}
        >
          脆箋
        </div>

        {/* Editorial Tagline */}
        <div
          style={{
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 38,
            color: PALETTE.inkSecondary,
            marginTop: 22,
            letterSpacing: 1.2,
            textAlign: 'center',
            opacity: hero,
          }}
        >
          {subtitle}
        </div>

        {/* CTA Pill with two cute paper companions flanking it */}
        <div
          style={{
            marginTop: 64,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `translateY(${interpolate(badge, [0, 1], [26, 0])}px)`,
            opacity: badge,
          }}
        >
          {/* Left companion sprite */}
          <Img
            src={staticFile('companions/sprites/paper-kitten.png')}
            style={{
              width: 112,
              height: 112,
              objectFit: 'contain',
              marginRight: -16,
              transform: `translateY(${-8 + bobLeft}px) scale(${pets})`,
              filter: 'drop-shadow(0 10px 14px rgba(31, 29, 26, 0.16))',
              zIndex: 2,
            }}
          />

          <div
            style={{
              padding: '24px 56px',
              borderRadius: 999,
              backgroundColor: PALETTE.terracotta,
              color: '#FFFDF9',
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 36,
              letterSpacing: 2,
              boxShadow: '0 20px 44px rgba(196, 93, 62, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 99,
                backgroundColor: '#FFFDF9',
              }}
            />
            <span>即將上架 Google Play</span>
          </div>

          {/* Right companion sprite */}
          <Img
            src={staticFile('companions/sprites/coffee-shiba.png')}
            style={{
              width: 116,
              height: 116,
              objectFit: 'contain',
              marginLeft: -16,
              transform: `translateY(${-8 + bobRight}px) scaleX(-1) scale(${pets})`,
              filter: 'drop-shadow(0 10px 14px rgba(31, 29, 26, 0.16))',
              zIndex: 2,
            }}
          />
        </div>

        {/* Clean Trust Strip */}
        <div
          style={{
            marginTop: 48,
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 28,
            color: PALETTE.inkMuted,
            letterSpacing: 1.5,
            opacity: badge,
          }}
        >
          <span>免登入帳號</span>
          <span>·</span>
          <span>完全零廣告</span>
          <span>·</span>
          <span>純本機儲存</span>
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};
