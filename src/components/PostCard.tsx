import { Image } from 'expo-image';
import {
  Archive,
  ArchiveRestore,
  ArrowUpRight,
  Check,
  Maximize2,
  MoreHorizontal,
  RefreshCw,
  Star,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Polygon } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { TagPill } from '@/src/components/TagPill';
import { formatRelativeTimeZh } from '@/src/services/threadsUrl';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { SavedPost } from '@/src/types/models';
import {
  cleanAuthorDisplayName,
  getAuthorMonogram,
} from '@/src/utils/authorDisplay';
import { triggerSelectionHaptic } from '@/src/utils/haptics';
import { sanitizePostText } from '@/src/utils/postText';

interface PostCardProps {
  post: SavedPost;
  highlightQuery?: string;
  selectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (post: SavedPost) => void;
  onPressCard: (post: SavedPost) => void;
  onLongPressCard: (post: SavedPost) => void;
  onToggleStar: (post: SavedPost) => void;
  onToggleArchive: (post: SavedPost) => void;
  onPressAuthor: (handle: string) => void;
  onPressTag: (tagId: string) => void;
  onPressQuickTag?: (post: SavedPost) => void;
  onPressThumbnail?: (post: SavedPost) => void;
  onRetryParse: (postId: string) => void;
}

const SWIPE_THRESHOLD = 78;
const SWIPE_FLICK_MIN_DIST = 36;
const SWIPE_FLICK_VELOCITY = 550;
const SWIPE_OVERSHOOT_MAX = 44;
const autoRetriedThumbPostIds = new Set<string>();

function PendingPreviewSkeleton() {
  const { colors, fonts, radii } = useEditorialTheme();
  const pulse = useSharedValue(0.45);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(0.95, { duration: 760, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.45, { duration: 760, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    return () => {
      cancelAnimation(pulse);
    };
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  return (
    <View
      style={[
        styles.skeletonWrap,
        {
          backgroundColor: colors.bgSurface,
          borderColor: colors.borderSubtle,
          borderRadius: radii.md,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.skeletonLineWide,
          { backgroundColor: colors.borderStrong, borderRadius: radii.pill },
          pulseStyle,
        ]}
      />
      <Animated.View
        style={[
          styles.skeletonLineMid,
          { backgroundColor: colors.borderSubtle, borderRadius: radii.pill },
          pulseStyle,
        ]}
      />
      <Text
        style={[
          styles.skeletonCaption,
          { color: colors.textMuted, fontFamily: fonts.sansRegular },
        ]}
      >
        載入貼文預覽中…
      </Text>
    </View>
  );
}

function renderHighlightedText(
  text: string,
  query: string | undefined,
  highlightBg: string,
  highlightColor: string
): React.ReactNode {
  const raw = (query ?? '').trim();
  if (!raw || !text) return text;

  const tokens = raw
    .split(/\s+/)
    .map((t) => t.replace(/^[#@]+/, '').trim())
    .filter((t) => t.length > 0);
  if (tokens.length === 0) return text;

  const escaped = tokens
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .sort((a, b) => b.length - a.length);
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  const lowerTokens = new Set(tokens.map((t) => t.toLowerCase()));
  return parts.map((part, idx) =>
    lowerTokens.has(part.toLowerCase()) ? (
      <Text
        key={idx}
        style={{
          backgroundColor: highlightBg,
          color: highlightColor,
          fontWeight: '700',
        }}
      >
        {part}
      </Text>
    ) : (
      part
    )
  );
}

export const PostCard = React.memo(function PostCard({
  post,
  highlightQuery,
  selectionMode = false,
  isSelected = false,
  onToggleSelect,
  onPressCard,
  onLongPressCard,
  onToggleStar,
  onToggleArchive,
  onPressAuthor,
  onPressTag,
  onPressQuickTag,
  onPressThumbnail,
  onRetryParse,
}: PostCardProps) {
  const { colors, fonts, radii, cardShadow } = useEditorialTheme();
  const [expanded, setExpanded] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  useEffect(() => {
    setThumbFailed(false);
  }, [post.thumbnailUrl]);

  const translateX = useSharedValue(0);
  const crossedThreshold = useSharedValue(false);
  const starScale = useSharedValue(1);
  const ribbonDrop = useSharedValue(post.isStarred ? 0 : -22);
  const prevStarredRef = React.useRef(post.isStarred);

  useEffect(() => {
    setExpanded(false);
    translateX.value = 0;
    crossedThreshold.value = false;
  }, [crossedThreshold, post.id, translateX]);

  useEffect(() => {
    if (post.isStarred !== prevStarredRef.current) {
      prevStarredRef.current = post.isStarred;
      if (post.isStarred) {
        ribbonDrop.value = -22;
        ribbonDrop.value = withSpring(0, {
          duration: 320,
          dampingRatio: 0.82,
          reduceMotion: ReduceMotion.System,
        });
        starScale.value = withSequence(
          withSpring(1.28, {
            duration: 180,
            dampingRatio: 0.72,
            reduceMotion: ReduceMotion.System,
          }),
          withSpring(1, {
            duration: 240,
            dampingRatio: 0.88,
            reduceMotion: ReduceMotion.System,
          })
        );
      } else {
        ribbonDrop.value = withTiming(-22, {
          duration: 140,
          reduceMotion: ReduceMotion.System,
        });
        starScale.value = withSequence(
          withTiming(0.86, { duration: 80, reduceMotion: ReduceMotion.System }),
          withSpring(1, {
            duration: 240,
            dampingRatio: 0.88,
            reduceMotion: ReduceMotion.System,
          })
        );
      }
    } else {
      ribbonDrop.value = post.isStarred ? 0 : -22;
    }
  }, [post.isStarred, ribbonDrop, starScale]);

  const starAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: starScale.value }],
  }));

  const ribbonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: ribbonDrop.value }],
  }));

  const handleRightTrigger = () => {
    onToggleStar(post);
  };

  const handleLeftTrigger = () => {
    onToggleArchive(post);
  };

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(Platform.OS !== 'web' && !selectionMode)
        .activeOffsetX([-18, 18])
        .failOffsetY([-12, 12])
        .onBegin(() => {
          crossedThreshold.value = false;
        })
        .onUpdate((event) => {
          const rawX = event.translationX;
          const absX = Math.abs(rawX);
          const sign = rawX < 0 ? -1 : 1;
          // Linear travel up to threshold, soft rubber-band resistance beyond it
          const resisted =
            absX <= SWIPE_THRESHOLD
              ? rawX
              : sign *
                (SWIPE_THRESHOLD +
                  Math.min(SWIPE_OVERSHOOT_MAX, (absX - SWIPE_THRESHOLD) * 0.28));
          translateX.value = resisted;

          // Single tactile detent haptic the exact frame finger crosses threshold
          const isOver = absX >= SWIPE_THRESHOLD;
          if (isOver && !crossedThreshold.value) {
            crossedThreshold.value = true;
            scheduleOnRN(triggerSelectionHaptic);
          } else if (!isOver && crossedThreshold.value) {
            crossedThreshold.value = false;
          }
        })
        .onEnd((event) => {
          const x = translateX.value;
          const vx = event.velocityX;
          const triggeredRight =
            x >= SWIPE_THRESHOLD ||
            (x >= SWIPE_FLICK_MIN_DIST && vx >= SWIPE_FLICK_VELOCITY);
          const triggeredLeft =
            x <= -SWIPE_THRESHOLD ||
            (x <= -SWIPE_FLICK_MIN_DIST && vx <= -SWIPE_FLICK_VELOCITY);

          if (triggeredRight) {
            scheduleOnRN(handleRightTrigger);
          } else if (triggeredLeft) {
            scheduleOnRN(handleLeftTrigger);
          }
          crossedThreshold.value = false;
          translateX.value = withSpring(0, {
            duration: 320,
            dampingRatio: 0.85,
            velocity: vx,
            reduceMotion: ReduceMotion.System,
          });
        })
        .onFinalize(() => {
          crossedThreshold.value = false;
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [post.id, post.isStarred, post.status, selectionMode]
  );

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const leftRevealStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [12, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    ),
  }));

  const rightRevealStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, -12],
      [1, 0],
      Extrapolation.CLAMP
    ),
  }));

  const displayContent = useMemo(
    () => sanitizePostText(post.contentText),
    [post.contentText]
  );
  const isLongText = displayContent.length > 140 || displayContent.split('\n').length > 4;
  const relativeTime = formatRelativeTimeZh(post.createdAt);
  const isArchived = post.status === 'archived';
  const cleanName = cleanAuthorDisplayName(post.authorName, post.authorHandle);
  const monogram = getAuthorMonogram(post.authorName, post.authorHandle);

  const cardBody = (
    <Animated.View style={cardAnimatedStyle}>
      <Pressable
        onPress={() => {
          if (selectionMode && onToggleSelect) {
            onToggleSelect(post);
            return;
          }
          onPressCard(post);
        }}
        onLongPress={() => {
          if (selectionMode && onToggleSelect) {
            onToggleSelect(post);
            return;
          }
          onLongPressCard(post);
        }}
        delayLongPress={280}
        pressRetentionOffset={16}
        accessibilityRole={selectionMode ? 'checkbox' : 'button'}
        accessibilityState={selectionMode ? { checked: isSelected } : undefined}
        accessibilityLabel={
          selectionMode
            ? `${isSelected ? '取消勾選' : '勾選'} @${post.authorHandle} 的貼文`
            : `開啟 @${post.authorHandle} 的 Threads 貼文`
        }
        accessibilityHint={selectionMode ? '輕點可切換批次整理選取狀態' : '長按可編輯標籤與筆記'}
        style={({ pressed }) => [
          styles.card,
          cardShadow,
          {
            backgroundColor: selectionMode && isSelected ? colors.accentSoft : colors.bgCard,
            borderColor: selectionMode && isSelected ? colors.accent : colors.borderSubtle,
            borderBottomColor: selectionMode && isSelected ? colors.accent : colors.borderStrong,
            borderRadius: radii.lg,
            opacity: pressed ? 0.95 : 1,
            transform: [{ scale: pressed ? 0.992 : 1 }],
          },
        ]}
      >
        {/* Signature brand miniature bookmark ribbon for starred posts (spring drop-in) */}
        {post.isStarred ? (
          <Animated.View
            style={[styles.ribbonBadge, ribbonAnimatedStyle]}
            pointerEvents="none"
          >
            <Svg width={13} height={20} viewBox="0 0 13 20">
              <Polygon points="0,0 13,0 13,20 6.5,15.2 0,20" fill={colors.accent} />
            </Svg>
          </Animated.View>
        ) : null}

        {/* Top editorial hairline header */}
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => onPressAuthor(post.authorHandle)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`篩選作者 @${post.authorHandle}`}
            style={styles.authorCluster}
          >
            {post.authorAvatarUrl ? (
              <Image
                source={{ uri: post.authorAvatarUrl }}
                style={[styles.avatar, { backgroundColor: colors.bgSurface }]}
                contentFit="cover"
                transition={180}
              />
            ) : (
              <View
                style={[
                  styles.avatarFallback,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.monogram,
                    { color: colors.accent, fontFamily: fonts.serifBold, fontWeight: '700' },
                  ]}
                >
                  {monogram}
                </Text>
              </View>
            )}

            <View style={styles.authorTextWrap}>
              <Text
                numberOfLines={1}
                style={[
                  styles.authorName,
                  { color: colors.textPrimary, fontFamily: fonts.sansBold, fontWeight: '700' },
                ]}
              >
                {renderHighlightedText(
                  cleanName || `@${post.authorHandle}`,
                  highlightQuery,
                  colors.accentSoft,
                  colors.accent
                )}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.authorHandle,
                  { color: colors.textMuted, fontFamily: fonts.sansRegular },
                ]}
              >
                @{post.authorHandle} · {relativeTime}
              </Text>
            </View>
          </Pressable>

          <View style={styles.headerActions}>
            {selectionMode ? (
              <View
                style={[
                  styles.selectCheckCircle,
                  {
                    backgroundColor: isSelected ? colors.accent : colors.bgCard,
                    borderColor: isSelected ? colors.accent : colors.borderStrong,
                  },
                ]}
              >
                {isSelected ? (
                  <Check size={14} color={colors.textOnAccent} strokeWidth={2.8} />
                ) : null}
              </View>
            ) : (
              <>
                <Pressable
                  onPress={() => onToggleStar(post)}
                  hitSlop={10}
                  style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.6 }]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: post.isStarred }}
                  accessibilityLabel={post.isStarred ? '取消精選' : '加入精選'}
                >
                  <Animated.View style={starAnimatedStyle}>
                    <Star
                      size={16}
                      color={post.isStarred ? colors.star : colors.textMuted}
                      fill={post.isStarred ? colors.star : 'transparent'}
                      strokeWidth={1.8}
                    />
                  </Animated.View>
                </Pressable>

                {Platform.OS === 'web' ? (
                  <Pressable
                    onPress={() => onToggleArchive(post)}
                    hitSlop={10}
                    style={({ pressed }) => [
                      styles.iconBtn,
                      isArchived && {
                        backgroundColor: colors.sageSoft,
                        borderRadius: radii.pill,
                      },
                      pressed && { opacity: 0.6 },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isArchived }}
                    accessibilityLabel={isArchived ? '放回待整理' : '一鍵歸檔'}
                  >
                    {isArchived ? (
                      <ArchiveRestore size={15} color={colors.sage} strokeWidth={1.9} />
                    ) : (
                      <Archive size={15} color={colors.textMuted} strokeWidth={1.9} />
                    )}
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={() => onLongPressCard(post)}
                  hitSlop={10}
                  style={({ pressed }) => [
                    styles.iconBtn,
                    {
                      backgroundColor: colors.bgSurface,
                      borderRadius: radii.pill,
                    },
                    pressed && { opacity: 0.6 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="編輯標籤與筆記"
                >
                  <MoreHorizontal size={16} color={colors.textSecondary} />
                </Pressable>
              </>
            )}
          </View>
        </View>

        {/* Body excerpt */}
        {displayContent ? (
          <View style={styles.bodyWrap}>
            <Text
              numberOfLines={expanded ? undefined : 5}
              style={[
                styles.bodyText,
                { color: colors.textPrimary, fontFamily: fonts.sansRegular },
              ]}
            >
              {renderHighlightedText(
                displayContent,
                highlightQuery,
                colors.accentSoft,
                colors.accent
              )}
            </Text>
            {isLongText ? (
              <Pressable
                onPress={() => setExpanded((prev) => !prev)}
                hitSlop={8}
                style={styles.expandBtn}
              >
                <Text
                  style={[
                    styles.expandText,
                    { color: colors.accent, fontFamily: fonts.sansMedium },
                  ]}
                >
                  {expanded ? '收合' : '展開全文'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : post.parseStatus === 'pending' ? (
          <PendingPreviewSkeleton />
        ) : (
          <View
            style={[
              styles.fallbackBox,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderSubtle,
                borderRadius: radii.md,
              },
            ]}
          >
            <Text
              numberOfLines={2}
              style={[
                styles.fallbackText,
                { color: colors.textSecondary, fontFamily: fonts.sansRegular },
              ]}
            >
              暫時讀不到貼文內容 · 點卡片開原文，或手動補記
            </Text>
            <View style={styles.fallbackActions}>
              <Pressable
                onPress={() => onRetryParse(post.id)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="重新擷取貼文預覽"
                style={[
                  styles.retryBtn,
                  { backgroundColor: colors.bgCard, borderRadius: radii.pill },
                ]}
              >
                <RefreshCw size={12} color={colors.accent} />
                <Text
                  style={[
                    styles.retryText,
                    { color: colors.accent, fontFamily: fonts.sansMedium },
                  ]}
                >
                  重新擷取
                </Text>
              </Pressable>
              <Pressable
                onPress={() => onLongPressCard(post)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="手動補記貼文字句"
                style={[
                  styles.retryBtn,
                  { backgroundColor: colors.bgCard, borderRadius: radii.pill },
                ]}
              >
                <Text
                  style={[
                    styles.retryText,
                    { color: colors.textPrimary, fontFamily: fonts.sansMedium },
                  ]}
                >
                  手動補記
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Cover thumbnail (tap to view full uncropped image in Lightbox; gracefully handles expired Meta CDN URLs) */}
        {post.thumbnailUrl ? (
          thumbFailed ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                setThumbFailed(false);
                onRetryParse(post.id);
              }}
              accessibilityRole="button"
              accessibilityLabel="重新載入已過期的貼文縮圖"
              style={({ pressed }) => [
                styles.thumbExpiredBar,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                  borderRadius: radii.md,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <RefreshCw size={12} color={colors.textMuted} />
              <Text
                style={[
                  styles.thumbExpiredText,
                  { color: colors.textMuted, fontFamily: fonts.sansRegular },
                ]}
              >
                縮圖連結已過期 · 點此重新載入
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                if (selectionMode && onToggleSelect) {
                  onToggleSelect(post);
                  return;
                }
                if (onPressThumbnail) {
                  onPressThumbnail(post);
                  return;
                }
                onPressCard(post);
              }}
              accessibilityRole="button"
              accessibilityLabel="放大檢視完整原圖"
              style={({ pressed }) => [
                styles.thumbWrap,
                {
                  borderColor: colors.borderSubtle,
                  borderRadius: radii.md,
                  backgroundColor: colors.bgSurface,
                  opacity: pressed ? 0.92 : 1,
                },
              ]}
            >
              <Image
                source={{ uri: post.thumbnailUrl }}
                style={styles.thumbImage}
                contentFit="cover"
                transition={220}
                onError={() => {
                  setThumbFailed(true);
                  if (!autoRetriedThumbPostIds.has(post.id)) {
                    autoRetriedThumbPostIds.add(post.id);
                    onRetryParse(post.id);
                  }
                }}
              />
              {!selectionMode ? (
                <View style={styles.thumbZoomHint} pointerEvents="none">
                  <Maximize2 size={11.5} color="#FAF7F2" strokeWidth={2.2} />
                </View>
              ) : null}
            </Pressable>
          )
        ) : null}

        {/* Editorial pull-quote personal note */}
        {post.note.trim().length > 0 ? (
          <View
            style={[
              styles.noteBlock,
              {
                backgroundColor: colors.bgSurface,
                borderLeftColor: colors.accent,
                borderRadius: radii.sm,
              },
            ]}
          >
            <Text
              numberOfLines={3}
              style={[
                styles.noteText,
                { color: colors.textSecondary, fontFamily: fonts.serifRegular },
              ]}
            >
              {renderHighlightedText(
                post.note.trim(),
                highlightQuery,
                colors.accentSoft,
                colors.accent
              )}
            </Text>
          </View>
        ) : null}

        {/* Footer tags + subtle external indicator */}
        <View style={styles.footerRow}>
          <View style={styles.tagWrap}>
            {post.tags.map((tag) => (
              <TagPill
                key={tag.id}
                label={tag.name}
                colorKey={tag.colorKey}
                compact
                onPress={
                  selectionMode
                    ? undefined
                    : () => onPressTag(tag.id)
                }
              />
            ))}
            {post.tags.length === 0 && !selectionMode ? (
              <>
                <TagPill
                  label="標籤"
                  prefix="+ "
                  dashed
                  compact
                  onPress={() =>
                    onPressQuickTag ? onPressQuickTag(post) : onLongPressCard(post)
                  }
                />
                {post.suggestedHashtags.length > 0 ? (
                  <TagPill
                    label={`+${post.suggestedHashtags[0]}`}
                    prefix=""
                    dashed
                    compact
                    onPress={() =>
                      onPressQuickTag ? onPressQuickTag(post) : onLongPressCard(post)
                    }
                  />
                ) : null}
              </>
            ) : null}
          </View>

          <View
            style={[
              styles.openHint,
              {
                backgroundColor: colors.bgSurface,
                borderRadius: radii.pill,
              },
            ]}
          >
            <ArrowUpRight size={13.5} color={colors.textMuted} strokeWidth={2} />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );

  return (
    <View style={styles.outerWrap}>
      {/* Swipe action underlays (native swipe feedback) */}
      {Platform.OS !== 'web' ? (
        <View style={[styles.underlayRow, { borderRadius: radii.lg }]}>
          <Animated.View
            style={[
              styles.underlayLeft,
              leftRevealStyle,
              { backgroundColor: colors.starSoft, borderRadius: radii.lg },
            ]}
          >
            <Star size={20} color={colors.star} fill={colors.star} />
            <Text
              style={[
                styles.underlayLabel,
                { color: colors.star, fontFamily: fonts.sansBold, fontWeight: '700' },
              ]}
            >
              {post.isStarred ? '取消精選' : '精選'}
            </Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.underlayRight,
              rightRevealStyle,
              { backgroundColor: colors.sageSoft, borderRadius: radii.lg },
            ]}
          >
            {isArchived ? (
              <ArchiveRestore size={20} color={colors.sage} />
            ) : (
              <Archive size={20} color={colors.sage} />
            )}
            <Text
              style={[
                styles.underlayLabel,
                { color: colors.sage, fontFamily: fonts.sansBold, fontWeight: '700' },
              ]}
            >
              {isArchived ? '還原' : '歸檔'}
            </Text>
          </Animated.View>
        </View>
      ) : null}

      <GestureDetector gesture={panGesture}>{cardBody}</GestureDetector>
    </View>
  );
});

const styles = StyleSheet.create({
  outerWrap: {
    marginHorizontal: 16,
    marginBottom: 15,
    position: 'relative',
  },
  underlayRow: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  underlayLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 22,
    gap: 8,
    width: '50%',
  },
  underlayRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 22,
    gap: 8,
    width: '50%',
  },
  underlayLabel: {
    fontSize: 13,
  },
  card: {
    paddingHorizontal: 18,
    paddingTop: 17,
    paddingBottom: 16,
    borderWidth: 1,
    borderBottomWidth: 1.5,
    borderCurve: 'continuous',
    gap: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  ribbonBadge: {
    position: 'absolute',
    top: -1,
    right: 26,
    zIndex: 5,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  authorCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 99,
  },
  avatarFallback: {
    width: 36,
    height: 36,
    borderRadius: 99,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogram: {
    fontSize: 15,
  },
  authorTextWrap: {
    flex: 1,
    gap: 1,
  },
  authorTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorName: {
    fontSize: 14.5,
    flexShrink: 1,
  },
  authorHandle: {
    fontSize: 12,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectCheckCircle: {
    width: 24,
    height: 24,
    borderRadius: 99,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyWrap: {
    gap: 4,
  },
  bodyText: {
    fontSize: 15,
    lineHeight: 24,
    letterSpacing: 0.2,
  },
  expandBtn: {
    alignSelf: 'flex-start',
    paddingTop: 2,
  },
  expandText: {
    fontSize: 13,
  },
  skeletonWrap: {
    paddingVertical: 12,
    paddingHorizontal: 13,
    borderWidth: 1,
    gap: 8,
  },
  skeletonLineWide: {
    height: 11,
    width: '86%',
  },
  skeletonLineMid: {
    height: 11,
    width: '58%',
  },
  skeletonCaption: {
    fontSize: 11.5,
    marginTop: 2,
  },
  fallbackBox: {
    padding: 12,
    borderWidth: 1,
    gap: 8,
  },
  fallbackActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  fallbackText: {
    fontSize: 13,
    lineHeight: 19,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  retryText: {
    fontSize: 12,
  },
  thumbWrap: {
    overflow: 'hidden',
    borderWidth: 1,
    borderCurve: 'continuous',
    width: '100%',
    aspectRatio: 16 / 9,
    maxHeight: 196,
    position: 'relative',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  thumbZoomHint: {
    position: 'absolute',
    right: 9,
    bottom: 9,
    width: 24,
    height: 24,
    borderRadius: 99,
    backgroundColor: 'rgba(20, 18, 16, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbExpiredBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  thumbExpiredText: {
    fontSize: 12,
  },
  noteBlock: {
    borderLeftWidth: 3,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  noteText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 2,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  openHint: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.78,
  },
});
