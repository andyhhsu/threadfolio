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
  V5_COMPANION_SHOWCASE,
  V5HeaderPill,
  V5LaunchFinale,
  V5TrustSlam,
  V5WashiQuoteCard,
} from './V5Shared';

/**
 * V5A: 20.0s @ 60fps = 1200 frames
 * Official Launch — Cinematic Fast Narrative Edition
 */
export const V5A_DURATION_FRAMES = 1200;

/* 1) Pain-point Hook (0–132f, 2.2s) */
const ScenePainHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const line1 = spring({ frame, fps, config: { damping: 14, stiffness: 220 } });
  const line2 = spring({ frame: frame - 32, fps, config: { damping: 13, stiffness: 210 } });
  const drift = interpolate(frame, [0, 132], [0, -70]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.darkBg,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 68px',
        overflow: 'hidden',
      }}
    >
      {/* Drifting phantom blurred saved-post cards */}
      {[
        { top: 220, left: -40, r: -7, op: 0.14 },
        { top: 380, right: -60, r: 6, op: 0.12 },
        { bottom: 260, left: -30, r: 5, op: 0.11 },
        { bottom: 160, right: -40, r: -6, op: 0.13 },
      ].map((c, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: c.top,
            bottom: c.bottom,
            left: c.left,
            right: c.right,
            width: 380,
            height: 150,
            borderRadius: 24,
            backgroundColor: '#2A2520',
            border: '1px solid #3C352E',
            opacity: c.op,
            transform: `translateY(${drift * (0.7 + i * 0.2)}px) rotate(${c.r}deg)`,
          }}
        />
      ))}

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, zIndex: 2 }}>
        <V5HeaderPill dark text="Threads 重度讀者都懂的痛" />
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 78,
            color: '#F4EFE6',
            textAlign: 'center',
            lineHeight: 1.24,
            opacity: interpolate(line1, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${interpolate(line1, [0, 1], [32, 0])}px)`,
          }}
        >
          滑 Threads 按了一堆珍藏
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 88,
            color: PALETTE.terracottaLight,
            textAlign: 'center',
            lineHeight: 1.2,
            opacity: interpolate(line2, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `scale(${interpolate(line2, [0, 1], [0.88, 1])})`,
          }}
        >
          三天後根本找不到？
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 2) Share -> 5s Tag Quick-Save Bar -> Auto Archive (132–312f, 3.0s) */
const SceneQuickSave: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneIn = spring({ frame, fps, config: { damping: 16, stiffness: 145 } });
  const barIn = spring({ frame: frame - 24, fps, config: { damping: 15, stiffness: 190 } });
  const tagTapped = frame >= 84;
  const barExit = frame >= 146 ? spring({ frame: frame - 146, fps, config: { damping: 18, stiffness: 200 } }) : 0;
  const countdownPct = tagTapped
    ? interpolate(frame, [84, 152], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : interpolate(frame, [24, 174], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <IvoryStudioStage accentIntensity={0.9}>
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 112 }}>
        <V5HeaderPill text="01・Threads 分享即收藏" />
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 70,
            color: PALETTE.inkPrimary,
            marginTop: 24,
            textAlign: 'center',
          }}
        >
          按分享，5 秒輕鬆分類
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 30,
            color: PALETTE.inkSecondary,
            marginTop: 14,
            marginBottom: 42,
          }}
        >
          選完標籤自動歸檔，提示條自己收起
        </div>

        <div
          style={{
            transform: `translateY(${interpolate(phoneIn, [0, 1], [120, 0])}px) scale(${interpolate(phoneIn, [0, 1], [0.92, 1])})`,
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

              <div
                style={{
                  backgroundColor: '#FFF',
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  borderRadius: 24,
                  padding: 24,
                  boxShadow: '0 10px 26px rgba(31,29,26,0.06)',
                  marginBottom: 18,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: PALETTE.paperSurface, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_SERIF, fontWeight: 700, color: PALETTE.terracotta }}>台</div>
                  <div>
                    <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20 }}>台北巷弄咖啡誌</div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 15, color: PALETTE.inkMuted }}>@taipei.coffee.notes · 剛剛</div>
                  </div>
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 22, lineHeight: 1.55, color: PALETTE.inkPrimary, marginBottom: 16 }}>
                  大安區靜巷裡藏著一間只有八個座位的手沖吧台，下午三點陽光斜射，微苦焦糖布丁超平衡！
                </div>
                {tagTapped ? (
                  <div style={{ display: 'inline-block', backgroundColor: PALETTE.terracottaSoft, color: PALETTE.terracotta, borderRadius: 999, padding: '6px 14px', fontSize: 16, fontWeight: 700 }}>
                    ● #台北咖啡
                  </div>
                ) : null}
              </div>

              <div
                style={{
                  backgroundColor: '#FFF',
                  border: `1.5px solid ${PALETTE.paperBorder}`,
                  borderRadius: 24,
                  padding: 22,
                  opacity: 0.9,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 18, marginBottom: 6 }}>林森設計筆記</div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 14, color: PALETTE.inkMuted, marginBottom: 12 }}>@ui.craft.studio · 昨天</div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 19, lineHeight: 1.55, color: PALETTE.inkSecondary }}>
                  好工具從來不是炫技動畫，而是每次幫你省下 3 秒鐘的不打擾。
                </div>
              </div>

              {/* Subtle bottom tab bar */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 78,
                  backgroundColor: PALETTE.paperBg,
                  borderTop: `1.5px solid ${PALETTE.paperBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-around',
                  fontFamily: FONT_SANS,
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                <span style={{ color: PALETTE.terracotta }}>● 收藏</span>
                <span style={{ color: PALETTE.inkMuted }}>索引</span>
                <span style={{ color: PALETTE.inkMuted }}>設定</span>
              </div>

              {/* Floating 5s QuickSaveBar */}
              <div
                style={{
                  position: 'absolute',
                  left: 20,
                  right: 20,
                  bottom: 112,
                  backgroundColor: '#FFFDF9',
                  border: `2px solid ${tagTapped ? PALETTE.sage : PALETTE.paperBorder}`,
                  borderRadius: 24,
                  overflow: 'hidden',
                  boxShadow: '0 20px 44px rgba(31,29,26,0.18)',
                  transform: `translateY(${interpolate(barIn, [0, 1], [150, 0]) + barExit * 180}px)`,
                  opacity: interpolate(barIn, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }) * (1 - barExit),
                }}
              >
                <div style={{ height: 6, backgroundColor: PALETTE.paperSurface }}>
                  <div
                    style={{
                      width: `${countdownPct * 100}%`,
                      height: '100%',
                      backgroundColor: tagTapped ? PALETTE.sage : PALETTE.terracotta,
                    }}
                  />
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
                            transform: active ? 'scale(1.06)' : 'scale(1)',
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

/* 3) Instant Full-Text Search (312–492f, 3.0s) */
const SceneSearch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chars = frame < 28 ? '' : frame < 44 ? '布' : '布丁';
  const hit = spring({ frame: frame - 52, fps, config: { damping: 14, stiffness: 190 } });

  return (
    <IvoryStudioStage accentIntensity={0.9}>
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 112 }}>
        <V5HeaderPill text="02・本機全文檢索" />
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 70,
            color: PALETTE.inkPrimary,
            marginTop: 24,
            textAlign: 'center',
          }}
        >
          忘記誰發的？打字秒找
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 30,
            color: PALETTE.inkSecondary,
            marginTop: 14,
            marginBottom: 42,
          }}
        >
          內文、個人筆記、@作者與 #標籤一秒命中
        </div>

        <PhoneFrame screenBg={PALETTE.paperBg} style={{ height: 1220 }}>
          <div style={{ padding: '28px 26px', backgroundColor: PALETTE.paperBg, height: '100%' }}>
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
                boxShadow: chars ? '0 10px 26px rgba(196,93,62,0.12)' : 'none',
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
                transform: `scale(${interpolate(hit, [0, 1], [0.97, 1.015])})`,
              }}
            >
              {/* Terracotta Star Bookmark Ribbon */}
              <div style={{ position: 'absolute', top: 0, right: 24, width: 24, height: 34, backgroundColor: PALETTE.terracotta, borderBottomLeftRadius: 6, borderBottomRightRadius: 6 }} />
              <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 21, color: PALETTE.inkPrimary }}>台北巷弄咖啡誌</div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: PALETTE.inkMuted, marginBottom: 16 }}>@taipei.coffee.notes · 2 天前</div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 23, lineHeight: 1.6, color: PALETTE.inkPrimary, marginBottom: 18 }}>
                大安區靜巷裡藏著一間八個座位的手沖吧台，下午三點陽光斜射，微苦焦糖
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
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* 4) Revisit Capsule + Washi Quote Card (492–684f, 3.2s) */
const SceneRevisitCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 155 } });

  return (
    <IvoryStudioStage accentIntensity={1.25}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: '0 64px' }}>
        <V5HeaderPill text="03・翻舊藏膠囊 ＋ 書摘圖卡" />
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 70,
            color: PALETTE.inkPrimary,
            marginTop: 26,
            textAlign: 'center',
          }}
        >
          重溫好文，生成質感書摘
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 30,
            color: PALETTE.inkSecondary,
            marginTop: 14,
            marginBottom: 46,
            textAlign: 'center',
          }}
        >
          一鍵輸出 1080×1350 和紙圖卡，輕鬆分享回 Threads
        </div>

        <V5WashiQuoteCard progress={cardIn} />
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

/* 5) 15 Paper Companions + Christmas Limited Edition (684–888f, 3.4s) */
const SceneCompanions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const walkX = interpolate(frame, [0, 204], [-100, 1180]);
  const walkHop = Math.abs(Math.sin(frame / 7)) * -18;

  return (
    <IvoryStudioStage accentIntensity={0.9}>
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 120, paddingLeft: 56, paddingRight: 56 }}>
        <V5HeaderPill text="04・15 隻紙藝小夥伴・🎄 聖誕限定" />
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 68,
            color: PALETTE.inkPrimary,
            marginTop: 26,
            textAlign: 'center',
          }}
        >
          整理文章，陪你折小夥伴
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 30,
            color: PALETTE.inkSecondary,
            marginTop: 14,
            marginBottom: 56,
            textAlign: 'center',
          }}
        >
          收藏歸檔集紙箋・解鎖聖誕企鵝、雪人與星光小鹿
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 26,
            width: '100%',
            maxWidth: 940,
          }}
        >
          {V5_COMPANION_SHOWCASE.map((item, idx) => {
            const p = spring({ frame: frame - idx * 7, fps, config: { damping: 13, stiffness: 190 } });
            return (
              <div
                key={item.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: `3px solid ${item.ring}`,
                  borderRadius: 32,
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  boxShadow: '0 18px 40px rgba(31,29,26,0.09)',
                  transform: `scale(${interpolate(p, [0, 1], [0.76, 1])}) translateY(${interpolate(p, [0, 1], [36, 0])}px)`,
                  opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
                  position: 'relative',
                }}
              >
                <div style={{ width: '100%', aspectRatio: '1/1', borderRadius: 22, overflow: 'hidden', position: 'relative', marginBottom: 14 }}>
                  <Img src={staticFile(`companions/${item.id}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {item.limited ? (
                    <div style={{ position: 'absolute', top: 10, left: 10, backgroundColor: '#2E593F', color: '#FFF', fontSize: 16, fontWeight: 700, padding: '4px 10px', borderRadius: 999 }}>
                      🎄 聖誕限定
                    </div>
                  ) : null}
                </div>
                <div style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 24, color: PALETTE.inkPrimary }}>
                  {item.name}
                </div>
                <div style={{ marginTop: 6, backgroundColor: item.badgeBg, color: item.badgeFg, padding: '4px 14px', borderRadius: 999, fontFamily: FONT_SANS, fontWeight: 700, fontSize: 18 }}>
                  {item.rarityLabel}
                </div>
              </div>
            );
          })}
        </div>

        {/* Subtle desk rail & caption above strolling penguin */}
        <div
          style={{
            position: 'absolute',
            left: 84,
            right: 84,
            bottom: 92,
            height: 2,
            backgroundColor: PALETTE.paperBorder,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 228,
            backgroundColor: '#FFFFFF',
            border: `1.5px solid ${PALETTE.paperBorder}`,
            borderRadius: 999,
            padding: '10px 26px',
            fontFamily: FONT_SANS,
            fontSize: 22,
            color: PALETTE.inkSecondary,
            boxShadow: '0 10px 24px rgba(31,29,26,0.06)',
          }}
        >
          ✦ 會沿著搜尋列散步、打盹、聽你存文歡呼
        </div>

        {/* Strolling Penguin Sprite across the bottom */}
        <Img
          src={staticFile('companions/sprites/christmas-penguin.png')}
          style={{
            position: 'absolute',
            bottom: 96,
            left: walkX,
            width: 112,
            height: 112,
            objectFit: 'contain',
            transform: `translateY(${walkHop}px) scaleX(-1)`,
          }}
        />
      </AbsoluteFill>
    </IvoryStudioStage>
  );
};

export const CuijianV5ALaunchCinema: React.FC = () => {
  ensureFontsLoaded();
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.paperBg }}>
      <Audio src={staticFile('v5a-cinema-audio.wav')} volume={0.85} />
      <Sequence from={0} durationInFrames={132}>
        <ScenePainHook />
      </Sequence>
      <Sequence from={132} durationInFrames={180}>
        <SceneQuickSave />
      </Sequence>
      <Sequence from={312} durationInFrames={180}>
        <SceneSearch />
      </Sequence>
      <Sequence from={492} durationInFrames={192}>
        <SceneRevisitCard />
      </Sequence>
      <Sequence from={684} durationInFrames={204}>
        <SceneCompanions />
      </Sequence>
      <Sequence from={888} durationInFrames={132}>
        <V5TrustSlam beatFrames={44} />
      </Sequence>
      <Sequence from={1020} durationInFrames={180}>
        <V5LaunchFinale ctaText="Google Play 搜尋「脆箋」" />
      </Sequence>
    </AbsoluteFill>
  );
};
