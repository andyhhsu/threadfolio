import { Image } from 'expo-image';
import { ChevronRight, Sparkles } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { COMPANION_IMAGES } from '@/src/services/companionAssets';
import {
  COMPANION_BY_ID,
  COMPANION_DRAW_COST,
  getIntimacyInfo,
  getUnlockedQuotes,
  RARITY_META,
} from '@/src/services/companions';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { CompanionState } from '@/src/types/models';
import { triggerLightHaptic } from '@/src/utils/haptics';

interface CompanionDeskCardProps {
  companionState: CompanionState;
  onOpenStudio: () => void;
  onBrowseAll: () => void;
}

export const CompanionDeskCard: React.FC<CompanionDeskCardProps> = ({
  companionState,
  onOpenStudio,
  onBrowseAll,
}) => {
  const { colors, fonts, radii, cardShadow, isDark } = useEditorialTheme();
  const [quoteIdx, setQuoteIdx] = useState(0);

  const activeDef = companionState.activeCompanionId
    ? COMPANION_BY_ID[companionState.activeCompanionId]
    : null;
  const activeOwned = activeDef ? companionState.owned[activeDef.id] : null;
  const canDraw = companionState.points >= COMPANION_DRAW_COST;

  const unlockedQuotes = useMemo(() => {
    if (!activeDef || !activeOwned) return [];
    return getUnlockedQuotes(activeDef.id, activeOwned.count);
  }, [activeDef, activeOwned]);

  const currentQuote =
    unlockedQuotes.length > 0
      ? unlockedQuotes[quoteIdx % unlockedQuotes.length]
      : '待整理信匣已清空，點此摺出第一隻紙藝小夥伴。';

  const rarityMeta = activeDef ? RARITY_META[activeDef.rarity] : null;
  const intimacy = activeOwned ? getIntimacyInfo(activeOwned.count) : null;

  const handleTapCompanion = () => {
    triggerLightHaptic();
    if (!activeDef) {
      onOpenStudio();
      return;
    }
    if (unlockedQuotes.length > 1) {
      setQuoteIdx((prev) => (prev + 1) % unlockedQuotes.length);
    } else {
      onOpenStudio();
    }
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.calmStatusPill,
          {
            backgroundColor: colors.sageSoft,
            borderRadius: radii.pill,
          },
        ]}
      >
        <Text
          style={[
            styles.calmStatusText,
            { color: colors.sage, fontFamily: fonts.sansBold, fontWeight: '700' },
          ]}
        >
          書桌已理淨 · 待整理 0 篇
        </Text>
      </View>

      <Pressable
        onPress={handleTapCompanion}
        style={({ pressed }) => [
          styles.portraitOuterRing,
          cardShadow,
          {
            backgroundColor: colors.bgCard,
            borderColor: rarityMeta ? rarityMeta.ringColor : colors.borderStrong,
            borderRadius: 34,
            transform: [{ scale: pressed ? 0.96 : 1 }],
          },
        ]}
      >
        <View
          style={[
            styles.portraitWrap,
            {
              borderColor: colors.borderSubtle,
              borderRadius: 28,
            },
          ]}
        >
          {activeDef ? (
            <Image
              source={COMPANION_IMAGES[activeDef.id]}
              style={styles.portraitImage}
              contentFit="cover"
            />
          ) : (
            <View style={[styles.placeholderInner, { backgroundColor: colors.accentSoft }]}>
              <Sparkles size={34} color={colors.accent} strokeWidth={1.7} />
            </View>
          )}
        </View>
      </Pressable>

      <View style={styles.metaRow}>
        <Text
          style={[
            styles.title,
            { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
          ]}
        >
          {activeDef ? `${activeDef.name}・${activeDef.nickname}` : '等待第一隻書桌夥伴'}
        </Text>
        {activeDef?.limitedTag ? (
          <View
            style={[
              styles.rarityBadge,
              { backgroundColor: isDark ? '#1E3A2A' : '#2E593F' },
            ]}
          >
            <Text
              style={[
                styles.rarityText,
                { color: '#FFFDF9', fontFamily: fonts.sansBold, fontWeight: '700' },
              ]}
            >
              {activeDef.limitedTag}
            </Text>
          </View>
        ) : null}
        {rarityMeta && intimacy ? (
          <View
            style={[
              styles.rarityBadge,
              {
                backgroundColor: isDark
                  ? rarityMeta.badgeBgDark
                  : rarityMeta.badgeBgLight,
              },
            ]}
          >
            <Text
              style={[
                styles.rarityText,
                {
                  color: isDark
                    ? rarityMeta.badgeTextDark
                    : rarityMeta.badgeTextLight,
                  fontFamily: fonts.sansBold, fontWeight: '700',
                },
              ]}
            >
              {rarityMeta.label} · {intimacy.label}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Cozy Ex-Libris Quote Slip with Gentle Cross-Fade */}
      <Pressable
        onPress={handleTapCompanion}
        style={[
          styles.bubble,
          cardShadow,
          {
            backgroundColor: colors.bgCard,
            borderColor: colors.borderSubtle,
            borderBottomColor: colors.borderStrong,
            borderRadius: radii.lg,
          },
        ]}
      >
        <Animated.View key={quoteIdx} entering={FadeIn.duration(180)}>
          <Text
            style={[
              styles.quoteText,
              { color: colors.textPrimary, fontFamily: fonts.serifRegular },
            ]}
          >
            「{currentQuote}」
          </Text>
        </Animated.View>
        {unlockedQuotes.length > 1 ? (
          <Text
            style={[
              styles.tapHint,
              { color: colors.textMuted, fontFamily: fonts.sansRegular },
            ]}
          >
            輕點紙箋換一句話
          </Text>
        ) : null}
      </Pressable>

      <View style={styles.actions}>
        <Pressable
          onPress={() => {
            triggerLightHaptic();
            onOpenStudio();
          }}
          style={({ pressed }) => [
            styles.primaryBtn,
            {
              backgroundColor: canDraw ? colors.accent : colors.bgCard,
              borderColor: canDraw ? colors.accent : colors.borderStrong,
              borderRadius: radii.pill,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Sparkles
            size={14}
            color={canDraw ? colors.textOnAccent : colors.accent}
          />
          <Text
            style={[
              styles.primaryBtnText,
              {
                color: canDraw ? colors.textOnAccent : colors.textPrimary,
                fontFamily: fonts.sansBold, fontWeight: '700',
              },
            ]}
          >
            {canDraw ? '摺一隻新夥伴（可抽 1 次）' : `小夥伴圖鑑（${companionState.points} / ${COMPANION_DRAW_COST} 張紙箋）`}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            triggerLightHaptic();
            onBrowseAll();
          }}
          style={styles.linkBtn}
        >
          <Text
            style={[
              styles.linkText,
              { color: colors.textMuted, fontFamily: fonts.sansMedium },
            ]}
          >
            瀏覽全部藏文
          </Text>
          <ChevronRight size={14} color={colors.textMuted} />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 26,
    paddingTop: 20,
    paddingBottom: 26,
  },
  calmStatusPill: {
    paddingHorizontal: 12,
    paddingVertical: 4.5,
    marginBottom: 14,
  },
  calmStatusText: {
    fontSize: 11.5,
    letterSpacing: 0.4,
  },
  portraitOuterRing: {
    padding: 5,
    borderWidth: 1.8,
    marginBottom: 14,
  },
  portraitWrap: {
    width: 116,
    height: 116,
    borderWidth: 1,
    overflow: 'hidden',
  },
  portraitImage: {
    width: '100%',
    height: '100%',
  },
  placeholderInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
  },
  rarityBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  rarityText: {
    fontSize: 11,
  },
  bubble: {
    width: '100%',
    borderWidth: 1,
    borderBottomWidth: 2,
    paddingHorizontal: 18,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 16,
  },
  quoteText: {
    fontSize: 14.5,
    lineHeight: 22,
    textAlign: 'center',
  },
  tapHint: {
    fontSize: 11.5,
    marginTop: 6,
  },
  actions: {
    alignItems: 'center',
    gap: 10,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
  },
  primaryBtnText: {
    fontSize: 13.5,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
  },
  linkText: {
    fontSize: 13,
  },
});
