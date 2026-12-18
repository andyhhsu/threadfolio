import { Image } from 'expo-image';
import {
  Check,
  Gift,
  Lock,
  Share2,
  Sparkles,
  Star,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RiveWebPlayer } from '@/src/components/RiveWebPlayer';
import { COMPANION_IMAGES } from '@/src/services/companionAssets';
import {
  COMPANION_BY_ID,
  COMPANION_CATALOG,
  COMPANION_DRAW_COST,
  type CompanionDrawOutcome,
  getIntimacyInfo,
  getUnlockedQuotes,
  RARITY_META,
  REWARD_POINTS,
} from '@/src/services/companions';
import {
  ENVELOPE_DRAW_RIV,
  hasRiveCompanion,
  RIVE_COMPANION_SRC,
} from '@/src/services/riveAssets';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { CompanionRarity, CompanionState } from '@/src/types/models';
import {
  triggerLightHaptic,
  triggerMediumHaptic,
  triggerSuccessHaptic,
} from '@/src/utils/haptics';

interface CompanionStudioModalProps {
  visible: boolean;
  companionState: CompanionState;
  onClose: () => void;
  onDraw: () => Promise<CompanionDrawOutcome | null>;
  onSelectActive: (companionId: string) => Promise<void>;
  onShareCompanion?: (companionId: string, ownedCount: number) => void;
}

type RarityFilter = 'all' | 'limited' | CompanionRarity;

export const CompanionStudioModal: React.FC<CompanionStudioModalProps> = ({
  visible,
  companionState,
  onClose,
  onDraw,
  onSelectActive,
  onShareCompanion,
}) => {
  const { colors, fonts, radii, cardShadow, isDark } = useEditorialTheme();
  const insets = useSafeAreaInsets();

  const [filter, setFilter] = useState<RarityFilter>('all');
  const [detailId, setDetailId] = useState<string | null>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [revealOutcome, setRevealOutcome] = useState<CompanionDrawOutcome | null>(null);
  const [detailTapSeq, setDetailTapSeq] = useState(0);
  const [riveDemoMode, setRiveDemoMode] = useState<
    null | 'envelope' | 'christmas-penguin' | 'coffee-shiba'
  >(null);
  const [demoEnvOpenSeq, setDemoEnvOpenSeq] = useState(0);
  const [demoEnvResetSeq, setDemoEnvResetSeq] = useState(0);
  const [demoWalking, setDemoWalking] = useState(false);
  const [demoNapping, setDemoNapping] = useState(false);
  const [demoTapSeq, setDemoTapSeq] = useState(0);
  const [demoCheerSeq, setDemoCheerSeq] = useState(0);

  const ownedCount = Object.keys(companionState.owned).length;
  const totalCount = COMPANION_CATALOG.length;
  const canDraw = companionState.points >= COMPANION_DRAW_COST;
  const progressPct = Math.min(100, (companionState.points / COMPANION_DRAW_COST) * 100);

  const detailDef = detailId ? COMPANION_BY_ID[detailId] : null;
  const detailOwned = detailId ? companionState.owned[detailId] : null;
  const detailQuotes = useMemo(() => {
    if (!detailDef || !detailOwned) return [];
    return getUnlockedQuotes(detailDef.id, detailOwned.count);
  }, [detailDef, detailOwned]);

  const filteredCatalog = useMemo(() => {
    if (filter === 'all') return COMPANION_CATALOG;
    if (filter === 'limited') return COMPANION_CATALOG.filter((c) => Boolean(c.limitedTag));
    return COMPANION_CATALOG.filter((c) => c.rarity === filter);
  }, [filter]);

  const filterCounts = useMemo(() => {
    return {
      limited: COMPANION_CATALOG.filter((c) => Boolean(c.limitedTag)).length,
      common: COMPANION_CATALOG.filter((c) => c.rarity === 'common').length,
      rare: COMPANION_CATALOG.filter((c) => c.rarity === 'rare').length,
      legendary: COMPANION_CATALOG.filter((c) => c.rarity === 'legendary').length,
    };
  }, []);

  const handleDrawPress = async () => {
    if (!canDraw || isDrawing) return;
    setIsDrawing(true);
    triggerMediumHaptic();
    // On Web, play the full Rive washi origami envelope opening ceremony before revealing!
    const ceremonyDelayMs = Platform.OS === 'web' ? 1400 : 260;
    await new Promise((resolve) => setTimeout(resolve, ceremonyDelayMs));
    const outcome = await onDraw();
    setIsDrawing(false);
    if (outcome) {
      triggerSuccessHaptic();
      setRevealOutcome(outcome);
    }
  };

  const handleClose = () => {
    setRevealOutcome(null);
    setDetailId(null);
    setRiveDemoMode(null);
    onClose();
  };

  const openRiveDemo = (mode: 'envelope' | 'christmas-penguin' | 'coffee-shiba') => {
    triggerLightHaptic();
    setDemoWalking(false);
    setDemoNapping(false);
    setDemoTapSeq(0);
    setDemoCheerSeq(0);
    setDemoEnvOpenSeq(0);
    setDemoEnvResetSeq(0);
    setRiveDemoMode(mode);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View
        style={[
          styles.root,
          {
            backgroundColor: colors.bgCanvas,
            paddingTop: Math.max(insets.top, 16),
          },
        ]}
      >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
          <View>
            <Text
              style={[
                styles.headerTitle,
                { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
              ]}
            >
              紙藝小夥伴
            </Text>
            <Text
              style={[
                styles.headerSub,
                { color: colors.textMuted, fontFamily: fonts.sansRegular },
              ]}
            >
              收藏與整理文章可集紙箋・已收集 {ownedCount} / {totalCount}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              triggerLightHaptic();
              handleClose();
            }}
            style={[
              styles.closeBtn,
              { backgroundColor: colors.bgSurface },
            ]}
          >
            <X size={18} color={colors.textSecondary} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 20) + 28 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* 1. Compact Paper Folding Station */}
          <View
            style={[
              styles.drawCard,
              cardShadow,
              {
                backgroundColor: colors.bgCard,
                borderColor: canDraw ? colors.accent : colors.borderSubtle,
                borderRadius: radii.xl,
              },
            ]}
          >
            <View style={styles.drawTopRow}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.pointsLabel,
                    { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                  ]}
                >
                  目前紙箋
                </Text>
                <View style={styles.pointsNumberRow}>
                  <Text
                    style={[
                      styles.pointsBig,
                      { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                    ]}
                  >
                    {companionState.points}
                  </Text>
                  <Text
                    style={[
                      styles.pointsDenominator,
                      { color: colors.textMuted, fontFamily: fonts.sansRegular },
                    ]}
                  >
                    / {COMPANION_DRAW_COST} 張可折一隻
                  </Text>
                </View>
              </View>
            </View>

            {/* Progress Track */}
            <View
              style={[
                styles.progressTrack,
                { backgroundColor: colors.bgSurface },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progressPct}%`,
                    backgroundColor: colors.accent,
                  },
                ]}
              />
            </View>

            {/* Draw CTA */}
            <Pressable
              disabled={!canDraw || isDrawing}
              onPress={() => void handleDrawPress()}
              style={({ pressed }) => [
                styles.drawBtn,
                {
                  backgroundColor: canDraw ? colors.accent : colors.bgSurface,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              {canDraw ? (
                <Gift size={17} color={colors.textOnAccent} />
              ) : (
                <Sparkles size={16} color={colors.textMuted} />
              )}
              <Text
                style={[
                  styles.drawBtnText,
                  {
                    color: canDraw ? colors.textOnAccent : colors.textMuted,
                    fontFamily: fonts.sansBold,
                    fontWeight: '700',
                  },
                ]}
              >
                {isDrawing
                  ? '正在細心摺紙中…'
                  : canDraw
                    ? companionState.drawsCount === 0
                      ? '拆開見面禮・折第一隻小夥伴'
                      : `折一隻新夥伴（${COMPANION_DRAW_COST} 張紙箋）`
                    : `再集 ${COMPANION_DRAW_COST - companionState.points} 張紙箋就能折新夥伴`}
              </Text>
            </Pressable>

            {/* Earning Legend */}
            <View style={styles.earnLegend}>
              {[
                { label: '收藏文章', pts: REWARD_POINTS.save_post },
                { label: '標籤歸檔', pts: REWARD_POINTS.tag_archive },
                { label: '寫下筆記', pts: REWARD_POINTS.write_note },
                { label: '回顧3天前舊藏', pts: REWARD_POINTS.revisit_old },
                { label: '每日清空待整理', pts: REWARD_POINTS.clear_inbox },
              ].map((item) => (
                <View
                  key={item.label}
                  style={[
                    styles.earnChip,
                    { backgroundColor: colors.bgSurface },
                  ]}
                >
                  <Text
                    style={[
                      styles.earnChipText,
                      { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                    ]}
                  >
                    {item.label}{' '}
                    <Text style={{ color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' }}>
                      +{item.pts}
                    </Text>
                  </Text>
                </View>
              ))}
            </View>

            {/* Web-Only Live Rive Interactive Stage Preview Bar */}
            {Platform.OS === 'web' ? (
              <View
                style={[
                  styles.riveShowcaseBar,
                  { borderTopColor: colors.borderSubtle },
                ]}
              >
                <Text
                  style={[
                    styles.riveShowcaseLabel,
                    { color: colors.textMuted, fontFamily: fonts.sansMedium },
                  ]}
                >
                  ✦ Rive 骨骼互動動畫體驗
                </Text>
                <View style={styles.riveShowcaseChips}>
                  {(
                    [
                      { id: 'envelope', label: '✉️ 拆和紙信封' },
                      { id: 'christmas-penguin', label: '🎄 聖誕企鵝骨骼' },
                      { id: 'coffee-shiba', label: '☕ 咖啡柴犬骨骼' },
                    ] as const
                  ).map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => openRiveDemo(item.id)}
                      style={({ pressed }) => [
                        styles.riveShowcasePill,
                        {
                          backgroundColor: colors.accentSoft,
                          borderColor: colors.accent,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.riveShowcasePillText,
                          { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
          </View>

          {/* 2. 12-Companion Gallery Shelf (immediately visible, tap any owned animal for instant popover!) */}
          <View style={styles.galleryHeader}>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
              ]}
            >
              小夥伴圖鑑
            </Text>
            <Text
              style={[
                styles.rateHint,
                { color: colors.textMuted, fontFamily: fonts.sansRegular },
              ]}
            >
              輕點夥伴即可看小語或切換散步
            </Text>
          </View>

          {/* Rarity & Limited Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
            contentContainerStyle={styles.filterRow}
          >
            {(
              [
                { id: 'all', label: `全部 ${totalCount}` },
                { id: 'limited', label: `🎄 聖誕限定 ${filterCounts.limited}` },
                { id: 'common', label: `原紙 ${filterCounts.common}` },
                { id: 'rare', label: `彩箋 ${filterCounts.rare}` },
                { id: 'legendary', label: `金箔 ${filterCounts.legendary}` },
              ] as Array<{ id: RarityFilter; label: string }>
            ).map((tab) => {
              const active = filter === tab.id;
              const isLimitedTab = tab.id === 'limited';
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => {
                    triggerLightHaptic();
                    setFilter(tab.id);
                  }}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active
                        ? isLimitedTab
                          ? '#2E593F'
                          : colors.textPrimary
                        : isLimitedTab
                          ? isDark
                            ? '#1E3327'
                            : '#EAF3EC'
                          : colors.bgCard,
                      borderColor: active
                        ? isLimitedTab
                          ? '#2E593F'
                          : colors.textPrimary
                        : isLimitedTab
                          ? isDark
                            ? '#3B664C'
                            : '#B7D4C0'
                          : colors.borderSubtle,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      {
                        color: active
                          ? '#FFFDF9'
                          : isLimitedTab
                            ? isDark
                              ? '#9ED1AF'
                              : '#244A34'
                            : colors.textSecondary,
                        fontFamily: active ? fonts.sansBold : fonts.sansMedium,
                        fontWeight: active ? '700' : '500',
                      },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* 3-Column Companion Grid */}
          <View style={styles.grid}>
            {filteredCatalog.map((item) => {
              const owned = companionState.owned[item.id];
              const isActive = companionState.activeCompanionId === item.id;
              const rMeta = RARITY_META[item.rarity];
              const intimacy = owned ? getIntimacyInfo(owned.count) : null;

              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    if (!owned) return;
                    triggerLightHaptic();
                    setDetailId(item.id);
                    setQuoteIdx(0);
                  }}
                  style={({ pressed }) => [
                    styles.gridItem,
                    {
                      backgroundColor: colors.bgCard,
                      borderColor: isActive ? colors.accent : colors.borderSubtle,
                      borderWidth: isActive ? 2 : 1,
                      borderRadius: radii.lg,
                      opacity: !owned ? 0.68 : pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.gridArtWrap,
                      { backgroundColor: colors.bgSurface },
                    ]}
                  >
                    {owned ? (
                      <Image
                        source={COMPANION_IMAGES[item.id]}
                        style={styles.fullImg}
                        contentFit="cover"
                      />
                    ) : (
                      <View style={styles.lockedInner}>
                        <Lock size={18} color={colors.textMuted} strokeWidth={1.8} />
                      </View>
                    )}

                    {/* Rarity dot in top-left */}
                    <View
                      style={[
                        styles.rarityDot,
                        { backgroundColor: rMeta.ringColor },
                      ]}
                    />

                    {item.limitedTag ? (
                      <View style={styles.limitedCornerBadge}>
                        <Text
                          style={[
                            styles.limitedCornerText,
                            { fontFamily: fonts.sansBold, fontWeight: '700' },
                          ]}
                        >
                          🎄限定
                        </Text>
                      </View>
                    ) : null}

                    {isActive ? (
                      <View
                        style={[
                          styles.activeTag,
                          { backgroundColor: colors.accent },
                        ]}
                      >
                        <Text
                          style={[
                            styles.activeTagText,
                            { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                          ]}
                        >
                          散步中
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <Text
                    numberOfLines={1}
                    style={[
                      styles.gridName,
                      {
                        color: owned ? colors.textPrimary : colors.textMuted,
                        fontFamily: owned ? fonts.sansBold : fonts.sansRegular,
                        fontWeight: owned ? '700' : '400',
                      },
                    ]}
                  >
                    {owned ? item.name : '尚未遇見'}
                  </Text>

                  <Text
                    style={[
                      styles.gridSub,
                      {
                        color: isDark ? rMeta.badgeTextDark : rMeta.badgeTextLight,
                        fontFamily: fonts.sansMedium,
                      },
                    ]}
                  >
                    {owned && intimacy
                      ? `${rMeta.label} · ${'★'.repeat(intimacy.stars)}`
                      : rMeta.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {/* Instant In-Place Companion Detail Popover (zero scrolling needed to switch active buddy!) */}
        {detailDef && detailOwned ? (
          <Animated.View
            entering={FadeIn.duration(150)}
            style={styles.overlayBackdrop}
          >
            <Pressable
              style={styles.backdropDismiss}
              onPress={() => setDetailId(null)}
            />
            <Animated.View
              entering={ZoomIn.springify().damping(16).stiffness(200)}
              style={[
                styles.detailCard,
                cardShadow,
                {
                  backgroundColor: colors.bgCard,
                  borderColor: RARITY_META[detailDef.rarity].ringColor,
                  borderRadius: radii.xl,
                },
              ]}
            >
              <Pressable
                onPress={() => setDetailId(null)}
                style={[styles.detailCloseBtn, { backgroundColor: colors.bgSurface }]}
              >
                <X size={16} color={colors.textSecondary} />
              </Pressable>

              <Pressable
                disabled={!hasRiveCompanion(detailDef.id)}
                onPress={() => {
                  triggerLightHaptic();
                  setDetailTapSeq((n) => n + 1);
                }}
                style={[
                  styles.detailPortrait,
                  {
                    borderColor: RARITY_META[detailDef.rarity].ringColor,
                    backgroundColor: colors.bgSurface,
                  },
                ]}
              >
                {hasRiveCompanion(detailDef.id) ? (
                  <RiveWebPlayer
                    src={RIVE_COMPANION_SRC[detailDef.id]}
                    stateMachines="CompanionSM"
                    width={136}
                    height={136}
                    triggers={{ tap: detailTapSeq }}
                  />
                ) : (
                  <Image
                    source={COMPANION_IMAGES[detailDef.id]}
                    style={styles.fullImg}
                    contentFit="cover"
                  />
                )}
              </Pressable>
              {hasRiveCompanion(detailDef.id) ? (
                <Text
                  style={[
                    styles.riveTapHint,
                    { color: colors.accent, fontFamily: fonts.sansMedium },
                  ]}
                >
                  ✦ Rive 互動骨骼・點上方小夥伴戳戳它
                </Text>
              ) : null}

              <View style={styles.detailTitleRow}>
                <Text
                  style={[
                    styles.detailName,
                    { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                  ]}
                >
                  {detailDef.name}・{detailDef.nickname}
                </Text>
              </View>

              <View style={styles.detailBadgesRow}>
                <View
                  style={[
                    styles.rarityPill,
                    {
                      backgroundColor: isDark
                        ? RARITY_META[detailDef.rarity].badgeBgDark
                        : RARITY_META[detailDef.rarity].badgeBgLight,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.rarityPillText,
                      {
                        color: isDark
                          ? RARITY_META[detailDef.rarity].badgeTextDark
                          : RARITY_META[detailDef.rarity].badgeTextLight,
                        fontFamily: fonts.sansBold,
                        fontWeight: '700',
                      },
                    ]}
                  >
                    {RARITY_META[detailDef.rarity].label}
                  </Text>
                </View>
                {detailDef.limitedTag ? (
                  <View
                    style={[
                      styles.limitedPill,
                      { backgroundColor: isDark ? '#1E3A2A' : '#2E593F' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.limitedPillText,
                        { fontFamily: fonts.sansBold, fontWeight: '700' },
                      ]}
                    >
                      {detailDef.limitedTag}
                    </Text>
                  </View>
                ) : null}
              </View>

              <Text
                style={[
                  styles.detailSubtitle,
                  { color: colors.accent, fontFamily: fonts.sansMedium },
                ]}
              >
                {detailDef.title}
              </Text>

              {(() => {
                const intimacy = getIntimacyInfo(detailOwned.count);
                return (
                  <View style={styles.intimacyRow}>
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4].map((n) => (
                        <Star
                          key={n}
                          size={13}
                          color={n <= intimacy.stars ? colors.accent : colors.borderStrong}
                          fill={n <= intimacy.stars ? colors.accent : 'transparent'}
                        />
                      ))}
                    </View>
                    <Text
                      style={[
                        styles.intimacyLabel,
                        { color: colors.textMuted, fontFamily: fonts.sansRegular },
                      ]}
                    >
                      {intimacy.label}・已遇見 {detailOwned.count} 次
                    </Text>
                  </View>
                );
              })()}

              <Text
                style={[
                  styles.bioText,
                  { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                ]}
              >
                {detailDef.bio}
              </Text>

              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  if (detailQuotes.length > 1) {
                    setQuoteIdx((prev) => (prev + 1) % detailQuotes.length);
                  }
                }}
                style={[
                  styles.quoteBox,
                  {
                    backgroundColor: colors.bgSurface,
                    borderLeftColor: colors.accent,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.quoteText,
                    { color: colors.textPrimary, fontFamily: fonts.serifRegular },
                  ]}
                >
                  「{detailQuotes[quoteIdx % Math.max(1, detailQuotes.length)]}」
                </Text>
                <Text
                  style={[
                    styles.quoteFooter,
                    { color: colors.textMuted, fontFamily: fonts.sansRegular },
                  ]}
                >
                  已解鎖小語 {detailQuotes.length} / 4
                  {detailQuotes.length > 1 ? '・點此換下一句' : ''}
                </Text>
              </Pressable>

              {/* Direct 1-Tap Switch Action + Share Companion Card right inside the popover! */}
              <View style={styles.detailActionRow}>
                <Pressable
                  disabled={companionState.activeCompanionId === detailDef.id}
                  onPress={async () => {
                    triggerSuccessHaptic();
                    await onSelectActive(detailDef.id);
                    setDetailId(null);
                  }}
                  style={({ pressed }) => [
                    styles.detailActionBtn,
                    {
                      flex: 1,
                      backgroundColor:
                        companionState.activeCompanionId === detailDef.id
                          ? colors.bgSurface
                          : colors.accent,
                      borderRadius: radii.pill,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  {companionState.activeCompanionId === detailDef.id ? (
                    <Check size={16} color={colors.textSecondary} />
                  ) : (
                    <Sparkles size={15} color={colors.textOnAccent} />
                  )}
                  <Text
                    style={[
                      styles.detailActionText,
                      {
                        color:
                          companionState.activeCompanionId === detailDef.id
                            ? colors.textSecondary
                            : colors.textOnAccent,
                        fontFamily: fonts.sansBold,
                        fontWeight: '700',
                      },
                    ]}
                  >
                    {companionState.activeCompanionId === detailDef.id
                      ? '主頁散步中'
                      : '放上主頁散步'}
                  </Text>
                </Pressable>

                {onShareCompanion ? (
                  <Pressable
                    onPress={() => {
                      triggerLightHaptic();
                      const id = detailDef.id;
                      const cnt = detailOwned.count;
                      setDetailId(null);
                      handleClose();
                      onShareCompanion(id, cnt);
                    }}
                    style={({ pressed }) => [
                      styles.detailShareBtn,
                      {
                        backgroundColor: colors.accentSoft,
                        borderRadius: radii.pill,
                        opacity: pressed ? 0.82 : 1,
                      },
                    ]}
                  >
                    <Share2 size={15} color={colors.accent} />
                    <Text
                      style={[
                        styles.detailShareText,
                        { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
                      ]}
                    >
                      曬圖卡
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </Animated.View>
          </Animated.View>
        ) : null}

        {/* Web-Only Rive Washi Origami Envelope Draw Ceremony Overlay */}
        {isDrawing && Platform.OS === 'web' ? (
          <Animated.View
            entering={FadeIn.duration(160)}
            style={styles.overlayBackdrop}
          >
            <Animated.View
              entering={ZoomIn.springify().damping(16).stiffness(200)}
              style={[
                styles.ceremonyCard,
                cardShadow,
                {
                  backgroundColor: colors.bgCard,
                  borderColor: colors.borderSubtle,
                  borderRadius: radii.xl,
                },
              ]}
            >
              <RiveWebPlayer
                src={ENVELOPE_DRAW_RIV}
                stateMachines="State Machine 1"
                width={260}
                height={260}
                autoFireTrigger="open"
                autoFireDelayMs={160}
              />
              <Text
                style={[
                  styles.ceremonyCaption,
                  { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                ]}
              >
                拆開和紙摺紙信封中…
              </Text>
            </Animated.View>
          </Animated.View>
        ) : null}

        {/* Web-Only Interactive Rive Showcase Modal (Envelope + Bone-Rigged Companions) */}
        {riveDemoMode && Platform.OS === 'web' ? (
          <Animated.View
            entering={FadeIn.duration(160)}
            style={styles.overlayBackdrop}
          >
            <Pressable
              style={styles.backdropDismiss}
              onPress={() => setRiveDemoMode(null)}
            />
            <Animated.View
              entering={ZoomIn.springify().damping(16).stiffness(200)}
              style={[
                styles.demoCard,
                cardShadow,
                {
                  backgroundColor: colors.bgCard,
                  borderColor: colors.accent,
                  borderRadius: radii.xl,
                },
              ]}
            >
              <Pressable
                onPress={() => setRiveDemoMode(null)}
                style={[styles.detailCloseBtn, { backgroundColor: colors.bgSurface }]}
              >
                <X size={16} color={colors.textSecondary} />
              </Pressable>

              <Text
                style={[
                  styles.demoTitle,
                  { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                ]}
              >
                {riveDemoMode === 'envelope'
                  ? '和紙摺紙信封・Rive 抽卡動畫'
                  : riveDemoMode === 'christmas-penguin'
                    ? '🎄 聖誕小企鵝・3 節骨骼網格互動'
                    : '☕ 咖啡柴犬・3 節骨骼網格互動'}
              </Text>
              <Text
                style={[
                  styles.demoSub,
                  { color: colors.textMuted, fontFamily: fonts.sansRegular },
                ]}
              >
                {riveDemoMode === 'envelope'
                  ? '直接點信封或下方按鈕，體驗封蠟爆開＋金箋升起＋紙花粒子'
                  : '直接點小夥伴身體，或切換下方狀態機看骨骼軟性形變'}
              </Text>

              <View
                style={[
                  styles.demoStage,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                {riveDemoMode === 'envelope' ? (
                  <RiveWebPlayer
                    key="demo-env"
                    src={ENVELOPE_DRAW_RIV}
                    stateMachines="State Machine 1"
                    width={260}
                    height={260}
                    interactive
                    triggers={{ open: demoEnvOpenSeq, reset: demoEnvResetSeq }}
                  />
                ) : (
                  <RiveWebPlayer
                    key={riveDemoMode}
                    src={RIVE_COMPANION_SRC[riveDemoMode]}
                    stateMachines="CompanionSM"
                    width={240}
                    height={240}
                    interactive
                    booleans={{ isWalking: demoWalking, isNapping: demoNapping }}
                    triggers={{ tap: demoTapSeq, cheer: demoCheerSeq }}
                  />
                )}
              </View>

              {riveDemoMode === 'envelope' ? (
                <View style={styles.demoBtnRow}>
                  <Pressable
                    onPress={() => setDemoEnvOpenSeq((n) => n + 1)}
                    style={[
                      styles.demoActionBtn,
                      { backgroundColor: colors.accent, borderRadius: radii.pill },
                    ]}
                  >
                    <Text
                      style={[
                        styles.demoActionText,
                        { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                      ]}
                    >
                      ✨ 拆開信封
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setDemoEnvResetSeq((n) => n + 1)}
                    style={[
                      styles.demoActionBtn,
                      { backgroundColor: colors.bgSurface, borderRadius: radii.pill },
                    ]}
                  >
                    <Text
                      style={[
                        styles.demoActionText,
                        { color: colors.textPrimary, fontFamily: fonts.sansMedium },
                      ]}
                    >
                      ↺ 重置封蠟
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.demoBtnRow}>
                  <Pressable
                    onPress={() => {
                      setDemoNapping(false);
                      setDemoWalking((w) => !w);
                    }}
                    style={[
                      styles.demoActionBtn,
                      {
                        backgroundColor: demoWalking ? colors.accent : colors.bgSurface,
                        borderRadius: radii.pill,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.demoActionText,
                        {
                          color: demoWalking ? colors.textOnAccent : colors.textPrimary,
                          fontFamily: fonts.sansBold,
                          fontWeight: '700',
                        },
                      ]}
                    >
                      {demoWalking ? '散步中' : '散步'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setDemoWalking(false);
                      setDemoNapping((n) => !n);
                    }}
                    style={[
                      styles.demoActionBtn,
                      {
                        backgroundColor: demoNapping ? colors.accent : colors.bgSurface,
                        borderRadius: radii.pill,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.demoActionText,
                        {
                          color: demoNapping ? colors.textOnAccent : colors.textPrimary,
                          fontFamily: fonts.sansBold,
                          fontWeight: '700',
                        },
                      ]}
                    >
                      {demoNapping ? '打盹中' : '打盹'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setDemoTapSeq((n) => n + 1)}
                    style={[
                      styles.demoActionBtn,
                      { backgroundColor: colors.accentSoft, borderRadius: radii.pill },
                    ]}
                  >
                    <Text
                      style={[
                        styles.demoActionText,
                        { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
                      ]}
                    >
                      戳戳跳
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setDemoCheerSeq((n) => n + 1)}
                    style={[
                      styles.demoActionBtn,
                      { backgroundColor: colors.accentSoft, borderRadius: radii.pill },
                    ]}
                  >
                    <Text
                      style={[
                        styles.demoActionText,
                        { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
                      ]}
                    >
                      歡呼 ✦
                    </Text>
                  </Pressable>
                </View>
              )}
            </Animated.View>
          </Animated.View>
        ) : null}

        {/* Gacha Reveal Overlay */}
        {revealOutcome ? (
          <Animated.View
            entering={FadeIn.duration(180)}
            style={styles.overlayBackdrop}
          >
            <Animated.View
              entering={ZoomIn.springify().damping(14).stiffness(160)}
              style={[
                styles.revealCard,
                cardShadow,
                {
                  backgroundColor: colors.bgCard,
                  borderColor: RARITY_META[revealOutcome.companion.rarity].ringColor,
                  borderRadius: radii.xl,
                },
              ]}
            >
              {revealOutcome.companion.limitedTag ? (
                <View
                  style={[
                    styles.limitedRevealPill,
                    { backgroundColor: isDark ? '#1E3A2A' : '#2E593F' },
                  ]}
                >
                  <Text
                    style={[
                      styles.limitedPillText,
                      { fontFamily: fonts.sansBold, fontWeight: '700' },
                    ]}
                  >
                    {revealOutcome.companion.limitedTag}
                  </Text>
                </View>
              ) : null}

              <View
                style={[
                  styles.revealRarityPill,
                  {
                    backgroundColor: isDark
                      ? RARITY_META[revealOutcome.companion.rarity].badgeBgDark
                      : RARITY_META[revealOutcome.companion.rarity].badgeBgLight,
                  },
                ]}
              >
                <Sparkles
                  size={13}
                  color={
                    isDark
                      ? RARITY_META[revealOutcome.companion.rarity].badgeTextDark
                      : RARITY_META[revealOutcome.companion.rarity].badgeTextLight
                  }
                />
                <Text
                  style={[
                    styles.revealRarityText,
                    {
                      color: isDark
                        ? RARITY_META[revealOutcome.companion.rarity].badgeTextDark
                        : RARITY_META[revealOutcome.companion.rarity].badgeTextLight,
                      fontFamily: fonts.sansBold,
                      fontWeight: '700',
                    },
                  ]}
                >
                  {RARITY_META[revealOutcome.companion.rarity].label}・
                  {revealOutcome.isNew
                    ? '首次遇見！'
                    : revealOutcome.leveledUp
                      ? '親密度升級・解鎖新小語！'
                      : `再度相逢（第 ${revealOutcome.newCount} 次）`}
                </Text>
              </View>

              <View
                style={[
                  styles.revealPortrait,
                  {
                    borderColor:
                      RARITY_META[revealOutcome.companion.rarity].ringColor,
                  },
                ]}
              >
                <Image
                  source={COMPANION_IMAGES[revealOutcome.companion.id]}
                  style={styles.fullImg}
                  contentFit="cover"
                />
              </View>

              <Text
                style={[
                  styles.revealName,
                  { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                ]}
              >
                {revealOutcome.companion.name}・{revealOutcome.companion.nickname}
              </Text>
              <Text
                style={[
                  styles.revealTitle,
                  { color: colors.accent, fontFamily: fonts.sansMedium },
                ]}
              >
                {revealOutcome.companion.title}
              </Text>
              <Text
                style={[
                  styles.revealQuote,
                  { color: colors.textSecondary, fontFamily: fonts.serifRegular },
                ]}
              >
                「{revealOutcome.companion.quotes[0]}」
              </Text>

              <View style={styles.revealActions}>
                <Pressable
                  onPress={async () => {
                    triggerLightHaptic();
                    await onSelectActive(revealOutcome.companion.id);
                    setRevealOutcome(null);
                  }}
                  style={[
                    styles.revealPrimaryBtn,
                    { backgroundColor: colors.accent, borderRadius: radii.pill },
                  ]}
                >
                  <Text
                    style={[
                      styles.revealPrimaryText,
                      { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                    ]}
                  >
                    放上主頁散步
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    triggerLightHaptic();
                    setRevealOutcome(null);
                  }}
                  style={[
                    styles.revealSecondaryBtn,
                    {
                      backgroundColor: colors.bgSurface,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.revealSecondaryText,
                      { color: colors.textPrimary, fontFamily: fonts.sansMedium },
                    ]}
                  >
                    收進圖鑑
                  </Text>
                </Pressable>
              </View>

              {onShareCompanion ? (
                <Pressable
                  onPress={() => {
                    triggerLightHaptic();
                    const id = revealOutcome.companion.id;
                    const cnt = revealOutcome.newCount;
                    setRevealOutcome(null);
                    handleClose();
                    onShareCompanion(id, cnt);
                  }}
                  style={styles.revealShareLink}
                >
                  <Share2 size={13} color={colors.accent} />
                  <Text
                    style={[
                      styles.revealShareLinkText,
                      { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
                    ]}
                  >
                    生成和紙曬寵卡分享到 Threads
                  </Text>
                </Pressable>
              ) : null}
            </Animated.View>
          </Animated.View>
        ) : null}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 22,
  },
  headerSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    gap: 16,
  },
  drawCard: {
    borderWidth: 1.2,
    padding: 16,
  },
  drawTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  pointsLabel: {
    fontSize: 12.5,
  },
  pointsNumberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 2,
  },
  pointsBig: {
    fontSize: 30,
  },
  pointsDenominator: {
    fontSize: 13,
  },
  progressTrack: {
    height: 7,
    borderRadius: 99,
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
  },
  drawBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  drawBtnText: {
    fontSize: 14.5,
  },
  earnLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  earnChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  earnChipText: {
    fontSize: 11.5,
  },
  fullImg: {
    width: '100%',
    height: '100%',
  },
  rarityPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  rarityPillText: {
    fontSize: 11,
  },
  intimacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    marginBottom: 10,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  intimacyLabel: {
    fontSize: 12,
  },
  bioText: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 12,
  },
  quoteBox: {
    width: '100%',
    borderLeftWidth: 3,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 16,
  },
  quoteText: {
    fontSize: 14,
    lineHeight: 21,
  },
  quoteFooter: {
    fontSize: 11,
    marginTop: 5,
  },
  galleryHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 17,
  },
  rateHint: {
    fontSize: 11.5,
  },
  filterScroll: {
    marginTop: -4,
    marginHorizontal: -18,
    flexGrow: 0,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 3,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    flexShrink: 0,
  },
  filterChipText: {
    fontSize: 12.5,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridItem: {
    width: '31%',
    padding: 8,
    alignItems: 'center',
  },
  gridArtWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 7,
  },
  lockedInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rarityDot: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  limitedCornerBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(46, 89, 63, 0.92)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 999,
  },
  limitedCornerText: {
    fontSize: 8.5,
    color: '#FFFDF9',
  },
  detailBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 6,
  },
  limitedPill: {
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 999,
  },
  limitedRevealPill: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  limitedPillText: {
    fontSize: 11,
    color: '#FFFDF9',
  },
  activeTag: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  activeTagText: {
    fontSize: 9.5,
  },
  gridName: {
    fontSize: 12.5,
    textAlign: 'center',
  },
  gridSub: {
    fontSize: 10.5,
    marginTop: 2,
  },
  overlayBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(22, 20, 18, 0.68)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  backdropDismiss: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  detailCard: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 2,
    padding: 22,
    alignItems: 'center',
    position: 'relative',
  },
  detailCloseBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  detailPortrait: {
    width: 144,
    height: 144,
    borderRadius: 28,
    borderWidth: 2,
    overflow: 'hidden',
    marginBottom: 14,
  },
  detailTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailName: {
    fontSize: 20,
  },
  detailSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  detailActionRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  detailActionText: {
    fontSize: 14.5,
  },
  detailShareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  detailShareText: {
    fontSize: 13.5,
  },
  revealShareLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 14,
    paddingVertical: 4,
  },
  revealShareLinkText: {
    fontSize: 12.5,
  },
  revealCard: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 2,
    padding: 24,
    alignItems: 'center',
  },
  revealRarityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 16,
  },
  revealRarityText: {
    fontSize: 12.5,
  },
  revealPortrait: {
    width: 170,
    height: 170,
    borderRadius: 30,
    borderWidth: 2.5,
    overflow: 'hidden',
    marginBottom: 16,
  },
  revealName: {
    fontSize: 22,
    textAlign: 'center',
  },
  revealTitle: {
    fontSize: 13.5,
    marginTop: 4,
    marginBottom: 14,
  },
  revealQuote: {
    fontSize: 14.5,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 20,
  },
  revealActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  revealPrimaryBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  revealPrimaryText: {
    fontSize: 14,
  },
  revealSecondaryBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  revealSecondaryText: {
    fontSize: 14,
  },
  riveShowcaseBar: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  riveShowcaseLabel: {
    fontSize: 11.5,
  },
  riveShowcaseChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  riveShowcasePill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  riveShowcasePillText: {
    fontSize: 12,
  },
  riveTapHint: {
    fontSize: 11.5,
    marginTop: -6,
    marginBottom: 8,
  },
  ceremonyCard: {
    width: '100%',
    maxWidth: 320,
    borderWidth: 1.5,
    padding: 20,
    alignItems: 'center',
  },
  ceremonyCaption: {
    fontSize: 16,
    marginTop: 6,
  },
  demoCard: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 1.5,
    padding: 22,
    alignItems: 'center',
  },
  demoTitle: {
    fontSize: 17,
    textAlign: 'center',
    marginTop: 6,
  },
  demoSub: {
    fontSize: 12.5,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 14,
    lineHeight: 18,
  },
  demoStage: {
    width: 268,
    height: 268,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 16,
  },
  demoBtnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
  },
  demoActionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    alignItems: 'center',
  },
  demoActionText: {
    fontSize: 13,
  },
});
