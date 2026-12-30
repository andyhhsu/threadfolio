import { Image } from 'expo-image';
import { Share2, Sparkles } from 'lucide-react-native';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { COMPANION_IMAGES } from '@/src/services/companionAssets';
import type { CompanionDefinition } from '@/src/services/companions';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import { triggerLightHaptic, triggerSuccessHaptic } from '@/src/utils/haptics';

interface SecretCompanionUnlockModalProps {
  companion: CompanionDefinition | null;
  onClose: () => void;
  onEquip: (companionId: string) => Promise<void>;
  onShareCard?: (companionId: string) => void;
}

export const SecretCompanionUnlockModal: React.FC<SecretCompanionUnlockModalProps> = ({
  companion,
  onClose,
  onEquip,
  onShareCard,
}) => {
  const { colors, fonts, radii, cardShadow, isDark } = useEditorialTheme();

  if (!companion) return null;

  return (
    <Modal
      visible={Boolean(companion)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Animated.View
        entering={FadeIn.duration(200)}
        style={styles.backdrop}
      >
        <Animated.View
          entering={ZoomIn.springify().damping(13).stiffness(155)}
          style={[
            styles.outerFrame,
            cardShadow,
            {
              backgroundColor: colors.bgCard,
              borderColor: colors.goldFoil,
              borderRadius: radii.xl + 4,
              borderCurve: 'continuous',
            },
          ]}
        >
          <View
            style={[
              styles.card,
              {
                borderColor: colors.goldFoilBorder,
                borderRadius: radii.xl,
                borderCurve: 'continuous',
              },
            ]}
          >
          <View
            style={[
              styles.secretPill,
              { backgroundColor: isDark ? colors.goldFoilBorder : '#1F1D1A' },
            ]}
          >
            <Sparkles size={13} color={colors.goldFoil} />
            <Text
              style={[
                styles.secretPillText,
                { color: colors.goldFoil, fontFamily: fonts.sansBold, fontWeight: '700' },
              ]}
            >
              隱藏彩蛋解鎖 · 金箔傳說
            </Text>
          </View>

          <View style={[styles.portraitFrame, { borderColor: colors.goldFoil }]}>
            <Image
              source={COMPANION_IMAGES[companion.id]}
              style={styles.portraitImg}
              contentFit="cover"
            />
          </View>

          <Text
            style={[
              styles.name,
              { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
            ]}
          >
            {companion.name}・{companion.nickname}
          </Text>

          <Text
            style={[
              styles.subtitle,
              { color: colors.goldFoilText, fontFamily: fonts.sansMedium },
            ]}
          >
            {companion.title}
          </Text>

          <View
            style={[
              styles.quoteBox,
              {
                backgroundColor: colors.bgSurface,
                borderLeftColor: colors.goldFoil,
              },
            ]}
          >
            <Text
              style={[
                styles.quoteText,
                { color: colors.textPrimary, fontFamily: fonts.serifRegular },
              ]}
            >
              「{companion.quotes[0]}」
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={async () => {
                triggerSuccessHaptic();
                await onEquip(companion.id);
                onClose();
              }}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: colors.accent,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.primaryBtnText,
                  { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                ]}
              >
                放上主頁散步
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                triggerLightHaptic();
                onClose();
              }}
              style={({ pressed }) => [
                styles.secondaryBtn,
                {
                  backgroundColor: colors.bgSurface,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.secondaryBtnText,
                  { color: colors.textPrimary, fontFamily: fonts.sansMedium },
                ]}
              >
                收進圖鑑
              </Text>
            </Pressable>
          </View>

          {onShareCard ? (
            <Pressable
              onPress={() => {
                triggerLightHaptic();
                const id = companion.id;
                onClose();
                onShareCard(id);
              }}
              style={styles.shareLink}
            >
              <Share2 size={13} color={colors.accent} />
              <Text
                style={[
                  styles.shareLinkText,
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
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 16, 14, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  outerFrame: {
    width: '100%',
    maxWidth: 364,
    borderWidth: 2,
    padding: 5,
  },
  card: {
    width: '100%',
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  secretPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 16,
  },
  secretPillText: {
    fontSize: 12.5,
    letterSpacing: 0.4,
  },
  portraitFrame: {
    width: 176,
    height: 176,
    borderRadius: 32,
    borderCurve: 'continuous',
    borderWidth: 2.5,
    overflow: 'hidden',
    marginBottom: 16,
  },
  portraitImg: {
    width: '100%',
    height: '100%',
  },
  name: {
    fontSize: 22,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13.5,
    marginTop: 4,
    marginBottom: 14,
    textAlign: 'center',
  },
  quoteBox: {
    width: '100%',
    borderLeftWidth: 3,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 20,
  },
  quoteText: {
    fontSize: 14,
    lineHeight: 21,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  primaryBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 14,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
  },
  shareLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 14,
    paddingVertical: 4,
  },
  shareLinkText: {
    fontSize: 12.5,
  },
});
