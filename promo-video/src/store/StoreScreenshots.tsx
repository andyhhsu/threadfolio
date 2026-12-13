import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { PhoneFrame } from '../components/PhoneFrame';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';

interface StoreScreenshotProps {
  variant: 'quicksave' | 'editorial' | 'dark_search' | 'backup';
}

export const StoreScreenshot1080x1920: React.FC<StoreScreenshotProps> = ({ variant }) => {
  ensureFontsLoaded();

  const isDarkTheme = variant === 'dark_search';
  const canvasBg = isDarkTheme ? '#13110F' : PALETTE.paperBg;
  const headingColor = isDarkTheme ? '#F4EFE6' : PALETTE.inkPrimary;
  const subColor = isDarkTheme ? '#B2A89C' : PALETTE.inkSecondary;

  const meta = {
    quicksave: {
      badge: '一鍵秒存・零打擾',
      title: '小飛機分享，3 秒歸類',
      subtitle: '自動擷取 #Hashtag・點標籤立即自動歸檔',
    },
    editorial: {
      badge: '溫暖紙感・單手操作',
      title: '右滑精選，點卡直回原文',
      subtitle: '精選專屬紅書籤緞帶・卡片即看個人筆記',
    },
    dark_search: {
      badge: '暖炭黑夜讀・中文秒搜',
      title: '再多收藏，一秒找回',
      subtitle: '中英文全文即時檢索內文、筆記、作者與標籤',
    },
    backup: {
      badge: '純本機隱私・免註冊',
      title: '零廣告，資料完全屬於你',
      subtitle: '支援 Android 自動備份與 JSON / Markdown 匯出',
    },
  }[variant];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: canvasBg,
        alignItems: 'center',
        paddingTop: 108,
        overflow: 'hidden',
      }}
    >
      {/* Ambient subtle radial glow */}
      <div
        style={{
          position: 'absolute',
          top: -120,
          width: 980,
          height: 980,
          borderRadius: 999,
          background: isDarkTheme
            ? 'radial-gradient(circle, rgba(224,122,95,0.16) 0%, rgba(19,17,15,0) 70%)'
            : 'radial-gradient(circle, rgba(196,93,62,0.09) 0%, rgba(250,247,242,0) 70%)',
        }}
      />

      {/* Top Store Headline */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          marginBottom: 46,
          padding: '0 64px',
          zIndex: 5,
        }}
      >
        <div
          style={{
            padding: '9px 26px',
            borderRadius: 999,
            backgroundColor: isDarkTheme ? 'rgba(224,122,95,0.18)' : PALETTE.terracottaSoft,
            border: `1.5px solid ${isDarkTheme ? 'rgba(224,122,95,0.4)' : 'transparent'}`,
            marginBottom: 20,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 24,
              color: isDarkTheme ? '#F09A82' : PALETTE.terracotta,
              letterSpacing: 2,
            }}
          >
            {meta.badge}
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 66,
            color: headingColor,
            letterSpacing: 1,
          }}
        >
          {meta.title}
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 29,
            color: subColor,
            marginTop: 14,
          }}
        >
          {meta.subtitle}
        </div>
      </div>

      {/* Crisp Phone Mockup */}
      <PhoneFrame
        darkStatus={isDarkTheme}
        screenBg={isDarkTheme ? PALETTE.darkBg : PALETTE.paperBg}
      >
        {variant === 'backup' ? (
          /* Settings & Backup Showcase */
          <div style={{ padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 38, color: PALETTE.inkPrimary }}>
                偏好與本機備份
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 20, color: PALETTE.inkSecondary, marginTop: 6 }}>
                純本機儲存・目前收藏 28 篇文章、9 個標籤
              </div>
            </div>

            <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkSecondary, marginTop: 8 }}>
              閱讀紙色主題
            </div>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                border: `1.5px solid ${PALETTE.paperBorder}`,
                padding: 14,
                display: 'flex',
                gap: 10,
              }}
            >
              {[
                { label: '跟隨系統', active: false },
                { label: '米白紙感', active: true },
                { label: '暖炭黑夜讀', active: false },
              ].map((t) => (
                <div
                  key={t.label}
                  style={{
                    flex: 1,
                    padding: '18px 10px',
                    borderRadius: 16,
                    backgroundColor: t.active ? PALETTE.terracottaSoft : PALETTE.paperSurface,
                    border: `2px solid ${t.active ? PALETTE.terracotta : 'transparent'}`,
                    textAlign: 'center',
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 19,
                    color: t.active ? PALETTE.terracotta : PALETTE.inkPrimary,
                  }}
                >
                  {t.label}
                </div>
              ))}
            </div>

            <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkSecondary, marginTop: 8 }}>
              資料備份與換機還原
            </div>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                border: `1.5px solid ${PALETTE.paperBorder}`,
                overflow: 'hidden',
              }}
            >
              {[
                { title: '匯出完整 JSON 備份', sub: '保存貼文、標籤、顏色與筆記，可存 Google Drive 跨機還原' },
                { title: '匯出 Markdown 雜誌彙整', sub: '可讀性極佳的 .md 文件，適合匯入 Obsidian 或 Notion' },
                { title: '從 JSON 備份檔匯入還原', sub: '自動依原文網址去重合併，不會覆蓋既有收藏' },
              ].map((row, i) => (
                <div
                  key={row.title}
                  style={{
                    padding: '22px 24px',
                    borderTop: i > 0 ? `1px solid ${PALETTE.paperBorder}` : 'none',
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: PALETTE.inkPrimary }}>
                    {row.title}
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 18, color: PALETTE.inkMuted, marginTop: 5 }}>
                    {row.sub}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                backgroundColor: PALETTE.sageSoft,
                borderRadius: 20,
                padding: '18px 22px',
                fontFamily: FONT_SANS,
                fontSize: 19,
                lineHeight: 1.55,
                color: '#38573B',
              }}
            >
              ✓ 100% 純本機 SQLite 儲存・免註冊登入・零廣告追蹤，並支援 Android 系統自動雲端備份。
            </div>
          </div>
        ) : (
          /* Feed Showcase (quicksave / editorial / dark_search) */
          <div style={{ padding: '22px 26px', position: 'relative', height: '100%', boxSizing: 'border-box' }}>
            {/* Masthead */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Img
                  src={staticFile('icon.png')}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    border: `1px solid ${isDarkTheme ? PALETTE.darkBorder : PALETTE.paperBorder}`,
                  }}
                />
                <span style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 38, color: headingColor }}>
                  脆箋
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 20, color: subColor, marginTop: 6 }}>
                  共 28 箋
                </span>
              </div>
              <div
                style={{
                  padding: '9px 20px',
                  borderRadius: 999,
                  backgroundColor: isDarkTheme ? PALETTE.terracottaLight : PALETTE.terracotta,
                  color: isDarkTheme ? '#161412' : '#FFFDF9',
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 19,
                }}
              >
                + 收連結
              </div>
            </div>

            {/* Search Capsule */}
            <div
              style={{
                backgroundColor: isDarkTheme ? PALETTE.darkCard : '#FFFFFF',
                border: `1.5px solid ${
                  variant === 'dark_search'
                    ? PALETTE.terracottaLight
                    : isDarkTheme
                      ? PALETTE.darkBorder
                      : PALETTE.paperBorder
                }`,
                borderRadius: 999,
                padding: '14px 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 18,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: variant === 'dark_search' ? 700 : 400,
                  fontSize: 21,
                  color: variant === 'dark_search' ? headingColor : subColor,
                }}
              >
                {variant === 'dark_search' ? '咖啡' : '搜尋內文、筆記、@作者或 #標籤…'}
              </span>
              <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 18, color: PALETTE.terracottaLight }}>
                ⇅ 排序
              </span>
            </div>

            {/* Status Pills */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              {[
                { label: '待整理', count: 1, active: false },
                { label: '全部', count: 28, active: true },
                { label: '精選', count: 9, active: false },
                { label: '歸檔', count: 27, active: false },
              ].map((t) => (
                <div
                  key={t.label}
                  style={{
                    padding: '9px 18px',
                    borderRadius: 999,
                    backgroundColor: t.active
                      ? headingColor
                      : isDarkTheme
                        ? PALETTE.darkCard
                        : '#FFFFFF',
                    color: t.active ? canvasBg : subColor,
                    border: `1.5px solid ${
                      t.active ? headingColor : isDarkTheme ? PALETTE.darkBorder : PALETTE.paperBorder
                    }`,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 19,
                  }}
                >
                  {t.label} {t.count}
                </div>
              ))}
            </div>

            {/* Hero Card */}
            <div
              style={{
                backgroundColor: isDarkTheme ? PALETTE.darkCard : '#FFFFFF',
                borderRadius: 28,
                border: `1.5px solid ${isDarkTheme ? PALETTE.darkBorder : PALETTE.paperBorder}`,
                padding: '24px 26px',
                position: 'relative',
                overflow: 'hidden',
                marginBottom: 18,
                boxShadow: isDarkTheme
                  ? '0 10px 26px rgba(0,0,0,0.4)'
                  : '0 8px 24px rgba(42,33,24,0.06)',
              }}
            >
              {/* Brand Bookmark Ribbon on Starred Card */}
              <div style={{ position: 'absolute', top: -1, right: 34 }}>
                <svg width="20" height="30" viewBox="0 0 13 20">
                  <polygon
                    points="0,0 13,0 13,20 6.5,15.2 0,20"
                    fill={isDarkTheme ? PALETTE.terracottaLight : PALETTE.terracotta}
                  />
                </svg>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 99,
                    backgroundColor: isDarkTheme ? PALETTE.darkSurface : PALETTE.paperSurface,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_SERIF,
                    fontWeight: 700,
                    fontSize: 22,
                    color: isDarkTheme ? PALETTE.terracottaLight : PALETTE.terracotta,
                  }}
                >
                  台
                </div>
                <div>
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: headingColor }}>
                    台北巷弄咖啡誌
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 17, color: subColor }}>
                    @taipei.coffee.notes · 2 小時前
                  </div>
                </div>
              </div>

              <div style={{ fontFamily: FONT_SANS, fontSize: 21, lineHeight: 1.56, color: headingColor, marginBottom: 16 }}>
                大安區靜巷裡藏著一間只有八個座位的手沖吧台，下午三點陽光斜射超療癒，微苦焦糖布丁收尾非常平衡。
              </div>

              {variant !== 'dark_search' ? (
                <div
                  style={{
                    width: '100%',
                    height: 180,
                    borderRadius: 18,
                    background:
                      'linear-gradient(135deg, #DEC5A8 0%, #B7845B 52%, #593924 100%)',
                    marginBottom: 16,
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
              ) : null}

              <div
                style={{
                  backgroundColor: isDarkTheme ? PALETTE.darkSurface : PALETTE.paperSurface,
                  borderLeft: `4px solid ${isDarkTheme ? PALETTE.terracottaLight : PALETTE.terracotta}`,
                  borderRadius: 10,
                  padding: '11px 16px',
                  fontFamily: FONT_SERIF,
                  fontSize: 19,
                  color: subColor,
                  marginBottom: 16,
                }}
              >
                週末約朋友去，記得先看公告當日公休時間。
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  <span
                    style={{
                      padding: '6px 16px',
                      borderRadius: 999,
                      backgroundColor: isDarkTheme ? '#3D251E' : PALETTE.terracottaSoft,
                      color: isDarkTheme ? '#F09A82' : '#9E4226',
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 17,
                    }}
                  >
                    ● #台北咖啡
                  </span>
                  <span
                    style={{
                      padding: '6px 16px',
                      borderRadius: 999,
                      backgroundColor: isDarkTheme ? '#223325' : PALETTE.sageSoft,
                      color: isDarkTheme ? '#95BF99' : '#38573B',
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 17,
                    }}
                  >
                    ● #周末散步
                  </span>
                </div>
                <span style={{ fontFamily: FONT_SANS, fontSize: 17, color: subColor }}>
                  Threads ↗
                </span>
              </div>
            </div>

            {/* Second Card for editorial/dark_search, or QuickSaveBar for quicksave */}
            {variant === 'quicksave' ? (
              <div
                style={{
                  position: 'absolute',
                  left: 22,
                  right: 22,
                  bottom: 24,
                  backgroundColor: '#FFFDF9',
                  borderRadius: 28,
                  border: `2px solid ${PALETTE.sage}`,
                  boxShadow: '0 18px 42px rgba(42,33,24,0.2)',
                  overflow: 'hidden',
                }}
              >
                <div style={{ height: 5, width: '100%', backgroundColor: PALETTE.sage }} />
                <div style={{ padding: '18px 22px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div>
                      <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: PALETTE.inkPrimary }}>
                        ✓ 已加標籤並自動歸檔
                      </div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: PALETTE.inkMuted }}>
                        @taipei.coffee.notes · 整理完成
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
                  <div style={{ display: 'flex', gap: 10 }}>
                    <span
                      style={{
                        padding: '8px 18px',
                        borderRadius: 999,
                        backgroundColor: PALETTE.terracotta,
                        color: '#FFFDF9',
                        fontFamily: FONT_SANS,
                        fontWeight: 700,
                        fontSize: 18,
                      }}
                    >
                      ✓ #台北咖啡
                    </span>
                    <span
                      style={{
                        padding: '8px 16px',
                        borderRadius: 999,
                        backgroundColor: PALETTE.paperSurface,
                        color: PALETTE.inkSecondary,
                        fontFamily: FONT_SANS,
                        fontSize: 18,
                      }}
                    >
                      ✦ +手沖
                    </span>
                    <span
                      style={{
                        padding: '8px 16px',
                        borderRadius: 999,
                        backgroundColor: PALETTE.paperSurface,
                        color: PALETTE.inkSecondary,
                        fontFamily: FONT_SANS,
                        fontSize: 18,
                      }}
                    >
                      #好店名單
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: isDarkTheme ? PALETTE.darkCard : '#FFFFFF',
                  borderRadius: 28,
                  border: `1.5px solid ${isDarkTheme ? PALETTE.darkBorder : PALETTE.paperBorder}`,
                  padding: '22px 26px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 99,
                      backgroundColor: isDarkTheme ? PALETTE.darkSurface : PALETTE.paperSurface,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: FONT_SERIF,
                      fontWeight: 700,
                      fontSize: 21,
                      color: isDarkTheme ? PALETTE.terracottaLight : PALETTE.terracotta,
                    }}
                  >
                    焙
                  </div>
                  <div>
                    <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: headingColor }}>
                      城南自家烘焙所
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 17, color: subColor }}>
                      @roastery.south · 昨天
                    </div>
                  </div>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 21, lineHeight: 1.56, color: headingColor }}>
                  淺焙肯亞冰手沖果酸明亮乾淨，吧台有插座很適合帶筆電安靜讀書整個下午…
                </div>
              </div>
            )}
          </div>
        )}
      </PhoneFrame>
    </AbsoluteFill>
  );
};
