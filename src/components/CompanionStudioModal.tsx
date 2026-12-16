import { Image } from 'expo-image';
import {
  Check,
  Gift,
  Lock,
  Sparkles,
  Star,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COMPANION_IMAGES } from '@/src/services/companionAssets';
import {
  COMPANION_BY_ID,
  COMPANION_CATALOG,
  COMPANION_DRAW_COST,
  type CompanionDrawOutcome,
  COMPANION_PITY_THRESHOLD,
  getIntimacyInfo,
  getUnlockedQuotes,
  RARITY_META,
  REWARD_POINTS,
} from '@/src/services/companions';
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
}

type RarityFilter = 'all' | CompanionRarity;

export const CompanionStudioModal: React.FC<CompanionStudioModalProps> = ({
  visible,
  companionState,
  onClose,
  onDraw,
  onSelectActive,
}) => {
  const { colors, fonts, radii, cardShadow, isDark } = useEditorialTheme();
  const insets = useSafeAreaInsets();

  const [filter, setFilter] = useState<RarityFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [revealOutcome, setRevealOutcome] = useState<CompanionDrawOutcome | null>(null);

  const ownedCount = Object.keys(companionState.owned).length;
  const totalCount = COMPANION_CATALOG.length;
  const canDraw = companionState.points >= COMPANION_DRAW_COST;
  const progressPct = Math.min(100, (companionState.points / COMPANION_DRAW_COST) * 100);
  const remainingForPity = Math.max(
    1,
    COMPANION_PITY_THRESHOLD + 1 - companionState.pityCounter
  );

  const inspectedId =
    selectedId && companionState.owned[selectedId]
      ? selectedId
      : companionState.activeCompanionId;
  const inspectedDef = inspectedId ? COMPANION_BY_ID[inspectedId] : null;
  const inspectedOwned = inspectedId ? companionState.owned[inspectedId] : null;
  const inspectedQuotes = useMemo(() => {
    if (!inspectedDef || !inspectedOwned) return [];
    return getUnlockedQuotes(inspectedDef.id, inspectedOwned.count);
  }, [inspectedDef, inspectedOwned]);

  const filteredCatalog = useMemo(() => {
    if (filter === 'all') return COMPANION_CATALOG;
    return COMPANION_CATALOG.filter((c) => c.rarity === filter);
  }, [filter]);

  const handleDrawPress = async () => {
    if (!canDraw || isDrawing) return;
    setIsDrawing(true);
    triggerMediumHaptic();
    // Brief tactile unfolding pause
    await new Promise((resolve) => setTimeout(resolve, 260));
    const outcome = await onDraw();
    setIsDrawing(false);
    if (outcome) {
      triggerSuccessHaptic();
      setRevealOutcome(outcome);
      setSelectedId(outcome.companion.id);
      setQuoteIdx(0);
    }
  };

  const handleClose = () => {
    setRevealOutcome(null);
    onClose();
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
                { color: colors.textPrimary, fontFamily: fonts.serifBold },
              ]}
            >
              書房紙藝夥伴
            </Text>
            <Text
              style={[
                styles.headerSub,
                { color: colors.textMuted, fontFamily: fonts.sansRegular },
              ]}
            >
              整理與回顧好文累積箋頁・已收集 {ownedCount} / {totalCount}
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
          {/* 1. Folding / Draw Station Card */}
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
                  目前累積箋頁
                </Text>
                <View style={styles.pointsNumberRow}>
                  <Text
                    style={[
                      styles.pointsBig,
                      { color: colors.textPrimary, fontFamily: fonts.serifBold },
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
                    / {COMPANION_DRAW_COST} 箋頁可折一隻
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.pityChip,
                  {
                    backgroundColor:
                      remainingForPity === 1 ? colors.accentSoft : colors.bgSurface,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.pityText,
                    {
                      color:
                        remainingForPity === 1 ? colors.accent : colors.textSecondary,
                      fontFamily: fonts.sansBold,
                    },
                  ]}
                >
                  {remainingForPity === 1
                    ? '本次保底新夥伴或稀有+'
                    : `再 ${remainingForPity} 抽必中保底`}
                </Text>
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
                  },
                ]}
              >
                {isDrawing
                  ? '正在細心摺紙中…'
                  : canDraw
                    ? companionState.drawsCount === 0
                      ? '拆開見面禮・迎接第一位夥伴'
                      : `拆開紙箋信封（消耗 ${COMPANION_DRAW_COST} 箋頁）`
                    : `還差 ${COMPANION_DRAW_COST - companionState.points} 箋頁即可再折一隻`}
              </Text>
            </Pressable>

            {/* Calm Earning Legend */}
            <View style={styles.earnLegend}>
              {[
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
                    <Text style={{ color: colors.accent, fontFamily: fonts.sansBold }}>
                      +{item.pts}
                    </Text>
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* 2. Active / Inspected Companion Spotlight */}
          {inspectedDef && inspectedOwned ? (
            <View
              style={[
                styles.spotlightCard,
                cardShadow,
                {
                  backgroundColor: colors.bgCard,
                  borderColor: RARITY_META[inspectedDef.rarity].ringColor,
                  borderRadius: radii.xl,
                },
              ]}
            >
              <View style={styles.spotlightTop}>
                <Pressable
                  onPress={() => {
                    triggerLightHaptic();
                    if (inspectedQuotes.length > 1) {
                      setQuoteIdx((prev) => (prev + 1) % inspectedQuotes.length);
                    }
                  }}
                  style={[
                    styles.spotlightPortrait,
                    { borderColor: colors.borderSubtle },
                  ]}
                >
                  <Image
                    source={COMPANION_IMAGES[inspectedDef.id]}
                    style={styles.fullImg}
                    contentFit="cover"
                  />
                </Pressable>

                <View style={{ flex: 1 }}>
                  <View style={styles.spotlightTitleRow}>
                    <Text
                      style={[
                        styles.spotlightName,
                        { color: colors.textPrimary, fontFamily: fonts.serifBold },
                      ]}
                    >
                      {inspectedDef.name}
                    </Text>
                    <View
                      style={[
                        styles.rarityPill,
                        {
                          backgroundColor: isDark
                            ? RARITY_META[inspectedDef.rarity].badgeBgDark
                            : RARITY_META[inspectedDef.rarity].badgeBgLight,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.rarityPillText,
                          {
                            color: isDark
                              ? RARITY_META[inspectedDef.rarity].badgeTextDark
                              : RARITY_META[inspectedDef.rarity].badgeTextLight,
                            fontFamily: fonts.sansBold,
                          },
                        ]}
                      >
                        {RARITY_META[inspectedDef.rarity].label}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.spotlightSubtitle,
                      { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                    ]}
                  >
                    小名「{inspectedDef.nickname}」· {inspectedDef.title}
                  </Text>

                  {/* Intimacy Stars */}
                  {(() => {
                    const intimacy = getIntimacyInfo(inspectedOwned.count);
                    return (
                      <View style={styles.intimacyRow}>
                        <View style={styles.starsRow}>
                          {[1, 2, 3, 4].map((n) => (
                            <Star
                              key={n}
                              size={13}
                              color={
                                n <= intimacy.stars ? colors.accent : colors.borderStrong
                              }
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
                          {intimacy.label}（已遇見 {inspectedOwned.count} 次
                          {intimacy.nextCount
                            ? `・再 ${intimacy.nextCount - inspectedOwned.count} 次解鎖新小語`
                            : '・小語全解鎖'}
                          ）
                        </Text>
                      </View>
                    );
                  })()}

                  {/* Active Buddy Button */}
                  <Pressable
                    onPress={() => {
                      triggerLightHaptic();
                      void onSelectActive(inspectedDef.id);
                    }}
                    disabled={companionState.activeCompanionId === inspectedDef.id}
                    style={[
                      styles.setActiveBtn,
                      {
                        backgroundColor:
                          companionState.activeCompanionId === inspectedDef.id
                            ? colors.bgSurface
                            : colors.accentSoft,
                        borderRadius: radii.pill,
                      },
                    ]}
                  >
                    {companionState.activeCompanionId === inspectedDef.id ? (
                      <Check size={13} color={colors.textSecondary} />
                    ) : (
                      <Sparkles size={13} color={colors.accent} />
                    )}
                    <Text
                      style={[
                        styles.setActiveText,
                        {
                          color:
                            companionState.activeCompanionId === inspectedDef.id
                              ? colors.textSecondary
                              : colors.accent,
                          fontFamily: fonts.sansBold,
                        },
                      ]}
                    >
                      {companionState.activeCompanionId === inspectedDef.id
                        ? '目前書桌陪伴中'
                        : '設為首頁書桌陪伴'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              <Text
                style={[
                  styles.bioText,
                  { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                ]}
              >
                {inspectedDef.bio}
              </Text>

              {/* Quote Box */}
              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  if (inspectedQuotes.length > 1) {
                    setQuoteIdx((prev) => (prev + 1) % inspectedQuotes.length);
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
                  「{inspectedQuotes[quoteIdx % Math.max(1, inspectedQuotes.length)]}」
                </Text>
                <Text
                  style={[
                    styles.quoteFooter,
                    { color: colors.textMuted, fontFamily: fonts.sansRegular },
                  ]}
                >
                  已解鎖小語 {inspectedQuotes.length} / 4
                  {inspectedQuotes.length > 1 ? '・點此切換下一句' : ''}
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* 3. Gallery Shelf (12 Companions) */}
          <View style={styles.galleryHeader}>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.textPrimary, fontFamily: fonts.serifBold },
              ]}
            >
              書房收藏圖鑑
            </Text>
            <Text
              style={[
                styles.rateHint,
                { color: colors.textMuted, fontFamily: fonts.sansRegular },
              ]}
            >
              原紙 70% · 彩箋 25% · 金箔 5%
            </Text>
          </View>

          {/* Rarity Filter Chips */}
          <View style={styles.filterRow}>
            {(
              [
                { id: 'all', label: `全部 ${totalCount}` },
                { id: 'common', label: '原紙 6' },
                { id: 'rare', label: '彩箋 4' },
                { id: 'legendary', label: '金箔 2' },
              ] as Array<{ id: RarityFilter; label: string }>
            ).map((tab) => {
              const active = filter === tab.id;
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
                      backgroundColor: active ? colors.textPrimary : colors.bgCard,
                      borderColor: active ? colors.textPrimary : colors.borderSubtle,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      {
                        color: active ? colors.bgCanvas : colors.textSecondary,
                        fontFamily: active ? fonts.sansBold : fonts.sansMedium,
                      },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* 3-Column Companion Grid */}
          <View style={styles.grid}>
            {filteredCatalog.map((item) => {
              const owned = companionState.owned[item.id];
              const isSelected = inspectedDef?.id === item.id;
              const isActive = companionState.activeCompanionId === item.id;
              const rMeta = RARITY_META[item.rarity];
              const intimacy = owned ? getIntimacyInfo(owned.count) : null;

              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    if (!owned) return;
                    triggerLightHaptic();
                    setSelectedId(item.id);
                    setQuoteIdx(0);
                  }}
                  style={[
                    styles.gridItem,
                    {
                      backgroundColor: colors.bgCard,
                      borderColor: isSelected
                        ? colors.accent
                        : owned
                          ? colors.borderSubtle
                          : colors.borderSubtle,
                      borderWidth: isSelected ? 2 : 1,
                      borderRadius: radii.lg,
                      opacity: owned ? 1 : 0.72,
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
                            { color: colors.textOnAccent, fontFamily: fonts.sansBold },
                          ]}
                        >
                          陪伴中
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
                      },
                    ]}
                  >
                    {owned ? item.name : '未遇見'}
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

        {/* Gacha Reveal Overlay */}
        {revealOutcome ? (
          <Animated.View
            entering={FadeIn.duration(180)}
            style={styles.revealBackdrop}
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
                  { color: colors.textPrimary, fontFamily: fonts.serifBold },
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
                      { color: colors.textOnAccent, fontFamily: fonts.sansBold },
                    ]}
                  >
                    設為書桌陪伴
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
    paddingTop: 18,
    gap: 18,
  },
  drawCard: {
    borderWidth: 1.2,
    padding: 18,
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
    fontSize: 32,
  },
  pointsDenominator: {
    fontSize: 13,
  },
  pityChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  pityText: {
    fontSize: 11.5,
  },
  progressTrack: {
    height: 7,
    borderRadius: 99,
    overflow: 'hidden',
    marginTop: 12,
    marginBottom: 14,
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
    paddingVertical: 13,
    paddingHorizontal: 20,
  },
  drawBtnText: {
    fontSize: 14.5,
  },
  earnLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 14,
  },
  earnChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  earnChipText: {
    fontSize: 11.5,
  },
  spotlightCard: {
    borderWidth: 1.5,
    padding: 16,
    gap: 12,
  },
  spotlightTop: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  spotlightPortrait: {
    width: 96,
    height: 96,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  fullImg: {
    width: '100%',
    height: '100%',
  },
  spotlightTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  spotlightName: {
    fontSize: 18,
  },
  rarityPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  rarityPillText: {
    fontSize: 11,
  },
  spotlightSubtitle: {
    fontSize: 12.5,
    marginTop: 3,
  },
  intimacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  intimacyLabel: {
    fontSize: 11.5,
  },
  setActiveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 8,
  },
  setActiveText: {
    fontSize: 12,
  },
  bioText: {
    fontSize: 13,
    lineHeight: 20,
  },
  quoteBox: {
    borderLeftWidth: 3,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 10,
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
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: -6,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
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
  revealBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(22, 20, 18, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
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
    width: 176,
    height: 176,
    borderRadius: 32,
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
});
