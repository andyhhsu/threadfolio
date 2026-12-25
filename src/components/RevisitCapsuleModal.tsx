import { Image } from 'expo-image';
import {
  ExternalLink,
  NotebookPen,
  RefreshCw,
  Share2,
  Sparkles,
  X,
} from 'lucide-react-native';
import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import Svg, { Polygon } from 'react-native-svg';
import { TagPill } from '@/src/components/TagPill';
import { COMPANION_SPRITES } from '@/src/services/companionAssets';
import { COMPANION_BY_ID } from '@/src/services/companions';
import { formatRelativeTimeZh } from '@/src/services/threadsUrl';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { SavedPost } from '@/src/types/models';
import { triggerLightHaptic, triggerSelectionHaptic } from '@/src/utils/haptics';

interface RevisitCapsuleModalProps {
  visible: boolean;
  post: SavedPost | null;
  pointsAwarded: number;
  activeCompanionId: string | null;
  onClose: () => void;
  onPickAnother: () => void;
  onOpenOriginal: (post: SavedPost) => void;
  onEditNote: (post: SavedPost) => void;
  onShareQuoteCard: (post: SavedPost) => void;
}

export const RevisitCapsuleModal: React.FC<RevisitCapsuleModalProps> = ({
  visible,
  post,
  pointsAwarded,
  activeCompanionId,
  onClose,
  onPickAnother,
  onOpenOriginal,
  onEditNote,
  onShareQuoteCard,
}) => {
  const { colors, fonts, radii, cardShadow } = useEditorialTheme();

  if (!visible || !post) return null;

  const companion = activeCompanionId ? COMPANION_BY_ID[activeCompanionId] : null;
  const sprite = activeCompanionId ? COMPANION_SPRITES[activeCompanionId] : null;
  const relativeSaved = formatRelativeTimeZh(post.createdAt);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Animated.View entering={FadeIn.duration(150)} style={styles.root}>
        <Pressable
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={onClose}
        />

        <Animated.View
          entering={ZoomIn.springify().damping(16).stiffness(210)}
          style={[
            styles.card,
            cardShadow,
            {
              backgroundColor: colors.bgCanvas,
              borderColor: colors.borderSubtle,
              borderRadius: radii.xl,
            },
          ]}
        >
          {/* Companion Header */}
          <View style={styles.header}>
            <View style={styles.buddyRow}>
              {sprite ? (
                <Image
                  source={sprite}
                  style={styles.buddySprite}
                  contentFit="contain"
                />
              ) : (
                <View
                  style={[
                    styles.buddyFallback,
                    { backgroundColor: colors.accentSoft, borderRadius: radii.pill },
                  ]}
                >
                  <Sparkles size={16} color={colors.accent} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <View style={styles.kickerRow}>
                  <Text
                    style={[
                      styles.kicker,
                      { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
                    ]}
                  >
                    {companion
                      ? `${companion.nickname} 從書庫深處銜來一頁舊箋`
                      : '書庫拾遺 · 重溫舊藏'}
                  </Text>
                  {pointsAwarded > 0 ? (
                    <View
                      style={[
                        styles.bonusPill,
                        { backgroundColor: colors.accent },
                      ]}
                    >
                      <Text
                        style={[
                          styles.bonusText,
                          { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                        ]}
                      >
                        +{pointsAwarded} 紙箋 ✦
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text
                  style={[
                    styles.metaLine,
                    { color: colors.textMuted, fontFamily: fonts.sansRegular },
                  ]}
                >
                  @{post.authorHandle} · 收藏於 {relativeSaved}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={10}
              style={[styles.closeBtn, { backgroundColor: colors.bgSurface }]}
            >
              <X size={16} color={colors.textSecondary} />
            </Pressable>
          </View>

          {/* Post Content Card */}
          <ScrollView
            style={styles.bodyScroll}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={[
                styles.postPaper,
                {
                  backgroundColor: colors.bgCard,
                  borderColor: colors.borderSubtle,
                  borderBottomColor: colors.borderStrong,
                  borderRadius: radii.lg,
                },
              ]}
            >
              <View style={styles.paperRibbon} pointerEvents="none">
                <Svg width={13} height={20} viewBox="0 0 13 20">
                  <Polygon points="0,0 13,0 13,20 6.5,15.2 0,20" fill={colors.accent} />
                </Svg>
              </View>
              <Text
                style={[
                  styles.postText,
                  { color: colors.textPrimary, fontFamily: fonts.serifRegular },
                ]}
              >
                {post.contentText.trim()
                  ? post.contentText
                  : '暫未讀到貼文字句，可回到原文或補寫一句眉批。'}
              </Text>

              {post.note.trim() ? (
                <View
                  style={[
                    styles.noteBox,
                    {
                      backgroundColor: colors.bgSurface,
                      borderLeftColor: colors.accent,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.noteLabel,
                      { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
                    ]}
                  >
                    眉批
                  </Text>
                  <Text
                    style={[
                      styles.noteText,
                      { color: colors.textPrimary, fontFamily: fonts.serifRegular },
                    ]}
                  >
                    {post.note}
                  </Text>
                </View>
              ) : null}

              {post.tags.length > 0 ? (
                <View style={styles.tagsRow}>
                  {post.tags.map((t) => (
                    <TagPill key={t.id} label={t.name} colorKey={t.colorKey} compact />
                  ))}
                </View>
              ) : null}
            </View>
          </ScrollView>

          {/* Actions */}
          <View style={styles.actionsWrap}>
            <View style={styles.secondaryRow}>
              <Pressable
                onPress={() => {
                  triggerSelectionHaptic();
                  onPickAnother();
                }}
                style={({ pressed }) => [
                  styles.secBtn,
                  {
                    backgroundColor: colors.bgSurface,
                    borderRadius: radii.pill,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <RefreshCw size={14} color={colors.textPrimary} />
                <Text
                  style={[
                    styles.secBtnText,
                    { color: colors.textPrimary, fontFamily: fonts.sansMedium },
                  ]}
                >
                  換一頁
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  onClose();
                  onEditNote(post);
                }}
                style={({ pressed }) => [
                  styles.secBtn,
                  {
                    backgroundColor: colors.bgSurface,
                    borderRadius: radii.pill,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <NotebookPen size={14} color={colors.textPrimary} />
                <Text
                  style={[
                    styles.secBtnText,
                    { color: colors.textPrimary, fontFamily: fonts.sansMedium },
                  ]}
                >
                  寫眉批
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  onClose();
                  onShareQuoteCard(post);
                }}
                style={({ pressed }) => [
                  styles.secBtn,
                  {
                    backgroundColor: colors.accentSoft,
                    borderRadius: radii.pill,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Share2 size={14} color={colors.accent} />
                <Text
                  style={[
                    styles.secBtnText,
                    { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
                  ]}
                >
                  書摘卡
                </Text>
              </Pressable>
            </View>

            <Pressable
              onPress={() => {
                triggerLightHaptic();
                onOpenOriginal(post);
              }}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: colors.accent,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.86 : 1,
                },
              ]}
            >
              <ExternalLink size={15} color={colors.textOnAccent} />
              <Text
                style={[
                  styles.primaryBtnText,
                  { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                ]}
              >
                回到 Threads 讀原文
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    borderWidth: 1,
    padding: 20,
    maxHeight: '82%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 10,
  },
  buddyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  buddySprite: {
    width: 46,
    height: 46,
  },
  buddyFallback: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  kicker: {
    fontSize: 13.5,
  },
  bonusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  bonusText: {
    fontSize: 10.5,
  },
  metaLine: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyScroll: {
    maxHeight: 320,
    marginBottom: 16,
  },
  postPaper: {
    borderWidth: 1,
    borderBottomWidth: 2,
    padding: 18,
    paddingTop: 20,
    gap: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  paperRibbon: {
    position: 'absolute',
    top: -1,
    right: 22,
  },
  postText: {
    fontSize: 15,
    lineHeight: 24.5,
  },
  noteBox: {
    borderLeftWidth: 3,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 3,
  },
  noteLabel: {
    fontSize: 10.5,
    letterSpacing: 0.8,
  },
  noteText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  actionsWrap: {
    gap: 10,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  secBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  secBtnText: {
    fontSize: 12.5,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 13,
  },
  primaryBtnText: {
    fontSize: 14.5,
  },
});
