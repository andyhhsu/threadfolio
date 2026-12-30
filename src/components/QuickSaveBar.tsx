import { Check, NotebookPen, Sparkles, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { TagPill } from '@/src/components/TagPill';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { SavedPost, TagWithCount } from '@/src/types/models';

interface QuickSaveBarProps {
  post: SavedPost | null;
  notice: string | null;
  allTags: TagWithCount[];
  onToggleExistingTag: (postId: string, tagId: string) => void;
  onAttachSuggestedTag: (postId: string, hashtag: string) => void;
  onOpenNoteEditor: (post: SavedPost) => void;
  onDismiss: () => void;
}

const INITIAL_AUTO_DISMISS_MS = 5000;
const AFTER_TAG_DISMISS_MS = 2200;

export function QuickSaveBar({
  post,
  notice,
  allTags,
  onToggleExistingTag,
  onAttachSuggestedTag,
  onOpenNoteEditor,
  onDismiss,
}: QuickSaveBarProps) {
  const { colors, fonts, radii, floatingShadow } = useEditorialTheme();
  const [hasTagged, setHasTagged] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progress = useSharedValue(1);

  const scheduleDismiss = (durationMs: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    progress.value = 1;
    progress.value = withTiming(0, {
      duration: durationMs,
      easing: Easing.linear,
    });
    timerRef.current = setTimeout(() => {
      onDismiss();
    }, durationMs);
  };

  // Reset 5s countdown whenever a new post enters the quick-save bar
  useEffect(() => {
    setHasTagged(false);
    if (timerRef.current) clearTimeout(timerRef.current);

    if (!post) return;

    scheduleDismiss(INITIAL_AUTO_DISMISS_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // Only reset timer when post ID changes, not when tags update on the same post
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post?.id]);

  const extendWhileBrowsing = () => {
    if (hasTagged) return;
    scheduleDismiss(INITIAL_AUTO_DISMISS_MS);
  };

  const handleTaggedAction = () => {
    setHasTagged(true);
    scheduleDismiss(AFTER_TAG_DISMISS_MS);
  };

  const progressStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.value }],
  }));

  if (!post) return null;

  const attachedTagIds = new Set(post.tags.map((t) => t.id));
  const attachedTagNamesLower = new Set(post.tags.map((t) => t.name.toLowerCase()));
  const existingTagNamesLower = new Set(allTags.map((t) => t.name.toLowerCase()));

  // Suggested hashtags extracted from post that aren't yet created/attached
  const freshSuggestions = post.suggestedHashtags.filter(
    (h) => !attachedTagNamesLower.has(h.toLowerCase()) && !existingTagNamesLower.has(h.toLowerCase())
  );

  const quickTags = allTags.slice(0, 8);
  const hasMoreTags = allTags.length > quickTags.length;

  return (
    <Animated.View
      entering={SlideInDown.springify().damping(20).stiffness(220)}
      exiting={SlideOutDown.duration(200)}
      style={styles.outer}
    >
      <View
        style={[
          styles.sheet,
          floatingShadow,
          {
            backgroundColor: colors.bgElevated,
            borderColor: colors.borderStrong,
            borderRadius: radii.lg,
          },
        ]}
      >
        {/* Top thin progress hairline */}
        <View style={[styles.progressTrack, { backgroundColor: colors.bgSurface }]}>
          <Animated.View
            style={[
              styles.progressFill,
              progressStyle,
              {
                backgroundColor: hasTagged ? colors.sage : colors.accent,
                transformOrigin: 'left',
              },
            ]}
          />
        </View>

        <View style={styles.topRow}>
          <View style={styles.statusLeft}>
            <View
              style={[
                styles.checkDot,
                { backgroundColor: colors.sageSoft, borderRadius: radii.pill },
              ]}
            >
              <Check size={13} color={colors.sage} strokeWidth={2.6} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={[
                  styles.statusTitle,
                  { color: colors.textPrimary, fontFamily: fonts.sansBold, fontWeight: '700' },
                ]}
              >
                {notice || '已收入待整理'}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.statusSub,
                  { color: colors.textMuted, fontFamily: fonts.sansRegular },
                ]}
              >
                @{post.authorHandle} · {hasTagged ? '收納完成，即將收起' : '輕點標籤即自動歸入書庫'}
              </Text>
            </View>
          </View>

          <View style={styles.topActions}>
            <Pressable
              onPress={() => {
                onDismiss();
                onOpenNoteEditor(post);
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="為剛收藏的貼文新增筆記"
              style={({ pressed }) => [
                styles.noteBtn,
                {
                  backgroundColor: colors.accentSoft,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <NotebookPen size={13} color={colors.accent} />
              <Text
                style={[
                  styles.noteBtnText,
                  { color: colors.accent, fontFamily: fonts.sansMedium },
                ]}
              >
                筆記
              </Text>
            </Pressable>

            <Pressable
              onPress={onDismiss}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="關閉快選列"
              style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.6 }]}
            >
              <X size={16} color={colors.textMuted} />
            </Pressable>
          </View>
        </View>

        {/* Horizontal 1-tap tag quick selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
          onTouchStart={extendWhileBrowsing}
          onScrollBeginDrag={extendWhileBrowsing}
        >
          {freshSuggestions.map((hashtag) => (
            <Pressable
              key={`sug-${hashtag}`}
              onPress={() => {
                handleTaggedAction();
                onAttachSuggestedTag(post.id, hashtag);
              }}
              style={({ pressed }) => [
                styles.suggestedChip,
                {
                  backgroundColor: colors.accentSoft,
                  borderColor: colors.accent,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Sparkles size={11} color={colors.accent} />
              <Text
                style={[
                  styles.suggestedText,
                  { color: colors.accent, fontFamily: fonts.sansMedium },
                ]}
              >
                +{hashtag}
              </Text>
            </Pressable>
          ))}

          {quickTags.map((tag) => {
            const isSelected = attachedTagIds.has(tag.id);
            return (
              <TagPill
                key={tag.id}
                label={tag.name}
                colorKey={tag.colorKey}
                selected={isSelected}
                compact
                onPress={() => {
                  handleTaggedAction();
                  onToggleExistingTag(post.id, tag.id);
                }}
              />
            );
          })}

          {quickTags.length > 0 ? (
            <Pressable
              onPress={() => {
                onDismiss();
                onOpenNoteEditor(post);
              }}
              accessibilityRole="button"
              accessibilityLabel="開啟完整標籤與筆記選單"
              style={({ pressed }) => [
                styles.emptyChip,
                {
                  borderColor: colors.borderStrong,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.emptyChipText,
                  { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                ]}
              >
                {hasMoreTags ? `+ 更多標籤（${allTags.length}）` : '+ 新標籤'}
              </Text>
            </Pressable>
          ) : null}

          {freshSuggestions.length === 0 && quickTags.length === 0 ? (
            <Pressable
              onPress={() => {
                onDismiss();
                onOpenNoteEditor(post);
              }}
              style={[
                styles.emptyChip,
                {
                  borderColor: colors.borderStrong,
                  borderRadius: radii.pill,
                },
              ]}
            >
              <Text
                style={[
                  styles.emptyChipText,
                  { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                ]}
              >
                + 新增第一個標籤
              </Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    zIndex: 70,
  },
  sheet: {
    borderWidth: 1,
    overflow: 'hidden',
    paddingBottom: 12,
  },
  progressTrack: {
    height: 3,
    width: '100%',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    width: '100%',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 11,
    paddingBottom: 8,
    gap: 8,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flex: 1,
  },
  checkDot: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusTitle: {
    fontSize: 13.5,
  },
  statusSub: {
    fontSize: 11.5,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  noteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  noteBtnText: {
    fontSize: 12,
  },
  closeBtn: {
    padding: 4,
  },
  chipsRow: {
    paddingHorizontal: 14,
    gap: 7,
    alignItems: 'center',
  },
  suggestedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  suggestedText: {
    fontSize: 12,
  },
  emptyChip: {
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  emptyChipText: {
    fontSize: 12,
  },
});
