import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PhoneFrame } from '../components/PhoneFrame';
import { ensureFontsLoaded, FONT_SANS, FONT_SERIF } from '../fonts';
import { PALETTE } from '../theme';
import { IvoryStudioStage } from '../v3/IvoryStudioStage';
import {
  GooglePlayBadge,
  V5_COMPANION_SHOWCASE,
  V5HeaderPill,
  V5TrustSlam,
  V5WashiQuoteCard,
} from './V5Shared';

/**
 * 1920×1080 (16:9) @ 60fps = 1200 frames (20.0s)
 * Google Play Store Widescreen Promo Video — Zero black bars on YouTube/Play!
 */
export const V5_PLAY_16X9_FRAMES = 1200;

/* 1) Widescreen Dark Pain Hook (0–132f) */
const WidePainHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l1 = spring({ frame, fps, config: { damping: 14, stiffness: 220 } });
  const l2 = spring({ frame: frame - 30, fps, config: { damping: 13, stiffness: 210 } });
  const drift = interpolate(frame, [0, 132], [0, -64]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.darkBg,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {[
        { top: 110, left: 70, r: -6 },
        { bottom: 110, left: 110, r: 5 },
        { top: 130, right: 80, r: 7 },
        { bottom: 120, right: 100, r: -5 },
      ].map((c, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: c.top,
            bottom: c.bottom,
            left: c.left,
            right: c.right,
            width: 340,
            height: 140,
            borderRadius: 24,
            backgroundColor: '#2A2520',
            border: '1px solid #3C352E',
            opacity: 0.16,
            transform: `translateY(${drift * (0.65 + i * 0.18)}px) rotate(${c.r}deg)`,
          }}
        />
      ))}

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, zIndex: 2 }}>
        <V5HeaderPill dark text="Threads 重度讀者都懂的痛" />
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 88,
            color: '#F4EFE6',
            lineHeight: 1.2,
            opacity: interpolate(l1, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${interpolate(l1, [0, 1], [28, 0])}px)`,
          }}
        >
          滑 Threads 按了一堆珍藏
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 98,
            color: PALETTE.terracottaLight,
            lineHeight: 1.15,
            opacity: interpolate(l2, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `scale(${interpolate(l2, [0, 1], [0.88, 1])})`,
          }}
        >
          三天後根本找不到？
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 2) Split Widescreen: 5s Share & Auto-Archive (132–312f) */
const WideQuickSave: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftIn = spring({ frame, fps, config: { damping: 15, stiffness: 170 } });
  const phoneIn = spring({ frame: frame - 6, fps, config: { damping: 16, stiffness: 155 } });
  const barIn = spring({ frame: frame - 24, fps, config: { damping: 15, stiffness: 190 } });
  const tagTapped = frame >= 84;
  const barExit = frame >= 146 ? spring({ frame: frame - 146, fps, config: { damping: 18, stiffness: 200 } }) : 0;
  const countdownPct = tagTapped
    ? interpolate(frame, [84, 152], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : interpolate(frame, [24, 174], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <IvoryStudioStage accentIntensity={0.9}>
      <AbsoluteFill
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 130px',
        }}
      >
        {/* Left Editorial Copy */}
        <div
          style={{
            width: 820,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 24,
            opacity: interpolate(leftIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateX(${interpolate(leftIn, [0, 1], [-40, 0])}px)`,
          }}
        >
          <V5HeaderPill text="01・Threads 分享即收藏" />
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 82,
              lineHeight: 1.18,
              color: PALETTE.inkPrimary,
            }}
          >
            按分享，
            <br />
            5 秒輕鬆分類
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 32,
              lineHeight: 1.55,
              color: PALETTE.inkSecondary,
            }}
          >
            在 Threads 點「分享 → 脆箋」即刻收進書庫，
            <br />
            輕點標籤自動歸檔，提示條自動收起不打擾。
          </div>
        </div>

        {/* Right Scaled Phone */}
        <div
          style={{
            transform: `scale(${interpolate(phoneIn, [0, 1], [0.68, 0.76])}) translateY(${interpolate(phoneIn, [0, 1], [60, 0])}px)`,
            transformOrigin: 'center center',
          }}
        >
          <PhoneFrame screenBg={PALETTE.paperBg} style={{ height: 1220 }}>
            <div style={{ padding: '26px 28px', backgroundColor: PALETTE.paperBg, height: '100%', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
                <span style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 36, letterSpacing: 2 }}>脆箋</span>
                <span style={{ backgroundColor: PALETTE.terracotta, color: '#FFF', borderRadius: 999, padding: '8px 18px', fontSize: 18, fontWeight: 700 }}>＋ 收連結</span>
              </div>

              <div style={{ display: 'flex', gap: 10, marginBottom: 22 }}>
                {['待整理 1', '全部 28', '精選 9', '歸檔 27'].map((t, i) => (
                  <div
                    key={t}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 999,
                      backgroundColor: i === (tagTapped ? 3 : 0) ? PALETTE.inkPrimary : '#FFF',
                      color: i === (tagTapped ? 3 : 0) ? '#FFF' : PALETTE.inkSecondary,
                      border: `1.5px solid ${PALETTE.paperBorder}`,
                      fontFamily: FONT_SANS,
                      fontWeight: 700,
                      fontSize: 16,
                    }}
                  >
                    {t}
                  </div>
                ))}
              </div>

              <div style={{ backgroundColor: '#FFF', border: `1.5px solid ${PALETTE.paperBorder}`, borderRadius: 24, padding: 24, marginBottom: 18, boxShadow: '0 10px 26px rgba(31,29,26,0.06)' }}>
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20 }}>台北巷弄咖啡誌</div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 15, color: PALETTE.inkMuted, marginBottom: 12 }}>@taipei.coffee.notes · 剛剛</div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 22, lineHeight: 1.55, color: PALETTE.inkPrimary, marginBottom: 14 }}>
                  大安區靜巷裡藏著八個座位的手沖吧台，下午三點陽光斜射，微苦焦糖布丁超平衡！
                </div>
                {tagTapped ? (
                  <div style={{ display: 'inline-block', backgroundColor: PALETTE.terracottaSoft, color: PALETTE.terracotta, borderRadius: 999, padding: '6px 14px', fontSize: 16, fontWeight: 700 }}>
                    ● #台北咖啡
                  </div>
                ) : null}
              </div>

              <div style={{ backgroundColor: '#FFF', border: `1.5px solid ${PALETTE.paperBorder}`, borderRadius: 24, padding: 22, opacity: 0.9 }}>
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 18, marginBottom: 6 }}>林森設計筆記</div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 14, color: PALETTE.inkMuted, marginBottom: 10 }}>@ui.craft.studio · 昨天</div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 19, lineHeight: 1.5, color: PALETTE.inkSecondary }}>
                  好工具從來不是炫技動畫，而是每次幫你省下 3 秒鐘的不打擾。
                </div>
              </div>

              {/* 5s QuickSaveBar */}
              <div
                style={{
                  position: 'absolute',
                  left: 20,
                  right: 20,
                  bottom: 100,
                  backgroundColor: '#FFFDF9',
                  border: `2px solid ${tagTapped ? PALETTE.sage : PALETTE.paperBorder}`,
                  borderRadius: 24,
                  overflow: 'hidden',
                  boxShadow: '0 20px 44px rgba(31,29,26,0.18)',
                  transform: `translateY(${interpolate(barIn, [0, 1], [140, 0]) + barExit * 180}px)`,
                  opacity: interpolate(barIn, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }) * (1 - barExit),
                }}
              >
                <div style={{ height: 6, backgroundColor: PALETTE.paperSurface }}>
                  <div style={{ width: `${countdownPct * 100}%`, height: '100%', backgroundColor: tagTapped ? PALETTE.sage : PALETTE.terracotta }} />
                </div>
                <div style={{ padding: '18px 22px' }}>
                  <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: PALETTE.inkPrimary }}>
                    {tagTapped ? '✓ 已加標籤並自動歸檔' : '已秒存至待整理'}
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: PALETTE.inkMuted, marginTop: 4, marginBottom: 14 }}>
                    {tagTapped ? '已完成分類，即將自動收起' : '@taipei.coffee.notes · 5 秒後自動收起'}
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {['#台北咖啡', '#手沖', '#好店名單'].map((tag, i) => {
                      const active = i === 0 && tagTapped;
                      return (
                        <div
                          key={tag}
                          style={{
                            padding: '8px 16px',
                            borderRadius: 999,
                            backgroundColor: active ? PALETTE.terracotta : PALETTE.paperSurface,
                            color: active ? '#FFF' : PALETTE.inkPrimary,
                            fontFamily: FONT_SANS,
                            fontWeight: 700,
                            fontSize: 17,
                          }}
                        >
                          {active ? `✓ ${tag}` : tag}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </PhoneFrame>
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* 3) Split Widescreen: Instant Search (312–492f) */
const WideSearch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chars = frame < 26 ? '' : frame < 42 ? '布' : '布丁';
  const hit = spring({ frame: frame - 50, fps, config: { damping: 14, stiffness: 190 } });
  const leftIn = spring({ frame, fps, config: { damping: 15, stiffness: 175 } });

  return (
    <IvoryStudioStage accentIntensity={0.9}>
      <AbsoluteFill
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 130px',
        }}
      >
        <div
          style={{
            width: 820,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 24,
            opacity: interpolate(leftIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateX(${interpolate(leftIn, [0, 1], [-40, 0])}px)`,
          }}
        >
          <V5HeaderPill text="02・本機全文檢索" />
          <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 82, lineHeight: 1.18, color: PALETTE.inkPrimary }}>
            忘記誰發的？
            <br />
            打字一秒找到
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 32, lineHeight: 1.55, color: PALETTE.inkSecondary }}>
            輸入任意關鍵字，貼文內文、個人筆記、
            <br />
            @作者與 #標籤一秒精準命中，點卡直回原文。
          </div>
        </div>

        <div style={{ transform: 'scale(0.76)', transformOrigin: 'center center' }}>
          <PhoneFrame screenBg={PALETTE.paperBg} style={{ height: 1220 }}>
            <div style={{ padding: '32px 26px', backgroundColor: PALETTE.paperBg, height: '100%' }}>
              <div
                style={{
                  backgroundColor: '#FFF',
                  border: `2.5px solid ${chars ? PALETTE.terracotta : PALETTE.paperBorder}`,
                  borderRadius: 999,
                  padding: '18px 26px',
                  fontFamily: FONT_SANS,
                  fontSize: 26,
                  color: chars ? PALETTE.inkPrimary : PALETTE.inkMuted,
                  marginBottom: 28,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>🔍 {chars || '搜尋內文、筆記、@作者…'}<span style={{ color: PALETTE.terracotta }}>{frame % 26 < 13 ? '|' : ''}</span></span>
                {chars ? <span style={{ fontSize: 18, color: PALETTE.terracotta, fontWeight: 700 }}>1 筆命中</span> : null}
              </div>

              <div
                style={{
                  backgroundColor: '#FFF',
                  border: `2px solid ${chars ? PALETTE.terracotta : PALETTE.paperBorder}`,
                  borderRadius: 26,
                  padding: 26,
                  position: 'relative',
                  boxShadow: '0 18px 40px rgba(31,29,26,0.08)',
                  transform: `scale(${interpolate(hit, [0, 1], [0.97, 1.02])})`,
                }}
              >
                <div style={{ position: 'absolute', top: 0, right: 24, width: 24, height: 34, backgroundColor: PALETTE.terracotta, borderBottomLeftRadius: 6, borderBottomRightRadius: 6 }} />
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: PALETTE.inkPrimary }}>台北巷弄咖啡誌</div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: PALETTE.inkMuted, marginBottom: 16 }}>@taipei.coffee.notes · 2 天前</div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 23, lineHeight: 1.6, color: PALETTE.inkPrimary, marginBottom: 18 }}>
                  大安區靜巷裡藏著八個座位的手沖吧台，下午三點陽光斜射，微苦焦糖
                  <span style={{ backgroundColor: chars === '布丁' ? '#FCE3D8' : 'transparent', color: chars === '布丁' ? PALETTE.terracotta : 'inherit', fontWeight: chars === '布丁' ? 700 : 400, borderRadius: 6, padding: '0 4px' }}>
                    布丁
                  </span>
                  收尾超平衡。
                </div>
                <div style={{ backgroundColor: '#F4ECE0', borderLeft: `5px solid ${PALETTE.terracotta}`, borderRadius: 10, padding: '14px 18px', fontFamily: FONT_SANS, fontSize: 20, color: '#5A5045' }}>
                  ✎ 筆記：週末約朋友去，記得先看公休！
                </div>
              </div>
            </div>
          </PhoneFrame>
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* 4) Split Widescreen: Revisit Capsule + Washi Quote Card (492–684f) */
const WideRevisit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const leftIn = spring({ frame, fps, config: { damping: 15, stiffness: 175 } });
  const cardIn = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 155 } });

  return (
    <IvoryStudioStage accentIntensity={1.2}>
      <AbsoluteFill
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 130px',
        }}
      >
        <div
          style={{
            width: 780,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 24,
            opacity: interpolate(leftIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateX(${interpolate(leftIn, [0, 1], [-40, 0])}px)`,
          }}
        >
          <V5HeaderPill text="03・翻舊藏膠囊 ＋ 書摘圖卡" />
          <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 80, lineHeight: 1.18, color: PALETTE.inkPrimary }}>
            重溫好文，
            <br />
            一鍵做和紙書摘
          </div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 32, lineHeight: 1.55, color: PALETTE.inkSecondary }}>
            隨機喚醒沉睡的精選收藏，
            <br />
            隨時生成高質感書摘圖卡分享回 Threads。
          </div>
        </div>

        <div style={{ transform: 'scale(0.95)', transformOrigin: 'center center' }}>
          <V5WashiQuoteCard progress={cardIn} />
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* 5) Widescreen 6-Companion Horizontal Shelf + Strolling Penguin (684–888f) */
const WideCompanions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const walkX = interpolate(frame, [0, 204], [-100, 2020]);
  const walkHop = Math.abs(Math.sin(frame / 7)) * -16;

  return (
    <IvoryStudioStage accentIntensity={0.95}>
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 92, paddingLeft: 80, paddingRight: 80 }}>
        <V5HeaderPill text="04・15 隻紙藝小夥伴・🎄 聖誕限定" />
        <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 74, color: PALETTE.inkPrimary, marginTop: 22 }}>
          整理文章，陪你折紙藝小夥伴
        </div>
        <div style={{ fontFamily: FONT_SANS, fontSize: 30, color: PALETTE.inkSecondary, marginTop: 10, marginBottom: 46 }}>
          收藏、歸檔與寫筆記都能集紙箋・解鎖聖誕限定 3 隻夥伴在搜尋列陪讀
        </div>

        {/* Full 6-card single-row widescreen gallery! */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: 24,
            width: '100%',
            maxWidth: 1740,
          }}
        >
          {V5_COMPANION_SHOWCASE.map((item, idx) => {
            const p = spring({ frame: frame - idx * 6, fps, config: { damping: 13, stiffness: 190 } });
            return (
              <div
                key={item.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: `3px solid ${item.ring}`,
                  borderRadius: 28,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  boxShadow: '0 18px 36px rgba(31,29,26,0.09)',
                  transform: `scale(${interpolate(p, [0, 1], [0.76, 1])}) translateY(${interpolate(p, [0, 1], [36, 0])}px)`,
                  opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
                }}
              >
                <div style={{ width: '100%', aspectRatio: '1/1', borderRadius: 20, overflow: 'hidden', position: 'relative', marginBottom: 14 }}>
                  <Img src={staticFile(`companions/${item.id}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {item.limited ? (
                    <div style={{ position: 'absolute', top: 8, left: 8, backgroundColor: '#2E593F', color: '#FFF', fontSize: 15, fontWeight: 700, padding: '4px 10px', borderRadius: 999 }}>
                      🎄 限定
                    </div>
                  ) : null}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: PALETTE.inkPrimary }}>
                  {item.name}
                </div>
                <div style={{ marginTop: 6, backgroundColor: item.badgeBg, color: item.badgeFg, padding: '4px 14px', borderRadius: 999, fontFamily: FONT_SANS, fontWeight: 700, fontSize: 16 }}>
                  {item.rarityLabel}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desk rail + Strolling Penguin */}
        <div style={{ position: 'absolute', left: 100, right: 100, bottom: 84, height: 2, backgroundColor: PALETTE.paperBorder }} />
        <Img
          src={staticFile('companions/sprites/christmas-penguin.png')}
          style={{
            position: 'absolute',
            bottom: 88,
            left: walkX,
            width: 108,
            height: 108,
            objectFit: 'contain',
            transform: `translateY(${walkHop}px) scaleX(-1)`,
          }}
        />
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* 6) Widescreen Google Play Launch Finale (1020–1200f) */
const WideFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const btn = spring({ frame: frame - 14, fps, config: { damping: 13, stiffness: 185 } });

  return (
    <IvoryStudioStage accentIntensity={1.25}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 56,
            transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
            opacity: interpolate(pop, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <div
            style={{
              width: 240,
              height: 240,
              borderRadius: 56,
              overflow: 'hidden',
              boxShadow: '0 32px 68px rgba(31,29,26,0.18), 0 0 0 2px rgba(229,220,205,0.9)',
              backgroundColor: '#FAF7F2',
            }}
          >
            <Img src={staticFile('icon.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div
              style={{
                backgroundColor: PALETTE.terracottaSoft,
                color: PALETTE.terracotta,
                borderRadius: 999,
                padding: '10px 24px',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 24,
                marginBottom: 18,
              }}
            >
              ✦ 免費下載・免登入・零廣告・純本機
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 96, color: PALETTE.inkPrimary, letterSpacing: 6, lineHeight: 1.05 }}>
              脆箋 <span style={{ fontSize: 38, color: PALETTE.inkMuted, letterSpacing: 1 }}>（ㄐㄧㄢ）</span>
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 34, color: PALETTE.inkSecondary, marginTop: 14, marginBottom: 38 }}>
              專為 Threads 讀者打造的極簡私人書籤
            </div>
            <div style={{ transform: `scale(${interpolate(btn, [0, 1], [0.92, 1])})`, opacity: interpolate(btn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }) }}>
              <GooglePlayBadge subtitle="Google Play 搜尋「脆箋」" />
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 56, fontFamily: FONT_SANS, fontSize: 20, color: PALETTE.inkMuted }}>
          獨立第三方個人書籤工具，與 Meta / Threads 官方無隸屬關係
        </div>
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

export const CuijianPlayStore16x9: React.FC = () => {
  ensureFontsLoaded();
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.paperBg }}>
      <Audio src={staticFile('v5a-cinema-audio.wav')} volume={0.85} />
      <Sequence from={0} durationInFrames={132}>
        <WidePainHook />
      </Sequence>
      <Sequence from={132} durationInFrames={180}>
        <WideQuickSave />
      </Sequence>
      <Sequence from={312} durationInFrames={180}>
        <WideSearch />
      </Sequence>
      <Sequence from={492} durationInFrames={192}>
        <WideRevisit />
      </Sequence>
      <Sequence from={684} durationInFrames={204}>
        <WideCompanions />
      </Sequence>
      <Sequence from={888} durationInFrames={132}>
        <V5TrustSlam beatFrames={44} />
      </Sequence>
      <Sequence from={1020} durationInFrames={180}>
        <WideFinale />
      </Sequence>
    </AbsoluteFill>
  );
};
