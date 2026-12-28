import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';

/**
 * 100% Authentic Android Flagship Hardware Chassis (Galaxy S Ultra / Pixel):
 * - Slim rectangular titanium bezel (ZERO iPhone Dynamic Island / rounded iOS corners)
 * - Single tiny centered circular Infinity-O punch-hole camera
 * - Right-edge physical Volume Rocker + Power Key
 * - Authentic Android Status Bar (12:30 | 5G + signal triangle + battery) & slim gesture bar
 */
const AndroidStorePhone: React.FC<{
  width: number;
  height: number;
  screenBg?: string;
  children: React.ReactNode;
}> = ({ width, height, screenBg = '#FAF7F2', children }) => {
  const bezel = 14;
  const outerR = 46;
  const innerR = 34;
  const punchSize = 18;
  const statusColor = '#1F1D1A';

  return (
    <div
      style={{
        width,
        height,
        borderRadius: outerR,
        background: 'linear-gradient(160deg, #3D3935 0%, #1C1A18 48%, #2E2A27 100%)',
        padding: bezel,
        boxShadow: '0 40px 88px rgba(34, 24, 15, 0.24), 0 10px 24px rgba(34, 24, 15, 0.14)',
        boxSizing: 'border-box',
        position: 'relative',
        border: '1px solid rgba(255,255,255,0.2)',
      }}
    >
      {/* Android Physical Right-Edge Volume Rocker & Power Key */}
      <div
        style={{
          position: 'absolute',
          right: -5,
          top: Math.round(height * 0.18),
          width: 5,
          height: 138,
          borderTopRightRadius: 4,
          borderBottomRightRadius: 4,
          backgroundColor: '#3D3834',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -5,
          top: Math.round(height * 0.31),
          width: 5,
          height: 70,
          borderTopRightRadius: 4,
          borderBottomRightRadius: 4,
          backgroundColor: '#3D3834',
        }}
      />

      {/* AMOLED Screen */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: innerR,
          backgroundColor: screenBg,
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Android Status Bar + Circular Infinity-O Punch-Hole */}
        <div
          style={{
            height: 54,
            padding: '0 34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            zIndex: 30,
            flexShrink: 0,
            backgroundColor: screenBg,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 19,
              color: statusColor,
              letterSpacing: 0.4,
            }}
          >
            12:30
          </span>

          {/* Tiny Single Circular Front Camera */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: punchSize,
              height: punchSize,
              borderRadius: 999,
              backgroundColor: '#0A0A0A',
              boxShadow: 'inset 0 0 0 2px #24272D',
            }}
          >
            <div
              style={{
                width: 5,
                height: 5,
                borderRadius: 99,
                backgroundColor: 'rgba(110, 165, 255, 0.42)',
                marginTop: 4,
                marginLeft: 4,
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 16,
                color: statusColor,
              }}
            >
              5G
            </span>
            <svg width="19" height="17" viewBox="0 0 14 13" fill="none">
              <path d="M1 12H13V1L1 12Z" fill={statusColor} />
            </svg>
            <div
              style={{
                width: 32,
                height: 17,
                borderRadius: 4,
                border: `2px solid ${statusColor}`,
                padding: 2,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: '86%',
                  height: '100%',
                  borderRadius: 1.5,
                  backgroundColor: statusColor,
                }}
              />
            </div>
          </div>
        </div>

        {/* App Viewport */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {children}
        </div>

        {/* Slim Android Bottom Gesture Bar */}
        <div
          style={{
            height: 24,
            backgroundColor: '#FCF9F4',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 174,
              height: 5,
              borderRadius: 99,
              backgroundColor: 'rgba(31,29,26,0.22)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export type StoreScreenshotVariant =
  | 'quicksave'
  | 'desk'
  | 'search'
  | 'index'
  | 'revisit'
  | 'privacy';

interface StoreScreenshotProps {
  variant: StoreScreenshotVariant;
}

const HighlightWord: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span
    style={{
      backgroundColor: '#F8DED5',
      color: '#9A381D',
      fontWeight: 700,
      padding: '1px 6px',
      borderRadius: 6,
    }}
  >
    {children}
  </span>
);

/** v1.0.2 Authentic Centered Stamp Top Header (Left Companion | Center Stamp | Right +收連結) */
const V2CenteredHeader: React.FC<{ collapsed?: boolean }> = ({ collapsed = false }) => (
  <div
    style={{
      height: collapsed ? 54 : 62,
      padding: '0 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'relative',
      borderBottom: collapsed ? `1px solid ${PALETTE.paperBorder}` : '1px solid transparent',
      backgroundColor: '#FAF7F2',
    }}
  >
    <div style={{ opacity: collapsed ? 0 : 1 }}>
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 99,
          border: `2.5px solid ${PALETTE.terracotta}`,
          backgroundColor: '#FFFDF9',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Img
          src={staticFile('companions/sprites/paper-duck.png')}
          style={{ width: 32, height: 32, objectFit: 'contain' }}
        />
      </div>
    </div>

    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: `translate(-50%, -50%) scale(${collapsed ? 0.88 : 1})`,
      }}
    >
      <Img
        src={staticFile('icon.png')}
        style={{
          width: 42,
          height: 42,
          borderRadius: 12,
          border: `1px solid ${PALETTE.paperBorder}`,
        }}
      />
    </div>

    <div
      style={{
        opacity: collapsed ? 0 : 1,
        backgroundColor: PALETTE.terracotta,
        color: '#FFFDF9',
        borderRadius: 999,
        padding: '7px 15px',
        fontFamily: FONT_SANS,
        fontWeight: 700,
        fontSize: 15,
      }}
    >
      ＋ 收連結
    </div>
  </div>
);

/** v1.0.2 Authentic Bottom Tab Bar with top bookmark tick ("書桌 / 索引 / 設定") */
const V2BottomTabBar: React.FC<{ active: 'desk' | 'index' | 'settings' }> = ({ active }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: 82,
      backgroundColor: '#FCF9F4',
      borderTop: `1px solid ${PALETTE.paperBorder}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around',
      paddingBottom: 6,
    }}
  >
    {[
      { id: 'desk', label: '書桌', icon: '🔖' },
      { id: 'index', label: '索引', icon: '🏷️' },
      { id: 'settings', label: '設定', icon: '⚙️' },
    ].map((tab) => {
      const isActive = tab.id === active;
      return (
        <div
          key={tab.id}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
            position: 'relative',
            paddingTop: 6,
            width: 110,
          }}
        >
          {isActive ? (
            <div
              style={{
                position: 'absolute',
                top: -6,
                width: 28,
                height: 3.5,
                borderRadius: 99,
                backgroundColor: PALETTE.terracotta,
              }}
            />
          ) : null}
          <div
            style={{
              padding: '4px 18px',
              borderRadius: 999,
              backgroundColor: isActive ? PALETTE.terracottaSoft : 'transparent',
              fontSize: 17,
            }}
          >
            {tab.icon}
          </div>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: isActive ? 700 : 500,
              fontSize: 15,
              color: isActive ? PALETTE.terracotta : PALETTE.inkMuted,
            }}
          >
            {tab.label}
          </span>
        </div>
      );
    })}
  </div>
);

/** v1.0.2 Editorial Underline Status Tabs + Separated ✦ 翻舊藏 */
const V2UnderlineTabs: React.FC<{ activeIndex: number }> = ({ activeIndex }) => (
  <div
    style={{
      margin: '0 20px 12px',
      borderBottom: `1px solid ${PALETTE.paperBorder}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}
  >
    <div style={{ display: 'flex', gap: 22 }}>
      {[
        { label: '待整理', count: activeIndex === 0 ? '3' : '0' },
        { label: '全部', count: '12' },
        { label: '精選', count: '3' },
        { label: '歸檔', count: '12' },
      ].map((t, idx) => {
        const active = idx === activeIndex;
        return (
          <div
            key={t.label}
            style={{
              paddingBottom: 10,
              borderBottom: active ? `3px solid ${PALETTE.inkPrimary}` : '3px solid transparent',
              fontFamily: FONT_SANS,
              fontSize: 16.5,
              fontWeight: active ? 700 : 500,
              color: active ? PALETTE.inkPrimary : PALETTE.inkMuted,
              display: 'flex',
              alignItems: 'baseline',
              gap: 5,
            }}
          >
            <span>{t.label}</span>
            <span style={{ fontSize: 14, opacity: active ? 1 : 0.8 }}>{t.count}</span>
          </div>
        );
      })}
    </div>
    <div
      style={{
        paddingBottom: 10,
        fontFamily: FONT_SANS,
        fontWeight: 700,
        fontSize: 16,
        color: PALETTE.terracotta,
      }}
    >
      ✦ 翻舊藏
    </div>
  </div>
);

/** Calm uniform warm-paper tag chip (no colored dot!) */
const CalmTagChip: React.FC<{ label: string; count?: number; selected?: boolean; dashed?: boolean }> = ({
  label,
  count,
  selected = false,
  dashed = false,
}) => (
  <span
    style={{
      padding: '6px 14px',
      borderRadius: 999,
      backgroundColor: selected ? PALETTE.terracotta : dashed ? 'transparent' : '#F2ECE1',
      border: dashed ? `1.5px dashed ${PALETTE.paperBorderStrong}` : '1px solid transparent',
      color: selected ? '#FFFDF9' : '#665F56',
      fontFamily: FONT_SANS,
      fontWeight: selected ? 700 : 600,
      fontSize: 15,
      whiteSpace: 'nowrap',
    }}
  >
    {label}
    {count !== undefined ? (
      <span style={{ marginLeft: 5, opacity: selected ? 0.9 : 0.72, fontSize: 13.5 }}>{count}</span>
    ) : null}
  </span>
);

export const StoreScreenshot1080x1920: React.FC<StoreScreenshotProps> = ({ variant }) => {
  ensureFontsLoaded();

  const meta: Record<
    StoreScreenshotVariant,
    { badge: string; title: string; subtitle: string }
  > = {
    quicksave: {
      badge: '輕鬆收文・免登入',
      title: 'Threads 好文，按分享輕鬆歸檔',
      subtitle: '免登入帳號・點一下底部標籤就自動歸入書庫',
    },
    desk: {
      badge: '極簡和紙書桌・全螢幕原圖',
      title: '乾淨和紙排版，點縮圖看原圖',
      subtitle: '底線分頁與溫潤紙墨標籤・滑動閱讀安靜不雜亂',
    },
    search: {
      badge: '關鍵字快搜・批次整理',
      title: '打字立刻找到，多篇一次歸檔',
      subtitle: '貼文內文、個人筆記與作者同步標色・待整理支援多選歸檔',
    },
    index: {
      badge: '分類索引・創作者名錄',
      title: '標籤與創作者，自動幫你歸類',
      subtitle: '藏書統計一覽・支援重複標籤合併與創作者分類',
    },
    revisit: {
      badge: '翻舊藏書摘・紙藝陪讀',
      title: '隨機翻舊藏，遇見紙藝小夥伴',
      subtitle: '匯出和紙質感書摘卡・收文集點解鎖 15 款摺紙夥伴',
    },
    privacy: {
      badge: '安心隱私・雙主題備份',
      title: '免登入無廣告，資料只留你手機',
      subtitle: '日讀和紙／夜讀炭墨・支援本機備份與清理圖片快取',
    },
  };

  const info = meta[variant];

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #FCF9F4 0%, #F5EFE4 62%, #ECE2D2 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 84,
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      {/* Subtle V3 Editorial Registration Hairline Frame */}
      <div
        style={{
          position: 'absolute',
          inset: 28,
          borderRadius: 34,
          border: '1px solid rgba(190, 173, 148, 0.34)',
          pointerEvents: 'none',
        }}
      />

      {/* Top sunlit soft glow */}
      <div
        style={{
          position: 'absolute',
          top: -220,
          width: 960,
          height: 680,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(255,253,249,0.98) 0%, rgba(196,93,62,0.06) 45%, rgba(250,247,242,0) 74%)',
        }}
      />

      {/* Marketing Header Copy */}
      <div
        style={{
          zIndex: 5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 64px',
          marginBottom: 42,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '9px 22px',
            borderRadius: 999,
            backgroundColor: PALETTE.terracottaSoft,
            color: PALETTE.terracotta,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 22,
            letterSpacing: 1,
            marginBottom: 22,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 99,
              backgroundColor: PALETTE.terracotta,
            }}
          />
          {info.badge}
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 54,
            lineHeight: 1.24,
            color: PALETTE.inkPrimary,
            letterSpacing: 0.6,
            marginBottom: 14,
          }}
        >
          {info.title}
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 25,
            lineHeight: 1.45,
            color: PALETTE.inkSecondary,
          }}
        >
          {info.subtitle}
        </div>
      </div>

      {/* Hero Authentic Android Flagship Mockup */}
      <div style={{ zIndex: 5, marginTop: 4 }}>
        <AndroidStorePhone width={760} height={1380} screenBg="#FAF7F2">
          {/* VARIANT 1: QUICKSAVE (Share -> Quick-Tag Auto-Archive) */}
          {variant === 'quicksave' && (
            <div style={{ width: '100%', height: '100%', backgroundColor: '#FAF7F2', position: 'relative' }}>
              <V2CenteredHeader />

              {/* Search Bar */}
              <div
                style={{
                  margin: '6px 20px 14px',
                  padding: '13px 18px',
                  borderRadius: 999,
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${PALETTE.paperBorder}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  color: PALETTE.inkMuted,
                  fontFamily: FONT_SANS,
                  fontSize: 17,
                }}
              >
                <span>🔍 搜尋貼文、筆記、@作者或 #標籤</span>
                <span>⇅</span>
              </div>

              <V2UnderlineTabs activeIndex={1} />

              {/* Calm Tags Row */}
              <div style={{ display: 'flex', gap: 9, padding: '0 20px 14px', overflow: 'hidden' }}>
                <CalmTagChip label="#台北咖啡" count={5} />
                <CalmTagChip label="#Ai設計" count={4} />
                <CalmTagChip label="#周末散步" count={3} />
                <CalmTagChip label="#書單" count={2} />
              </div>

              {/* Newly Captured Post Card */}
              <div
                style={{
                  margin: '0 20px 14px',
                  padding: '20px 22px',
                  borderRadius: 22,
                  backgroundColor: '#FFFFFF',
                  border: `1.5px solid ${PALETTE.terracotta}`,
                  borderBottom: `3px solid ${PALETTE.terracotta}`,
                  boxShadow: '0 10px 24px rgba(196, 93, 62, 0.1)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 99,
                      backgroundColor: '#F2ECE1',
                      color: PALETTE.terracotta,
                      fontFamily: FONT_SERIF,
                      fontWeight: 700,
                      fontSize: 19,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    台
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkPrimary }}>
                      台北巷弄咖啡誌
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 15, color: PALETTE.inkMuted }}>
                      @taipei.coffee.notes · 剛剛分享自 Threads
                    </div>
                  </div>
                  <span style={{ fontSize: 20, color: PALETTE.inkMuted }}>☆  ···</span>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 19, lineHeight: 1.58, color: PALETTE.inkPrimary, marginBottom: 14 }}>
                  大安區靜巷裡藏著一間只有八個座位的手沖吧台，下午三點陽光斜射進來超舒服，微苦焦糖布丁收尾非常平衡。
                </div>
                <div
                  style={{
                    height: 176,
                    borderRadius: 16,
                    overflow: 'hidden',
                    border: `1px solid ${PALETTE.paperBorder}`,
                    marginBottom: 14,
                  }}
                >
                  <Img
                    src={staticFile('washi-desk-stage.jpg')}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <CalmTagChip label="+ 標籤" dashed />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 15, color: PALETTE.inkMuted }}>Threads 原文 ↗</span>
                </div>
              </div>

              {/* Second dimmed card behind */}
              <div
                style={{
                  margin: '0 20px',
                  padding: '18px 22px',
                  borderRadius: 22,
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${PALETTE.paperBorder}`,
                  opacity: 0.72,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 18, color: PALETTE.inkPrimary, marginBottom: 6 }}>
                  林森設計筆記 · @ui.craft.studio
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 17.5, lineHeight: 1.5, color: PALETTE.inkSecondary }}>
                  好用的個人工具從來不是功能堆滿，而是讓你每次存完就能安心關掉手機…
                </div>
              </div>

              {/* Floating Quick-Save Tag Sheet */}
              <div
                style={{
                  position: 'absolute',
                  left: 18,
                  right: 18,
                  bottom: 100,
                  borderRadius: 24,
                  backgroundColor: '#FFFDF9',
                  border: `1.5px solid ${PALETTE.paperBorderStrong}`,
                  boxShadow: '0 22px 48px rgba(42, 33, 24, 0.22)',
                  overflow: 'hidden',
                }}
              >
                {/* Sage progress hairline */}
                <div style={{ height: 5, width: '100%', backgroundColor: '#F2ECE1' }}>
                  <div style={{ height: '100%', width: '76%', backgroundColor: PALETTE.sage }} />
                </div>
                <div style={{ padding: '18px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 99,
                          backgroundColor: PALETTE.sageSoft,
                          color: PALETTE.sage,
                          fontWeight: 700,
                          fontSize: 16,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        ✓
                      </div>
                      <div>
                        <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkPrimary }}>
                          已存進待整理
                        </div>
                        <div style={{ fontFamily: FONT_SANS, fontSize: 14.5, color: PALETTE.inkMuted }}>
                          @taipei.coffee.notes · 輕點標籤即自動歸入書庫
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        padding: '7px 14px',
                        borderRadius: 999,
                        backgroundColor: PALETTE.terracottaSoft,
                        color: PALETTE.terracotta,
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: 15,
                      }}
                    >
                      ✎ 筆記
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <CalmTagChip label="#台北咖啡" selected />
                    <CalmTagChip label="#手沖攻略" />
                    <CalmTagChip label="#Ai設計" />
                    <CalmTagChip label="#周末散步" />
                  </div>
                </div>
              </div>

              <V2BottomTabBar active="desk" />
            </div>
          )}

          {/* VARIANT 2: DESK + FULLSCREEN LIGHTBOX */}
          {variant === 'desk' && (
            <div style={{ width: '100%', height: '100%', backgroundColor: '#FAF7F2', position: 'relative' }}>
              <V2CenteredHeader />

              {/* Strolling Paper Duck above Search Bar */}
              <div style={{ position: 'relative', marginTop: 4 }}>
                <Img
                  src={staticFile('companions/sprites/paper-duck.png')}
                  style={{
                    position: 'absolute',
                    right: 48,
                    top: -26,
                    width: 62,
                    height: 62,
                    objectFit: 'contain',
                    zIndex: 6,
                  }}
                />
                <div
                  style={{
                    margin: '18px 20px 14px',
                    padding: '13px 18px',
                    borderRadius: 999,
                    backgroundColor: '#FFFFFF',
                    border: `1px solid ${PALETTE.paperBorder}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: PALETTE.inkMuted,
                    fontFamily: FONT_SANS,
                    fontSize: 17,
                  }}
                >
                  <span>🔍 搜尋貼文、筆記、@作者或 #標籤</span>
                  <span>⇅</span>
                </div>
              </div>

              <V2UnderlineTabs activeIndex={1} />

              <div style={{ display: 'flex', gap: 9, padding: '0 20px 14px', overflow: 'hidden' }}>
                <CalmTagChip label="#蓋樓文" count={5} selected />
                <CalmTagChip label="#Ai設計" count={2} />
                <CalmTagChip label="#遊戲" count={2} />
                <CalmTagChip label="#Github" count={1} />
              </div>

              {/* Starred Editorial Card with Thumbnail Zoom Hint */}
              <div
                style={{
                  margin: '0 20px 16px',
                  padding: '22px',
                  borderRadius: 22,
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${PALETTE.paperBorder}`,
                  borderBottom: `3px solid ${PALETTE.paperBorderStrong}`,
                  position: 'relative',
                }}
              >
                {/* Red Bookmark Ribbon */}
                <div style={{ position: 'absolute', top: -1, right: 34 }}>
                  <svg width="18" height="28" viewBox="0 0 13 20">
                    <polygon points="0,0 13,0 13,20 6.5,15.2 0,20" fill={PALETTE.terracotta} />
                  </svg>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 99,
                      backgroundColor: '#F2ECE1',
                      color: PALETTE.terracotta,
                      fontFamily: FONT_SERIF,
                      fontWeight: 700,
                      fontSize: 19,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    京
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkPrimary }}>
                      京都散步手記
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 15, color: PALETTE.inkMuted }}>
                      @kyoto.walk.daily · 昨天
                    </div>
                  </div>
                  <span style={{ fontSize: 20, color: PALETTE.star }}>★</span>
                </div>

                <div style={{ fontFamily: FONT_SANS, fontSize: 19, lineHeight: 1.56, color: PALETTE.inkPrimary, marginBottom: 14 }}>
                  整理了鴨川沿線 6 間早上七點就開門的町家咖啡館，完整地圖與公休日直接存在這張圖裡：
                </div>

                {/* Illustrated Map Preview Card + Tap-to-Expand Badge */}
                <div
                  style={{
                    height: 224,
                    borderRadius: 16,
                    overflow: 'hidden',
                    position: 'relative',
                    border: `1px solid ${PALETTE.paperBorder}`,
                    marginBottom: 14,
                  }}
                >
                  <Img
                    src={staticFile('washi-desk-stage.jpg')}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      right: 14,
                      bottom: 14,
                      padding: '7px 14px',
                      borderRadius: 999,
                      backgroundColor: 'rgba(20, 18, 16, 0.72)',
                      color: '#FAF7F2',
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 14.5,
                    }}
                  >
                    ⤢ 輕點放大看完整原圖
                  </div>
                </div>

                {/* Personal Note Block */}
                <div
                  style={{
                    backgroundColor: '#F2ECE1',
                    borderLeft: `4px solid ${PALETTE.terracotta}`,
                    borderRadius: 8,
                    padding: '10px 14px',
                    fontFamily: FONT_SERIF,
                    fontSize: 16.5,
                    color: PALETTE.inkSecondary,
                    marginBottom: 14,
                  }}
                >
                  11 月賞楓行程必排第一站，早上七點半前不用排隊。
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <CalmTagChip label="#京都咖啡" />
                    <CalmTagChip label="#旅遊地圖" />
                  </div>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 15, color: PALETTE.inkMuted }}>Threads 原文 ↗</span>
                </div>
              </div>

              {/* Floating Callout Pill for Scroll-to-Top Stamp */}
              <div
                style={{
                  margin: '0 20px',
                  padding: '14px 18px',
                  borderRadius: 18,
                  backgroundColor: '#F2ECE1',
                  border: `1px solid ${PALETTE.paperBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 15.5, color: PALETTE.inkSecondary }}>
                  往下滑自動收起左右鈕，輕點上方居中印章一秒回頂端
                </span>
                <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 15, color: PALETTE.terracotta }}>
                  ↑ 回頂
                </span>
              </div>

              <V2BottomTabBar active="desk" />
            </div>
          )}

          {/* VARIANT 3: INSTANT SEARCH + BATCH INBOX ORGANIZE */}
          {variant === 'search' && (
            <div style={{ width: '100%', height: '100%', backgroundColor: '#FAF7F2', position: 'relative' }}>
              <V2CenteredHeader collapsed />

              {/* Active Search Input */}
              <div
                style={{
                  margin: '14px 20px 12px',
                  padding: '14px 18px',
                  borderRadius: 999,
                  backgroundColor: '#FFFFFF',
                  border: `2px solid ${PALETTE.terracotta}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontFamily: FONT_SANS,
                  fontSize: 18,
                  color: PALETTE.inkPrimary,
                }}
              >
                <span>
                  🔍 <strong style={{ color: PALETTE.terracotta }}>手沖</strong>
                </span>
                <span style={{ fontSize: 15, color: PALETTE.inkMuted }}>✕  |  ⇅</span>
              </div>

              <V2UnderlineTabs activeIndex={0} />

              {/* Batch Mode Active Strip */}
              <div
                style={{
                  margin: '0 20px 14px',
                  padding: '11px 16px',
                  borderRadius: 14,
                  backgroundColor: PALETTE.terracottaSoft,
                  border: `1.5px solid ${PALETTE.terracotta}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 16.5, color: PALETTE.terracotta }}>
                  ✓ 批次整理模式・已勾選 2 / 3 篇
                </span>
                <span style={{ fontFamily: FONT_SANS, fontWeight: 600, fontSize: 15.5, color: PALETTE.terracotta }}>
                  全選　完成
                </span>
              </div>

              {/* Selected Result Card 1 */}
              <div
                style={{
                  margin: '0 20px 14px',
                  padding: '18px 20px',
                  borderRadius: 20,
                  backgroundColor: '#FDF4F0',
                  border: `1.5px solid ${PALETTE.terracotta}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 18, color: PALETTE.inkPrimary }}>
                    台北巷弄咖啡誌 · @taipei.coffee
                  </div>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 99,
                      backgroundColor: PALETTE.terracotta,
                      color: '#FFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: 16,
                    }}
                  >
                    ✓
                  </div>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 18, lineHeight: 1.55, color: PALETTE.inkPrimary, marginBottom: 10 }}>
                  大安區靜巷裡八席<HighlightWord>手沖</HighlightWord>吧台，淺焙耶加雪菲花香非常乾淨！
                </div>
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderLeft: `3.5px solid ${PALETTE.terracotta}`,
                    borderRadius: 8,
                    padding: '8px 12px',
                    fontFamily: FONT_SERIF,
                    fontSize: 15.5,
                    color: PALETTE.inkSecondary,
                  }}
                >
                  筆記：週末帶朋友來喝這家<HighlightWord>手沖</HighlightWord>單品
                </div>
              </div>

              {/* Selected Result Card 2 */}
              <div
                style={{
                  margin: '0 20px 14px',
                  padding: '18px 20px',
                  borderRadius: 20,
                  backgroundColor: '#FDF4F0',
                  border: `1.5px solid ${PALETTE.terracotta}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 18, color: PALETTE.inkPrimary }}>
                    咖啡器具研究所 · @brew.lab
                  </div>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 99,
                      backgroundColor: PALETTE.terracotta,
                      color: '#FFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: 16,
                    }}
                  >
                    ✓
                  </div>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 18, lineHeight: 1.55, color: PALETTE.inkPrimary }}>
                  新手在家<HighlightWord>手沖</HighlightWord> 90 秒不翻車參數：粉水比 1:15、水溫 91°C 三段注水。
                </div>
              </div>

              {/* Result Card 3 (Unselected to contrast multi-select state & fill screen cleanly) */}
              <div
                style={{
                  margin: '0 20px 14px',
                  padding: '18px 20px',
                  borderRadius: 20,
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${PALETTE.paperBorder}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 18, color: PALETTE.inkPrimary }}>
                    山林慢旅筆記 · @tw.slowtravel
                  </div>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 99,
                      border: `2px solid ${PALETTE.paperBorderStrong}`,
                    }}
                  />
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 18, lineHeight: 1.55, color: PALETTE.inkPrimary, marginBottom: 10 }}>
                  九份山城看海小店，老闆現場沖的衣索比亞<HighlightWord>手沖</HighlightWord>香氣超迷人，傍晚剛好看日落。
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <CalmTagChip label="#旅遊口袋" />
                  <CalmTagChip label="#台北咖啡" />
                </div>
              </div>

              {/* Floating Batch Organize Bottom Bar */}
              <div
                style={{
                  position: 'absolute',
                  left: 18,
                  right: 18,
                  bottom: 100,
                  borderRadius: 22,
                  backgroundColor: '#FFFDF9',
                  border: `1.5px solid ${PALETTE.paperBorderStrong}`,
                  boxShadow: '0 20px 44px rgba(42, 33, 24, 0.2)',
                  padding: '18px 20px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div>
                    <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkPrimary }}>
                      批次歸檔 2 篇
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 14.5, color: PALETTE.inkMuted }}>
                      點下方標籤即可一次貼標並歸入書庫
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '10px 18px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.terracotta,
                      color: '#FFFDF9',
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 15.5,
                    }}
                  >
                    直接歸檔
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 9 }}>
                  <CalmTagChip label="#台北咖啡" selected />
                  <CalmTagChip label="#咖啡知識" />
                  <CalmTagChip label="#周末散步" />
                </div>
              </div>

              <V2BottomTabBar active="desk" />
            </div>
          )}

          {/* VARIANT 4: COLORFUL LIBRARY INDEX + TAG MERGE */}
          {variant === 'index' && (
            <div style={{ width: '100%', height: '100%', backgroundColor: '#FAF7F2', position: 'relative' }}>
              <div style={{ padding: '26px 24px 16px' }}>
                <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 34, color: PALETTE.inkPrimary }}>
                  藏書索引
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 16.5, color: PALETTE.inkSecondary, marginTop: 4 }}>
                  依主題標籤與創作者翻閱書庫脈絡
                </div>
              </div>

              {/* Ex-Libris 4-Column Library Ledger */}
              <div
                style={{
                  margin: '0 20px 18px',
                  padding: '16px 8px',
                  borderRadius: 20,
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${PALETTE.paperBorder}`,
                  borderBottom: `3px solid ${PALETTE.paperBorderStrong}`,
                  display: 'flex',
                }}
              >
                {[
                  { label: '總藏文', value: '128', accent: false },
                  { label: '紅籤精選', value: '24', accent: true },
                  { label: '主題標籤', value: '14', accent: false },
                  { label: '創作者', value: '36', accent: false },
                ].map((s, idx) => (
                  <div
                    key={s.label}
                    style={{
                      flex: 1,
                      textAlign: 'center',
                      borderLeft: idx > 0 ? `1px solid ${PALETTE.paperBorder}` : 'none',
                    }}
                  >
                    <div
                      style={{
                        fontFamily: FONT_SERIF,
                        fontWeight: 700,
                        fontSize: 28,
                        color: s.accent ? PALETTE.terracotta : PALETTE.inkPrimary,
                      }}
                    >
                      {s.value}
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 14, color: PALETTE.inkMuted, marginTop: 2 }}>
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Segmented Switch */}
              <div
                style={{
                  margin: '0 20px 18px',
                  padding: 5,
                  borderRadius: 16,
                  backgroundColor: '#F2ECE1',
                  display: 'flex',
                }}
              >
                <div
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: '10px 0',
                    borderRadius: 12,
                    backgroundColor: '#FFFFFF',
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 16.5,
                    color: PALETTE.inkPrimary,
                  }}
                >
                  # 主題標籤 (14)
                </div>
                <div
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: '10px 0',
                    fontFamily: FONT_SANS,
                    fontWeight: 600,
                    fontSize: 16.5,
                    color: PALETTE.inkSecondary,
                  }}
                >
                  創作者名錄 (36)
                </div>
              </div>

              {/* Colorful Swatch Rows with Proportional Bars */}
              <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { name: '#台北咖啡', count: '34 篇', pct: '96%', bg: '#F6E5DE', dot: '#C45D3E' },
                  { name: '#設計靈感', count: '26 篇', pct: '74%', bg: '#E6EAF4', dot: '#4E679E' },
                  { name: '#京都散步', count: '21 篇', pct: '60%', bg: '#E6EFE7', dot: '#4F6F52' },
                  { name: '#旅遊口袋', count: '16 篇', pct: '46%', bg: '#F8EDD6', dot: '#C58624' },
                  { name: '#開源工具', count: '12 篇', pct: '36%', bg: '#F1E6F0', dot: '#8E5389' },
                  { name: '#選書筆記', count: '10 篇', pct: '30%', bg: '#ECEAE3', dot: '#7A7166' },
                  { name: '#美食地圖', count: '9 篇', pct: '26%', bg: '#F6E5DE', dot: '#B56345' },
                ].map((tag) => (
                  <div
                    key={tag.name}
                    style={{
                      padding: '16px 18px',
                      borderRadius: 18,
                      backgroundColor: '#FFFFFF',
                      border: `1px solid ${PALETTE.paperBorder}`,
                      borderBottom: `2.5px solid ${PALETTE.paperBorderStrong}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        backgroundColor: tag.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <div style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: tag.dot }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkPrimary }}>
                          {tag.name}
                        </span>
                        <span style={{ fontFamily: FONT_SANS, fontSize: 15, color: PALETTE.inkMuted }}>
                          {tag.count}
                        </span>
                      </div>
                      <div style={{ height: 6, borderRadius: 99, backgroundColor: '#F2ECE1', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: tag.pct, backgroundColor: tag.dot, borderRadius: 99 }} />
                      </div>
                    </div>
                    <span style={{ fontSize: 18, color: PALETTE.inkMuted }}>✎  ›</span>
                  </div>
                ))}
              </div>

              <V2BottomTabBar active="index" />
            </div>
          )}

          {/* VARIANT 5: REVISIT QUOTE CARD + EVERGREEN 15 COMPANIONS */}
          {variant === 'revisit' && (
            <div style={{ width: '100%', height: '100%', backgroundColor: '#FAF7F2', position: 'relative', padding: '26px 22px 0', boxSizing: 'border-box' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                <div>
                  <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 30, color: PALETTE.inkPrimary }}>
                    翻舊藏・書摘卡
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 15.5, color: PALETTE.inkSecondary, marginTop: 2 }}>
                    重溫沉睡好文，隨時匯出和紙質感分享卡
                  </div>
                </div>
                <span
                  style={{
                    padding: '7px 14px',
                    borderRadius: 999,
                    backgroundColor: PALETTE.terracottaSoft,
                    color: PALETTE.terracotta,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 14.5,
                  }}
                >
                  ✦ 隨機重溫
                </span>
              </div>

              {/* Ex-Libris Double-Framed Quote Share Card */}
              <div
                style={{
                  borderRadius: 26,
                  padding: 8,
                  backgroundColor: '#FFFFFF',
                  border: `2px solid ${PALETTE.paperBorderStrong}`,
                  boxShadow: '0 18px 40px rgba(42, 33, 24, 0.12)',
                  marginBottom: 20,
                }}
              >
                <div
                  style={{
                    borderRadius: 20,
                    padding: '26px 24px 22px',
                    backgroundColor: '#FAF7F2',
                    border: `1px solid ${PALETTE.paperBorder}`,
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ position: 'absolute', top: -1, right: 32 }}>
                    <svg width="22" height="34" viewBox="0 0 13 20">
                      <polygon points="0,0 13,0 13,20 6.5,15.2 0,20" fill={PALETTE.terracotta} />
                    </svg>
                  </div>

                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 15, color: PALETTE.terracotta, letterSpacing: 1.5, marginBottom: 14 }}>
                    EX LIBRIS · 脆箋藏書摘錄
                  </div>

                  <div style={{ fontFamily: FONT_SERIF, fontSize: 24, lineHeight: 1.68, color: PALETTE.inkPrimary, marginBottom: 18 }}>
                    「真正好的靈感不是當下按完愛心就結束，而是隔了一個月翻回來，依然能點亮你正在做的事。」
                  </div>

                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderLeft: `4px solid ${PALETTE.terracotta}`,
                      borderRadius: 8,
                      padding: '10px 14px',
                      fontFamily: FONT_SANS,
                      fontSize: 16,
                      color: PALETTE.inkSecondary,
                      marginBottom: 18,
                    }}
                  >
                    ✎ 個人筆記：每週五晚上翻五篇舊藏，靈感超多。
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 15, color: PALETTE.inkMuted }}>
                      @lin.editorial · #設計靈感
                    </div>
                    <Img
                      src={staticFile('companions/paper-crane.jpg')}
                      style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover' }}
                    />
                  </div>
                </div>
              </div>

              {/* Evergreen Origami Companions Showcase (Gentle 4-card strip) */}
              <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 22, color: PALETTE.inkPrimary }}>
                  順手集紙箋・15 款紙藝小夥伴
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 14.5, color: PALETTE.inkMuted }}>
                  可於設定開關
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10 }}>
                {[
                  { file: 'companions/paper-crane.jpg', name: '和紙千鶴', tier: '原紙' },
                  { file: 'companions/coffee-shiba.jpg', name: '咖啡柴犬', tier: '彩箋' },
                  { file: 'companions/glasses-fox.jpg', name: '閱讀狐狸', tier: '彩箋' },
                  { file: 'companions/gold-owl.jpg', name: '金箔貓頭鷹', tier: '金箔' },
                ].map((c) => (
                  <div
                    key={c.name}
                    style={{
                      borderRadius: 16,
                      backgroundColor: '#FFFFFF',
                      border: `1px solid ${PALETTE.paperBorder}`,
                      padding: '8px 8px 10px',
                      textAlign: 'center',
                    }}
                  >
                    <Img
                      src={staticFile(c.file)}
                      style={{ width: '100%', height: 112, borderRadius: 11, objectFit: 'cover', marginBottom: 7 }}
                    />
                    <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 14.5, color: PALETTE.inkPrimary }}>
                      {c.name}
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 12.5, color: PALETTE.inkMuted }}>
                      {c.tier}
                    </div>
                  </div>
                ))}
              </div>

              {/* Authentic v1.0.2 Paper-Slip Progress Card */}
              <div
                style={{
                  marginTop: 18,
                  padding: '18px 20px',
                  borderRadius: 20,
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${PALETTE.paperBorder}`,
                  borderBottom: `2.5px solid ${PALETTE.paperBorderStrong}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
                  <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 17, color: PALETTE.inkPrimary }}>
                    目前紙箋 <span style={{ fontSize: 22, color: PALETTE.terracotta }}>7</span> / 10 張可折一隻
                  </span>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 14, color: PALETTE.inkMuted }}>
                    再集 3 張解鎖新夥伴
                  </span>
                </div>
                <div style={{ height: 8, borderRadius: 99, backgroundColor: '#F2ECE1', overflow: 'hidden', marginBottom: 12 }}>
                  <div style={{ height: '100%', width: '70%', borderRadius: 99, backgroundColor: PALETTE.terracotta }} />
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['收藏文章 +1', '標籤歸檔 +2', '寫下筆記 +3', '翻閱舊藏 +2'].map((rule) => (
                    <span
                      key={rule}
                      style={{
                        padding: '5px 11px',
                        borderRadius: 999,
                        backgroundColor: '#F5EFE5',
                        fontFamily: FONT_SANS,
                        fontWeight: 600,
                        fontSize: 13.5,
                        color: PALETTE.inkSecondary,
                      }}
                    >
                      {rule}
                    </span>
                  ))}
                </div>
              </div>

              <V2BottomTabBar active="desk" />
            </div>
          )}

          {/* VARIANT 6: PRIVACY + DUAL THEME + BACKUP & CACHE */}
          {variant === 'privacy' && (
            <div style={{ width: '100%', height: '100%', backgroundColor: '#FAF7F2', position: 'relative', padding: '26px 22px 0', boxSizing: 'border-box' }}>
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 32, color: PALETTE.inkPrimary }}>
                  書庫設定
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: PALETTE.inkSecondary, marginTop: 4 }}>
                  純本機私密保存 · 免登入 · 無廣告
                </div>
              </div>

              {/* Dual Theme Preview */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 18 }}>
                <div
                  style={{
                    flex: 1,
                    padding: 16,
                    borderRadius: 18,
                    backgroundColor: '#FFFFFF',
                    border: `2px solid ${PALETTE.terracotta}`,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 16, color: PALETTE.terracotta, marginBottom: 6 }}>
                    ☀ 日讀暖和紙
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 14.5, lineHeight: 1.5, color: PALETTE.inkPrimary }}>
                    低疲勞暖米白紙感，白天翻閱清單清新不刺眼。
                  </div>
                </div>
                <div
                  style={{
                    flex: 1,
                    padding: 16,
                    borderRadius: 18,
                    backgroundColor: PALETTE.darkCard,
                    border: '1.5px solid #3C362F',
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 16, color: PALETTE.terracottaLight, marginBottom: 6 }}>
                    ☾ 夜讀暖炭墨
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 14.5, lineHeight: 1.5, color: PALETTE.darkSub }}>
                    深焙暖炭底色，睡前滑回藏文柔和護眼。
                  </div>
                </div>
              </div>

              {/* Backup & Cache Settings Card */}
              <div
                style={{
                  borderRadius: 20,
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${PALETTE.paperBorder}`,
                  borderBottom: `2.5px solid ${PALETTE.paperBorderStrong}`,
                  overflow: 'hidden',
                  marginBottom: 16,
                }}
              >
                {[
                  { icon: '📦', title: '匯出 JSON 完整備份', sub: '保存所有藏文、標籤、筆記與夥伴進度' },
                  { icon: '📝', title: '匯出 Markdown 讀書文稿', sub: '無縫匯入 Obsidian、Notion 等筆記工具' },
                  { icon: '🔄', title: '匯入 JSON 備份還原', sub: '自動略過重複貼文，跨裝置換機超安心' },
                  { icon: '🧹', title: '清理圖片快取', sub: '釋放縮圖暫存空間，完全不影響任何藏文' },
                ].map((row, idx) => (
                  <div
                    key={row.title}
                    style={{
                      padding: '15px 18px',
                      borderTop: idx > 0 ? `1px solid ${PALETTE.paperBorder}` : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                    }}
                  >
                    <span style={{ fontSize: 22 }}>{row.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 17.5, color: PALETTE.inkPrimary }}>
                        {row.title}
                      </div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 14, color: PALETTE.inkMuted, marginTop: 2 }}>
                        {row.sub}
                      </div>
                    </div>
                    <span style={{ fontSize: 18, color: PALETTE.inkMuted }}>›</span>
                  </div>
                ))}
              </div>

              {/* Authentic v1.0.2 Display Preferences Card */}
              <div
                style={{
                  borderRadius: 20,
                  backgroundColor: '#FFFFFF',
                  border: `1px solid ${PALETTE.paperBorder}`,
                  overflow: 'hidden',
                  marginBottom: 16,
                }}
              >
                {[
                  { title: '首頁顯示紙藝小夥伴', sub: '可隨時開啟或切換為純粹閱讀模式' },
                  { title: '滑動操作小技巧提示', sub: '顯示右滑精選、左滑歸檔等手勢引導' },
                ].map((pref, idx) => (
                  <div
                    key={pref.title}
                    style={{
                      padding: '14px 18px',
                      borderTop: idx > 0 ? `1px solid ${PALETTE.paperBorder}` : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 16.5, color: PALETTE.inkPrimary }}>
                        {pref.title}
                      </div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 13.5, color: PALETTE.inkMuted, marginTop: 2 }}>
                        {pref.sub}
                      </div>
                    </div>
                    {/* Toggle Switch ON */}
                    <div
                      style={{
                        width: 48,
                        height: 28,
                        borderRadius: 999,
                        backgroundColor: PALETTE.terracotta,
                        padding: 3,
                        boxSizing: 'border-box',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                      }}
                    >
                      <div style={{ width: 22, height: 22, borderRadius: 99, backgroundColor: '#FFFFFF' }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Privacy Promise Strip */}
              <div
                style={{
                  padding: '15px 18px',
                  borderRadius: 18,
                  backgroundColor: '#F2ECE1',
                  border: `1px solid ${PALETTE.paperBorder}`,
                  fontFamily: FONT_SANS,
                  fontSize: 15,
                  lineHeight: 1.55,
                  color: PALETTE.inkSecondary,
                }}
              >
                🛡️ <strong style={{ color: PALETTE.inkPrimary }}>免帳號・無廣告・不追蹤</strong>
                <br />
                不索取 Threads 帳密，所有資料僅儲存在你的手機本機資料庫。
              </div>

              <V2BottomTabBar active="settings" />
            </div>
          )}
        </AndroidStorePhone>
      </div>
    </AbsoluteFill>
  );
};
