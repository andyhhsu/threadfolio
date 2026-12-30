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
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { COMPANION_IMAGES, COMPANION_SPRITES } from '@/src/services/companionAssets';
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
  const modalTranslateY = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      modalTranslateY.value = 0;
    }
  }, [modalTranslateY, visible]);

  // Secret companions stay 100% hidden from gallery & counts until discovered via easter egg
  const visibleCatalog = useMemo(
    () => COMPANION_CATALOG.filter((c) => !c.isSecret || Boolean(companionState.owned[c.id])),
    [companionState.owned]
  );

  const ownedCount = Object.keys(companionState.owned).length;
  const totalCount = visibleCatalog.length;
  const canDraw = companionState.points >= COMPANION_DRAW_COST;
  const progressPct = Math.min(100, (companionState.points / COMPANION_DRAW_COST) * 100);

  const detailDef = detailId ? COMPANION_BY_ID[detailId] : null;
  const detailOwned = detailId ? companionState.owned[detailId] : null;
  const detailQuotes = useMemo(() => {
    if (!detailDef || !detailOwned) return [];
    return getUnlockedQuotes(detailDef.id, detailOwned.count);
  }, [detailDef, detailOwned]);

  const filteredCatalog = useMemo(() => {
    if (filter === 'all') return visibleCatalog;
    if (filter === 'limited') {
      return visibleCatalog.filter((c) => Boolean(c.limitedTag) && !c.isSecret);
    }
    return visibleCatalog.filter((c) => c.rarity === filter);
  }, [filter, visibleCatalog]);

  const filterCounts = useMemo(() => {
    return {
      limited: visibleCatalog.filter((c) => Boolean(c.limitedTag) && !c.isSecret).length,
      common: visibleCatalog.filter((c) => c.rarity === 'common').length,
      rare: visibleCatalog.filter((c) => c.rarity === 'rare').length,
      legendary: visibleCatalog.filter((c) => c.rarity === 'legendary').length,
    };
  }, [visibleCatalog]);

  const handleDrawPress = async () => {
    if (!canDraw || isDrawing) return;
    setIsDrawing(true);
    triggerMediumHaptic();
    await new Promise((resolve) => setTimeout(resolve, 360));
    const outcome = await onDraw();
    setIsDrawing(false);
    if (outcome) {
      triggerSuccessHaptic();
      setRevealOutcome(outcome);
    }
  };

  const handleClose = useCallback(() => {
    setRevealOutcome(null);
    setDetailId(null);
    onClose();
  }, [onClose]);

  const handleDragDismiss = useCallback(() => {
    triggerLightHaptic();
    handleClose();
  }, [handleClose]);

  const headerDragGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(Platform.OS !== 'web')
        .activeOffsetY([10, 10])
        .failOffsetX([-20, 20])
        .onUpdate((event) => {
          const y = event.translationY;
          modalTranslateY.value = y >= 0 ? y : y * 0.12;
        })
        .onEnd((event) => {
          const y = modalTranslateY.value;
          const vy = event.velocityY;
          if (y > 96 || (y > 28 && vy > 650)) {
            modalTranslateY.value = withTiming(
              520,
              {
                duration: 190,
                easing: Easing.bezier(0.23, 1, 0.32, 1),
                reduceMotion: ReduceMotion.System,
              },
              () => {
                scheduleOnRN(handleDragDismiss);
              }
            );
          } else {
            modalTranslateY.value = withSpring(0, {
              duration: 280,
              dampingRatio: 0.88,
              velocity: vy,
              reduceMotion: ReduceMotion.System,
            });
          }
        }),
    [handleDragDismiss, modalTranslateY]
  );

  const modalAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: modalTranslateY.value }],
  }));

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <Animated.View
        style={[
          styles.root,
          modalAnimatedStyle,
          {
            backgroundColor: colors.bgCanvas,
            paddingTop: Math.max(insets.top, 12),
          },
        ]}
      >
        {/* Draggable Grabber & Header (drag down to dismiss without fighting ScrollView) */}
        <GestureDetector gesture={headerDragGesture}>
          <View>
            <View style={styles.grabberRow}>
              <View style={[styles.grabberBar, { backgroundColor: colors.borderStrong }]} />
            </View>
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
                  已收集 {ownedCount} / {totalCount} · 收文與寫筆記皆可集紙箋
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  handleClose();
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="關閉紙藝小夥伴"
                style={({ pressed }) => [
                  styles.closeBtn,
                  { backgroundColor: colors.bgSurface, opacity: pressed ? 0.72 : 1 },
                ]}
              >
                <X size={18} color={colors.textSecondary} />
              </Pressable>
            </View>
          </View>
        </GestureDetector>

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
                  已累積紙箋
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
                    / {COMPANION_DRAW_COST} 張可摺一隻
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
                  ? '細摺和紙中…'
                  : canDraw
                    ? companionState.drawsCount === 0
                      ? '摺出第一隻小夥伴'
                      : `摺一隻新夥伴（${COMPANION_DRAW_COST} 張紙箋）`
                    : `再集 ${COMPANION_DRAW_COST - companionState.points} 張紙箋即可開摺`}
              </Text>
            </Pressable>

            {/* Earning Legend */}
            <View style={styles.earnLegend}>
              {[
                { label: '收藏好文', pts: REWARD_POINTS.save_post },
                { label: '貼標歸檔', pts: REWARD_POINTS.tag_archive },
                { label: '寫下筆記', pts: REWARD_POINTS.write_note },
                { label: '翻閱舊藏', pts: REWARD_POINTS.revisit_old },
                { label: '清空待整理', pts: REWARD_POINTS.clear_inbox },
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
              點一下夥伴看小語或切換散步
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
                          ? colors.pine
                          : colors.textPrimary
                        : isLimitedTab
                          ? colors.pineSoft
                          : colors.bgCard,
                      borderColor: active
                        ? isLimitedTab
                          ? colors.pine
                          : colors.textPrimary
                        : isLimitedTab
                          ? colors.pineBorder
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
                          ? isLimitedTab
                            ? '#FFFDF9'
                            : colors.bgCanvas
                          : isLimitedTab
                            ? colors.pineText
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
                        {COMPANION_SPRITES[item.id] ? (
                          <Image
                            source={COMPANION_SPRITES[item.id]}
                            style={[
                              styles.lockedSilhouette,
                              { opacity: isDark ? 0.24 : 0.26 },
                            ]}
                            contentFit="contain"
                            tintColor={colors.textMuted}
                          />
                        ) : null}
                        <View
                          style={[
                            styles.lockedBadge,
                            {
                              backgroundColor: isDark
                                ? 'rgba(22, 20, 18, 0.72)'
                                : 'rgba(250, 247, 242, 0.82)',
                              borderColor: colors.borderSubtle,
                            },
                          ]}
                        >
                          <Lock size={13} color={colors.textMuted} strokeWidth={2} />
                        </View>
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
                      <View
                        style={[
                          styles.limitedCornerBadge,
                          item.isSecret && { backgroundColor: 'rgba(31, 29, 26, 0.92)' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.limitedCornerText,
                            item.isSecret && { color: '#F0CB75' },
                            { fontFamily: fonts.sansBold, fontWeight: '700' },
                          ]}
                        >
                          {item.isSecret ? '✦隱藏' : '🎄限定'}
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

              <View
                style={[
                  styles.detailPortrait,
                  { borderColor: RARITY_META[detailDef.rarity].ringColor },
                ]}
              >
                <Image
                  source={COMPANION_IMAGES[detailDef.id]}
                  style={styles.fullImg}
                  contentFit="cover"
                />
              </View>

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
                      {
                        backgroundColor: detailDef.isSecret
                          ? '#1F1D1A'
                          : colors.pine,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.limitedPillText,
                        detailDef.isSecret && { color: colors.goldFoil },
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
                <Animated.View key={quoteIdx} entering={FadeIn.duration(170)}>
                  <Text
                    style={[
                      styles.quoteText,
                      { color: colors.textPrimary, fontFamily: fonts.serifRegular },
                    ]}
                  >
                    「{detailQuotes[quoteIdx % Math.max(1, detailQuotes.length)]}」
                  </Text>
                </Animated.View>
                <Text
                  style={[
                    styles.quoteFooter,
                    { color: colors.textMuted, fontFamily: fonts.sansRegular },
                  ]}
                >
                  已解鎖小語 {detailQuotes.length} / 4
                  {detailQuotes.length > 1 ? ' · 點一下換一句' : ''}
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
                      分享圖卡
                    </Text>
                  </Pressable>
                ) : null}
              </View>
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
                styles.revealOuterShell,
                cardShadow,
                {
                  backgroundColor: colors.bgCard,
                  borderColor: RARITY_META[revealOutcome.companion.rarity].ringColor,
                  borderRadius: radii.xl + 4,
                },
              ]}
            >
              <View
                style={[
                  styles.revealCard,
                  {
                    borderColor: colors.borderSubtle,
                    borderRadius: radii.xl,
                  },
                ]}
              >
              {revealOutcome.companion.limitedTag ? (
                <View
                  style={[
                    styles.limitedRevealPill,
                    { backgroundColor: colors.pine },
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
                    ? '初次相遇'
                    : revealOutcome.leveledUp
                      ? '親密度提升 · 解鎖新小語'
                      : `再度重逢（第 ${revealOutcome.newCount} 次）`}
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
                    匯出和紙小夥伴圖卡
                  </Text>
                </Pressable>
              ) : null}
              </View>
            </Animated.View>
          </Animated.View>
        ) : null}
      </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  grabberRow: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 6,
  },
  grabberBar: {
    width: 36,
    height: 4,
    borderRadius: 99,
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
    fontVariant: ['tabular-nums'],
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
    borderCurve: 'continuous',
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
    fontVariant: ['tabular-nums'],
  },
  pointsDenominator: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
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
    padding: 10,
  },
  lockedSilhouette: {
    width: '86%',
    height: '86%',
  },
  lockedBadge: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: StyleSheet.hairlineWidth,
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
  revealOuterShell: {
    width: '100%',
    maxWidth: 364,
    borderWidth: 2,
    padding: 5,
  },
  revealCard: {
    width: '100%',
    borderWidth: 1,
    padding: 20,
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
});
