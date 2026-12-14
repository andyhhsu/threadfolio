import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { PhoneFrame } from '../components/PhoneFrame';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';

export type StoreScreenshotVariant =
  | 'quicksave'
  | 'editorial'
  | 'search'
  | 'index'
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

const BottomTabBar: React.FC<{ active: 'feed' | 'index' | 'settings' }> = ({ active }) => (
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
      { id: 'feed', label: '收藏', icon: '▤' },
      { id: 'index', label: '索引', icon: '#' },
      { id: 'settings', label: '設定', icon: '⚙' },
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
          }}
        >
          <div
            style={{
              padding: '4px 20px',
              borderRadius: 999,
              backgroundColor: isActive ? PALETTE.terracottaSoft : 'transparent',
              color: isActive ? PALETTE.terracotta : PALETTE.inkMuted,
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 20,
            }}
          >
            {tab.icon}
          </div>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: isActive ? 700 : 500,
              fontSize: 16,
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

export const StoreScreenshot1080x1920: React.FC<StoreScreenshotProps> = ({ variant }) => {
  ensureFontsLoaded();

  const meta = {
    quicksave: {
      badge: '一鍵秒存・免登入',
      title: 'Threads 好文，按分享就收',
      subtitle: '免登入帳號・自動抓 #標籤 3 秒歸檔',
    },
    editorial: {
      badge: '溫暖紙感・好整理',
      title: '寫下筆記，點卡直回原文',
      subtitle: '右滑加入精選書籤・左滑瞬間歸檔',
    },
    search: {
      badge: '關鍵字秒搜',
      title: '忘記誰發的？打字一秒找到',
      subtitle: '貼文內容、個人筆記、作者與標籤全都能搜',
    },
    index: {
      badge: '自動分類索引',
      title: '標籤與作者，自動幫你分類',
      subtitle: '探店名單、乾貨攻略、最愛創作者一眼看盡',
    },
    privacy: {
      badge: '安心隱私・雙主題',
      title: '免註冊零廣告，資料只留你手機',
      subtitle: '支援米白／深色夜讀，換機也能一鍵備份帶走',
    },
  }[variant];

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #FCF9F4 0%, #F5EFE4 58%, #EFE6D8 100%)',
        alignItems: 'center',
        paddingTop: 102,
        overflow: 'hidden',
      }}
    >
      {/* Unified warm morning radial light */}
      <div
        style={{
          position: 'absolute',
          top: -180,
          width: 1020,
          height: 1020,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(255,253,249,0.95) 0%, rgba(196,93,62,0.07) 48%, rgba(250,247,242,0) 72%)',
        }}
      />

      {/* Top Store Headline */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          marginBottom: 42,
          padding: '0 54px',
          zIndex: 5,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '9px 26px',
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: '1.5px solid #E5DBCB',
            boxShadow: '0 6px 18px rgba(42, 33, 24, 0.06)',
            marginBottom: 20,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: 99,
              backgroundColor: PALETTE.terracotta,
            }}
          />
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 24,
              color: PALETTE.terracotta,
              letterSpacing: 1.5,
            }}
          >
            {meta.badge}
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: variant === 'privacy' ? 58 : 62,
            color: PALETTE.inkPrimary,
            letterSpacing: 0.5,
            lineHeight: 1.2,
          }}
        >
          {meta.title}
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 28,
            color: PALETTE.inkSecondary,
            marginTop: 14,
            lineHeight: 1.4,
          }}
        >
          {meta.subtitle}
        </div>
      </div>

      {/* Crisp Phone Mockup (Warm Ivory Paper UI inside) */}
      <PhoneFrame darkStatus={false} screenBg={PALETTE.paperBg}>
        {variant === 'privacy' ? (
          /* Screen 5: Privacy Promise + Dual Theme Preview + Backup */
          <div style={{ padding: '22px 26px', position: 'relative', height: '100%', boxSizing: 'border-box' }}>
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 38, color: PALETTE.inkPrimary }}>
                設定與隱私備份
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 19, color: PALETTE.inkSecondary, marginTop: 4 }}>
                純本機儲存・目前收藏 28 篇文章、9 個標籤
              </div>
            </div>

            {/* Prominent Privacy Guarantee Card */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                border: `1.5px solid #CFE0D1`,
                padding: '20px 22px',
                marginBottom: 18,
                boxShadow: '0 8px 20px rgba(74, 112, 77, 0.07)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 99,
                    backgroundColor: PALETTE.sageSoft,
                    color: '#38573B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 17,
                  }}
                >
                  ✓
                </span>
                <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: '#2F4D32' }}>
                  零盜帳風險・資料 100% 留在本機
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {['免登入 Threads 帳號', '完全零廣告追蹤', '不讀相簿與聯絡人'].map((item) => (
                  <span
                    key={item}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.sageSoft,
                      color: '#38573B',
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 16.5,
                    }}
                  >
                    ✓ {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Dual Theme Live Side-by-Side Preview */}
            <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkSecondary, marginBottom: 10 }}>
              閱讀紙色主題（支援淺／深自動切換）
            </div>
            <div style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
              {/* Warm Ivory Light Preview */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: '#FAF7F2',
                  borderRadius: 22,
                  border: `2.5px solid ${PALETTE.terracotta}`,
                  padding: '16px 16px',
                  boxShadow: '0 8px 20px rgba(196,93,62,0.12)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 20, color: PALETTE.inkPrimary }}>
                    米白紙感
                  </span>
                  <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 14, color: PALETTE.terracotta }}>
                    使用中
                  </span>
                </div>
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 12,
                    border: `1px solid ${PALETTE.paperBorder}`,
                    padding: '10px 12px',
                  }}
                >
                  <div style={{ height: 10, width: '65%', borderRadius: 6, backgroundColor: '#24201C', marginBottom: 8 }} />
                  <div style={{ height: 8, width: '92%', borderRadius: 6, backgroundColor: '#C5BBAE', marginBottom: 6 }} />
                  <div style={{ height: 8, width: '74%', borderRadius: 6, backgroundColor: '#C5BBAE' }} />
                </div>
              </div>

              {/* Warm Charcoal Dark Preview */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: '#161412',
                  borderRadius: 22,
                  border: '1.5px solid #3A342E',
                  padding: '16px 16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 20, color: '#F4EFE6' }}>
                    暖炭夜讀
                  </span>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 14, color: '#A3998C' }}>
                    護眼深色
                  </span>
                </div>
                <div
                  style={{
                    backgroundColor: '#211E1B',
                    borderRadius: 12,
                    border: '1px solid #342F29',
                    padding: '10px 12px',
                  }}
                >
                  <div style={{ height: 10, width: '65%', borderRadius: 6, backgroundColor: '#F4EFE6', marginBottom: 8 }} />
                  <div style={{ height: 8, width: '92%', borderRadius: 6, backgroundColor: '#7A7167', marginBottom: 6 }} />
                  <div style={{ height: 8, width: '74%', borderRadius: 6, backgroundColor: '#7A7167' }} />
                </div>
              </div>
            </div>

            {/* Backup Options */}
            <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkSecondary, marginBottom: 10 }}>
              換機備份與隨時帶走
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
                { title: '一鍵匯出完整備份檔', sub: '保存所有貼文、標籤與筆記，換手機輕鬆還原' },
                { title: '匯出好讀筆記文件（Markdown）', sub: '直接整理成文字筆記，方便存進 Notion 或雲端' },
                { title: '支援 Android 系統自動備份', sub: '自動隨 Google 帳號安全保存，不怕資料遺失' },
              ].map((row, i) => (
                <div
                  key={row.title}
                  style={{
                    padding: '18px 22px',
                    borderTop: i > 0 ? `1px solid ${PALETTE.paperBorder}` : 'none',
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: PALETTE.inkPrimary }}>
                    {row.title}
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 17, color: PALETTE.inkMuted, marginTop: 4 }}>
                    {row.sub}
                  </div>
                </div>
              ))}
            </div>

            <BottomTabBar active="settings" />
          </div>
        ) : variant === 'index' ? (
          /* Screen 4: Tags & Authors Directory Index */
          <div style={{ padding: '22px 26px', position: 'relative', height: '100%', boxSizing: 'border-box' }}>
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 38, color: PALETTE.inkPrimary }}>
                索引與目錄
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 19, color: PALETTE.inkSecondary, marginTop: 4 }}>
                9 個主題標籤・14 位常收藏創作者
              </div>
            </div>

            {/* Segment Switcher */}
            <div
              style={{
                display: 'flex',
                backgroundColor: '#EFE8DC',
                borderRadius: 16,
                padding: 5,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  flex: 1,
                  padding: '11px 0',
                  borderRadius: 12,
                  backgroundColor: '#FFFFFF',
                  textAlign: 'center',
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 19,
                  color: PALETTE.inkPrimary,
                  boxShadow: '0 3px 8px rgba(42,33,24,0.08)',
                }}
              >
                主題標籤 (9)
              </div>
              <div
                style={{
                  flex: 1,
                  padding: '11px 0',
                  textAlign: 'center',
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 19,
                  color: PALETTE.inkSecondary,
                }}
              >
                創作者目錄 (14)
              </div>
            </div>

            {/* Tag Cloud Card */}
            <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkSecondary, marginBottom: 10 }}>
              熱門分類標籤
            </div>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                border: `1.5px solid ${PALETTE.paperBorder}`,
                padding: '20px 20px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 11,
                marginBottom: 22,
              }}
            >
              {[
                { name: '#台北咖啡', count: 8, bg: '#FCECE6', fg: '#9E4226', dot: '#C45D3E' },
                { name: '#設計靈感', count: 6, bg: '#EAEFF7', fg: '#32517A', dot: '#4A73A8' },
                { name: '#京都散步', count: 5, bg: '#EBF3EC', fg: '#38573B', dot: '#4A704D' },
                { name: '#AI工作流', count: 4, bg: '#F4EDF8', fg: '#5D3C7A', dot: '#8257A8' },
                { name: '#周末好店', count: 4, bg: '#FBF2E1', fg: '#8A5A19', dot: '#C78529' },
                { name: '#拉麵名單', count: 3, bg: '#FCECE6', fg: '#9E4226', dot: '#C45D3E' },
                { name: '#閱讀筆記', count: 3, bg: '#EBF3EC', fg: '#38573B', dot: '#4A704D' },
              ].map((tag) => (
                <div
                  key={tag.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 18px',
                    borderRadius: 999,
                    backgroundColor: tag.bg,
                    color: tag.fg,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 19,
                  }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: tag.dot }} />
                  <span>{tag.name}</span>
                  <span style={{ opacity: 0.72, fontSize: 17 }}>{tag.count}</span>
                </div>
              ))}
            </div>

            {/* Authors List */}
            <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 19, color: PALETTE.inkSecondary, marginBottom: 10 }}>
              常收藏的 Threads 創作者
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
                { char: '台', name: '台北巷弄咖啡誌', handle: '@taipei.coffee.notes', count: '6 篇' },
                { char: '林', name: '林森設計筆記', handle: '@ui.craft.studio', count: '5 篇' },
                { char: '京', name: '京都慢旅手札', handle: '@kyoto.slowtravel', count: '4 篇' },
                { char: '工', name: '效率開發筆記', handle: '@dev.workflow.tw', count: '3 篇' },
              ].map((author, idx) => (
                <div
                  key={author.handle}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 22px',
                    borderTop: idx > 0 ? `1px solid ${PALETTE.paperBorder}` : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 99,
                        backgroundColor: PALETTE.paperSurface,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: FONT_SERIF,
                        fontWeight: 700,
                        fontSize: 20,
                        color: PALETTE.terracotta,
                      }}
                    >
                      {author.char}
                    </div>
                    <div>
                      <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20, color: PALETTE.inkPrimary }}>
                        {author.name}
                      </div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: PALETTE.inkMuted }}>
                        {author.handle}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '6px 14px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.paperSurface,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 16,
                      color: PALETTE.inkSecondary,
                    }}
                  >
                    {author.count} ›
                  </div>
                </div>
              ))}
            </div>

            <BottomTabBar active="index" />
          </div>
        ) : (
          /* Screens 1, 2, 3: Unified Warm Ivory Editorial Feed Showcase */
          <div style={{ padding: '20px 26px', position: 'relative', height: '100%', boxSizing: 'border-box' }}>
            {/* Masthead */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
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
                <span style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 38, color: PALETTE.inkPrimary }}>
                  脆箋
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 19, color: PALETTE.inkMuted, marginTop: 6 }}>
                  共 28 箋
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

            {/* Search Capsule */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: `2px solid ${variant === 'search' ? PALETTE.terracotta : PALETTE.paperBorder}`,
                borderRadius: 999,
                padding: '13px 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: variant === 'search' ? 14 : 16,
                boxShadow: variant === 'search' ? '0 8px 22px rgba(196, 93, 62, 0.14)' : 'none',
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: variant === 'search' ? 700 : 400,
                  fontSize: 21,
                  color: variant === 'search' ? PALETTE.inkPrimary : PALETTE.inkMuted,
                }}
              >
                {variant === 'search' ? '🔍 布丁' : '搜尋內文、筆記、@作者或 #標籤…'}
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 17,
                  color: variant === 'search' ? PALETTE.terracotta : PALETTE.inkSecondary,
                }}
              >
                {variant === 'search' ? '找到 2 篇' : '⇅ 排序'}
              </span>
            </div>

            {/* Search Result Sub-chips OR Status Tabs */}
            {variant === 'search' ? (
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <span
                  style={{
                    padding: '7px 16px',
                    borderRadius: 999,
                    backgroundColor: PALETTE.inkPrimary,
                    color: '#FFFDF9',
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 17,
                  }}
                >
                  最新收藏
                </span>
                <span
                  style={{
                    padding: '7px 16px',
                    borderRadius: 999,
                    backgroundColor: PALETTE.terracottaSoft,
                    color: PALETTE.terracotta,
                    border: `1.5px solid ${PALETTE.terracotta}`,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 17,
                  }}
                >
                  ✎ 只看有筆記
                </span>
                <span
                  style={{
                    padding: '7px 16px',
                    borderRadius: 999,
                    backgroundColor: '#FFFFFF',
                    color: PALETTE.inkSecondary,
                    border: `1.5px solid ${PALETTE.paperBorder}`,
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 17,
                  }}
                >
                  全部作者
                </span>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                {[
                  { label: '待整理', count: 1, active: false },
                  { label: '全部', count: 28, active: true },
                  { label: '精選', count: 9, active: false },
                  { label: '歸檔', count: 27, active: false },
                ].map((t) => (
                  <div
                    key={t.label}
                    style={{
                      padding: '8px 17px',
                      borderRadius: 999,
                      backgroundColor: t.active ? PALETTE.inkPrimary : '#FFFFFF',
                      color: t.active ? '#FAF7F2' : PALETTE.inkSecondary,
                      border: `1.5px solid ${t.active ? PALETTE.inkPrimary : PALETTE.paperBorder}`,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 18,
                    }}
                  >
                    {t.label} {t.count}
                  </div>
                ))}
              </div>
            )}

            {/* QuickSave Share Flow Context Strip (Card 1 only) */}
            {variant === 'quicksave' ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  padding: '10px 18px',
                  borderRadius: 16,
                  backgroundColor: PALETTE.terracottaSoft,
                  border: `1px solid rgba(196,93,62,0.28)`,
                  marginBottom: 16,
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 18,
                  color: '#9E4226',
                }}
              >
                <span>Threads 按分享</span>
                <span>→</span>
                <span>選「脆箋」</span>
                <span>→</span>
                <span>3 秒歸檔完成 ✓</span>
              </div>
            ) : null}

            {/* Hero Card */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 26,
                border: `1.5px solid ${PALETTE.paperBorder}`,
                padding: '22px 24px',
                position: 'relative',
                overflow: 'hidden',
                marginBottom: 16,
                boxShadow: '0 8px 24px rgba(42,33,24,0.06)',
              }}
            >
              {/* Brand Bookmark Ribbon on Starred Card */}
              <div style={{ position: 'absolute', top: -1, right: 32 }}>
                <svg width="20" height="30" viewBox="0 0 13 20">
                  <polygon points="0,0 13,0 13,20 6.5,15.2 0,20" fill={PALETTE.terracotta} />
                </svg>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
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
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: PALETTE.inkPrimary }}>
                    台北巷弄咖啡誌
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 16.5, color: PALETTE.inkMuted }}>
                    @taipei.coffee.notes · 2 小時前
                  </div>
                </div>
              </div>

              <div style={{ fontFamily: FONT_SANS, fontSize: 20.5, lineHeight: 1.56, color: PALETTE.inkPrimary, marginBottom: 14 }}>
                {variant === 'search' ? (
                  <>
                    大安區靜巷裡藏著一間只有八個座位的手沖吧台，下午三點陽光斜射超療癒，微苦焦糖
                    <HighlightWord>布丁</HighlightWord>
                    收尾非常平衡。
                  </>
                ) : (
                  '大安區靜巷裡藏著一間只有八個座位的手沖吧台，下午三點陽光斜射超療癒，微苦焦糖布丁收尾非常平衡。'
                )}
              </div>

              {variant === 'editorial' ? (
                <div
                  style={{
                    width: '100%',
                    height: 165,
                    borderRadius: 18,
                    background: 'linear-gradient(135deg, #DEC5A8 0%, #B7845B 52%, #593924 100%)',
                    marginBottom: 14,
                    display: 'flex',
                    alignItems: 'flex-end',
                    padding: '14px 18px',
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
                  backgroundColor: PALETTE.paperSurface,
                  borderLeft: `4px solid ${PALETTE.terracotta}`,
                  borderRadius: 10,
                  padding: '10px 15px',
                  fontFamily: FONT_SERIF,
                  fontSize: 18.5,
                  color: PALETTE.inkSecondary,
                  marginBottom: 14,
                }}
              >
                {variant === 'search' ? (
                  <>
                    週末約朋友去，招牌焦糖<HighlightWord>布丁</HighlightWord>每天限量要早點到。
                  </>
                ) : (
                  '週末約朋友去，記得先看公告當日公休時間。'
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 9 }}>
                  <span
                    style={{
                      padding: '6px 15px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.terracottaSoft,
                      color: '#9E4226',
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 16.5,
                    }}
                  >
                    ● #台北咖啡
                  </span>
                  <span
                    style={{
                      padding: '6px 15px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.sageSoft,
                      color: '#38573B',
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 16.5,
                    }}
                  >
                    ● #周末散步
                  </span>
                </div>
                <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 16.5, color: PALETTE.terracotta }}>
                  Threads ↗
                </span>
              </div>
            </div>

            {/* Second Card (and QuickSaveBar floating over feed for Card 1) */}
            {variant === 'quicksave' ? (
              <>
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 26,
                    border: `1.5px solid ${PALETTE.paperBorder}`,
                    padding: '20px 24px',
                    opacity: 0.78,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 99,
                        backgroundColor: PALETTE.paperSurface,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: FONT_SERIF,
                        fontWeight: 700,
                        fontSize: 19,
                        color: PALETTE.terracotta,
                      }}
                    >
                      林
                    </div>
                    <div>
                      <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20, color: PALETTE.inkPrimary }}>
                        林森設計筆記
                      </div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: PALETTE.inkMuted }}>
                        @ui.craft.studio · 昨天
                      </div>
                    </div>
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 19.5, lineHeight: 1.5, color: PALETTE.inkPrimary }}>
                    讓使用者覺得順手的關鍵，從來不是炫技動畫，而是減少一次不必要的跳轉…
                  </div>
                </div>
                <div
                  style={{
                    position: 'absolute',
                    left: 22,
                    right: 22,
                    bottom: 98,
                    backgroundColor: '#FFFDF9',
                    borderRadius: 26,
                    border: `2px solid ${PALETTE.sage}`,
                    boxShadow: '0 20px 44px rgba(42,33,24,0.18)',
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
                          @taipei.coffee.notes · 3 秒自動收起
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
                          fontSize: 17.5,
                        }}
                      >
                        ✎ 寫筆記
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <span
                        style={{
                          padding: '8px 17px',
                          borderRadius: 999,
                          backgroundColor: PALETTE.terracotta,
                          color: '#FFFDF9',
                          fontFamily: FONT_SANS,
                          fontWeight: 700,
                          fontSize: 17.5,
                        }}
                      >
                        ✓ #台北咖啡
                      </span>
                      <span
                        style={{
                          padding: '8px 15px',
                          borderRadius: 999,
                          backgroundColor: PALETTE.paperSurface,
                          color: PALETTE.inkSecondary,
                          fontFamily: FONT_SANS,
                          fontSize: 17.5,
                        }}
                      >
                        ✦ +手沖
                      </span>
                      <span
                        style={{
                          padding: '8px 15px',
                          borderRadius: 999,
                          backgroundColor: PALETTE.paperSurface,
                          color: PALETTE.inkSecondary,
                          fontFamily: FONT_SANS,
                          fontSize: 17.5,
                        }}
                      >
                        #好店名單
                      </span>
                    </div>
                  </div>
                </div>
              </>
            ) : variant === 'search' ? (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 26,
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  padding: '20px 24px',
                  boxShadow: '0 6px 18px rgba(42,33,24,0.05)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 10 }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 99,
                      backgroundColor: PALETTE.paperSurface,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: FONT_SERIF,
                      fontWeight: 700,
                      fontSize: 20,
                      color: PALETTE.terracotta,
                    }}
                  >
                    京
                  </div>
                  <div>
                    <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20, color: PALETTE.inkPrimary }}>
                      京都慢旅手札
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: PALETTE.inkMuted }}>
                      @kyoto.slowtravel · 3 天前
                    </div>
                  </div>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 20, lineHeight: 1.54, color: PALETTE.inkPrimary, marginBottom: 12 }}>
                  鴨川旁的昭和純喫茶，點一杯深焙咖啡配硬質手工<HighlightWord>布丁</HighlightWord>，窗外就是整片秋日銀杏。
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      padding: '5px 14px',
                      borderRadius: 999,
                      backgroundColor: PALETTE.sageSoft,
                      color: '#38573B',
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 16,
                    }}
                  >
                    ● #京都散步
                  </span>
                  <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 16, color: PALETTE.terracotta }}>
                    Threads ↗
                  </span>
                </div>
              </div>
            ) : (
              /* Editorial Card 2 with subtle swipe-right Star reveal */
              <div
                style={{
                  position: 'relative',
                  borderRadius: 26,
                  backgroundColor: PALETTE.terracotta,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 22,
                    top: 0,
                    bottom: 0,
                    display: 'flex',
                    alignItems: 'center',
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 20,
                    color: '#FFFDF9',
                  }}
                >
                  ★ 精選
                </div>
                <div
                  style={{
                    transform: 'translateX(106px)',
                    backgroundColor: '#FFFFFF',
                    borderRadius: 26,
                    border: `1.5px solid ${PALETTE.paperBorder}`,
                    padding: '20px 24px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 99,
                        backgroundColor: PALETTE.paperSurface,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: FONT_SERIF,
                        fontWeight: 700,
                        fontSize: 19,
                        color: PALETTE.terracotta,
                      }}
                    >
                      焙
                    </div>
                    <div>
                      <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20, color: PALETTE.inkPrimary }}>
                        城南自家烘焙所
                      </div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: PALETTE.inkMuted }}>
                        @roastery.south · 昨天
                      </div>
                    </div>
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 19.5, lineHeight: 1.5, color: PALETTE.inkPrimary }}>
                    淺焙肯亞冰手沖果酸明亮乾淨，吧台有插座很適合安靜讀書整個下午…
                  </div>
                </div>
              </div>
            )}

            <BottomTabBar active="feed" />
          </div>
        )}
      </PhoneFrame>
    </AbsoluteFill>
  );
};
