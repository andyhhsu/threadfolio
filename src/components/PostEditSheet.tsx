import * as Clipboard from 'expo-clipboard';
import {
  Archive,
  ArchiveRestore,
  Copy,
  ExternalLink,
  FileText,
  Plus,
  RefreshCw,
  Share2,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { TagPill } from '@/src/components/TagPill';
import { openThreadsPost } from '@/src/services/openThreads';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { SavedPost, TagColorKey, TagWithCount } from '@/src/types/models';
import { cleanAuthorDisplayName } from '@/src/utils/authorDisplay';
import { triggerLightHaptic } from '@/src/utils/haptics';
import { sanitizePostText } from '@/src/utils/postText';

interface PostEditSheetProps {
  post: SavedPost | null;
  allTags: TagWithCount[];
  onClose: () => void;
  onToggleTag: (postId: string, tagId: string) => Promise<void>;
  onCreateAndAttachTag: (
    postId: string,
    tagName: string,
    colorKey?: TagColorKey
  ) => Promise<void>;
  onSaveNote: (postId: string, note: string) => Promise<void>;
  onSaveContent: (postId: string, content: string) => Promise<void>;
  onToggleStar: (postId: string) => Promise<void>;
  onToggleArchive: (post: SavedPost) => Promise<void>;
  onRefetchMetadata: (postId: string) => Promise<void>;
  onDeletePost: (postId: string) => Promise<void>;
  onCopiedLink: (message?: string) => void;
  onShareQuoteCard?: (post: SavedPost) => void;
}

export function PostEditSheet({
  post,
  allTags,
  onClose,
  onToggleTag,
  onCreateAndAttachTag,
  onSaveNote,
  onSaveContent,
  onToggleStar,
  onToggleArchive,
  onRefetchMetadata,
  onDeletePost,
  onCopiedLink,
  onShareQuoteCard,
}: PostEditSheetProps) {
  const { colors, fonts, radii } = useEditorialTheme();
  const insets = useSafeAreaInsets();
  const [noteDraft, setNoteDraft] = useState('');
  const [contentDraft, setContentDraft] = useState('');
  const [editingExcerpt, setEditingExcerpt] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [isRefetching, setIsRefetching] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const sheetTranslateY = useSharedValue(0);

  useEffect(() => {
    if (!post) return;
    sheetTranslateY.value = 0;
    const cleaned = sanitizePostText(post.contentText);
    setNoteDraft(post.note);
    setContentDraft(cleaned);
    setEditingExcerpt(cleaned.length === 0);
    setNewTagInput('');
    setConfirmingDelete(false);
  }, [post?.id, sheetTranslateY]);

  // Keep draft synced when a background or manual metadata refetch populates contentText
  useEffect(() => {
    if (!post) return;
    const cleaned = sanitizePostText(post.contentText);
    if (cleaned && !contentDraft.trim()) {
      setContentDraft(cleaned);
    }
  }, [post?.contentText]);

  const handleSaveAndClose = useCallback(async () => {
    if (!post) return;
    if (noteDraft !== post.note) {
      await onSaveNote(post.id, noteDraft);
    }
    if (editingExcerpt && contentDraft !== post.contentText) {
      await onSaveContent(post.id, contentDraft);
    }
    onClose();
  }, [contentDraft, editingExcerpt, noteDraft, onClose, onSaveContent, onSaveNote, post]);

  const handleDragDismiss = useCallback(() => {
    triggerLightHaptic();
    void handleSaveAndClose();
  }, [handleSaveAndClose]);

  const sheetDragGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(Platform.OS !== 'web')
        .activeOffsetY([8, 8])
        .failOffsetX([-20, 20])
        .onUpdate((event) => {
          const y = event.translationY;
          sheetTranslateY.value = y >= 0 ? y : y * 0.14;
        })
        .onEnd((event) => {
          const y = sheetTranslateY.value;
          const vy = event.velocityY;
          if (y > 96 || (y > 28 && vy > 650)) {
            sheetTranslateY.value = withTiming(
              420,
              {
                duration: 180,
                easing: Easing.bezier(0.23, 1, 0.32, 1),
                reduceMotion: ReduceMotion.System,
              },
              () => {
                scheduleOnRN(handleDragDismiss);
              }
            );
          } else {
            sheetTranslateY.value = withSpring(0, {
              duration: 280,
              dampingRatio: 0.88,
              velocity: vy,
              reduceMotion: ReduceMotion.System,
            });
          }
        }),
    [handleDragDismiss, sheetTranslateY]
  );

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  if (!post) return null;

  const attachedIds = new Set(post.tags.map((t) => t.id));
  const attachedLower = new Set(post.tags.map((t) => t.name.toLowerCase()));
  const unattachedSuggestions = post.suggestedHashtags.filter(
    (h) => !attachedLower.has(h.toLowerCase())
  );

  const handleAddTag = async () => {
    const cleaned = newTagInput.trim().replace(/^#+/, '');
    if (!cleaned) return;
    await onCreateAndAttachTag(post.id, cleaned);
    setNewTagInput('');
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(post.canonicalUrl);
    triggerLightHaptic();
    onCopiedLink('已複製 Threads 原文連結');
  };

  const handleCopyExcerpt = async () => {
    const cleanName = cleanAuthorDisplayName(post.authorName, post.authorHandle);
    const author = cleanName
      ? `${cleanName} (@${post.authorHandle})`
      : `@${post.authorHandle}`;
    const parts: string[] = [`【${author}】`];
    const body = sanitizePostText(editingExcerpt ? contentDraft : post.contentText);
    if (body) parts.push(body);
    const note = noteDraft.trim();
    if (note) parts.push(`\n筆記：${note}`);
    if (post.tags.length > 0) {
      parts.push(post.tags.map((t) => `#${t.name}`).join(' '));
    }
    parts.push(`\n原文：${post.canonicalUrl}`);

    await Clipboard.setStringAsync(parts.join('\n'));
    triggerLightHaptic();
    onCopiedLink('已複製整篇摘錄與筆記');
  };

  const handleRefetch = async () => {
    setIsRefetching(true);
    try {
      await onRefetchMetadata(post.id);
    } finally {
      setIsRefetching(false);
    }
  };

  const handlePasteExcerptFromClipboard = async () => {
    try {
      const clip = (await Clipboard.getStringAsync()).trim();
      if (!clip) {
        onCopiedLink('剪貼簿目前沒有文字內容');
        return;
      }
      setEditingExcerpt(true);
      setContentDraft(clip);
      await onSaveContent(post.id, clip);
      triggerLightHaptic();
      onCopiedLink('已貼上並儲存貼文摘錄');
    } catch {
      onCopiedLink('無法讀取剪貼簿，請直接手動貼上');
    }
  };

  const isArchived = post.status === 'archived';

  return (
    <Modal
      visible={Boolean(post)}
      transparent
      animationType="slide"
      onRequestClose={() => void handleSaveAndClose()}
    >
      <GestureHandlerRootView style={styles.modalRoot}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalRoot}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={() => void handleSaveAndClose()}
        />

        <Animated.View
          style={[
            styles.sheet,
            sheetAnimatedStyle,
            {
              backgroundColor: colors.bgCanvas,
              borderColor: colors.borderSubtle,
              borderTopLeftRadius: radii.xl,
              borderTopRightRadius: radii.xl,
              borderCurve: 'continuous',
              paddingBottom: Math.max(insets.bottom, 18) + 8,
            },
          ]}
        >
          {/* Draggable Handle & Title Area (swipe down to save & dismiss without fighting ScrollView) */}
          <GestureDetector gesture={sheetDragGesture}>
            <View>
              <View style={styles.handleWrap}>
                <View style={[styles.handle, { backgroundColor: colors.borderStrong }]} />
              </View>

              <View style={styles.sheetHeader}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.sheetTitle,
                      { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                    ]}
                  >
                    整理貼文
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.sheetSub,
                      { color: colors.textMuted, fontFamily: fonts.sansRegular },
                    ]}
                  >
                    {(() => {
                      const cleanName = cleanAuthorDisplayName(post.authorName, post.authorHandle);
                      return cleanName ? `${cleanName} · @${post.authorHandle}` : `@${post.authorHandle}`;
                    })()}
                  </Text>
                </View>

                <Pressable
                  onPress={() => void handleSaveAndClose()}
                  style={({ pressed }) => [
                    styles.doneBtn,
                    {
                      backgroundColor: colors.accent,
                      borderRadius: radii.pill,
                      opacity: pressed ? 0.84 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.doneBtnText,
                      { color: colors.textOnAccent, fontFamily: fonts.sansMedium },
                    ]}
                  >
                    完成
                  </Text>
                </Pressable>
              </View>
            </View>
          </GestureDetector>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollBody}
          >
            {/* Quick Action Strip */}
            <View style={styles.quickActionGrid}>
              <QuickActionButton
                icon={
                  <Star
                    size={16}
                    color={post.isStarred ? colors.star : colors.textSecondary}
                    fill={post.isStarred ? colors.star : 'transparent'}
                  />
                }
                label={post.isStarred ? '已精選' : '精選'}
                active={post.isStarred}
                onPress={() => void onToggleStar(post.id)}
              />
              <QuickActionButton
                icon={
                  isArchived ? (
                    <ArchiveRestore size={16} color={colors.sage} />
                  ) : (
                    <Archive size={16} color={colors.textSecondary} />
                  )
                }
                label={isArchived ? '放回待整理' : '歸檔'}
                active={isArchived}
                onPress={() => void onToggleArchive(post)}
              />
              {onShareQuoteCard ? (
                <QuickActionButton
                  icon={<Share2 size={16} color={colors.accent} />}
                  label="書摘卡"
                  onPress={async () => {
                    const updatedPost: SavedPost = {
                      ...post,
                      note: noteDraft,
                      contentText: editingExcerpt ? contentDraft : post.contentText,
                    };
                    await handleSaveAndClose();
                    onShareQuoteCard(updatedPost);
                  }}
                />
              ) : (
                <QuickActionButton
                  icon={<FileText size={16} color={colors.textSecondary} />}
                  label="複製摘錄"
                  onPress={() => void handleCopyExcerpt()}
                />
              )}
              <QuickActionButton
                icon={<ExternalLink size={16} color={colors.textSecondary} />}
                label="開原文"
                onPress={() => void openThreadsPost(post.canonicalUrl, 'threads_app')}
              />
            </View>

            {/* Suggested #Hashtags from post */}
            {unattachedSuggestions.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Sparkles size={14} color={colors.accent} />
                  <Text
                    style={[
                      styles.sectionLabel,
                      { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                    ]}
                  >
                    建議標籤
                  </Text>
                </View>
                <View style={styles.tagsFlow}>
                  {unattachedSuggestions.map((tagName) => (
                    <TagPill
                      key={tagName}
                      label={tagName}
                      prefix="+"
                      dashed
                      onPress={() => void onCreateAndAttachTag(post.id, tagName)}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {/* Tags Picker */}
            <View style={styles.section}>
              <Text
                style={[
                  styles.sectionLabel,
                  { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                ]}
              >
                標籤分類
              </Text>
              <View style={styles.tagsFlow}>
                {allTags.map((tag) => (
                  <TagPill
                    key={tag.id}
                    label={tag.name}
                    colorKey={tag.colorKey}
                    tone="editorial"
                    selected={attachedIds.has(tag.id)}
                    onPress={() => void onToggleTag(post.id, tag.id)}
                  />
                ))}
                {allTags.length === 0 ? (
                  <Text
                    style={[
                      styles.hintText,
                      { color: colors.textMuted, fontFamily: fonts.sansRegular },
                    ]}
                  >
                    尚無標籤，請於下方輸入建立。
                  </Text>
                ) : null}
              </View>

              {/* Inline create new tag */}
              <View
                style={[
                  styles.newTagRow,
                  {
                    backgroundColor: colors.bgCard,
                    borderColor: colors.borderSubtle,
                    borderRadius: radii.md,
                  },
                ]}
              >
                <TextInput
                  value={newTagInput}
                  onChangeText={setNewTagInput}
                  placeholder="新增標籤（如：台北咖啡、設計靈感）"
                  placeholderTextColor={colors.textMuted}
                  returnKeyType="done"
                  onSubmitEditing={() => void handleAddTag()}
                  style={[
                    styles.newTagInput,
                    { color: colors.textPrimary, fontFamily: fonts.sansRegular },
                  ]}
                />
                <Pressable
                  onPress={() => void handleAddTag()}
                  disabled={!newTagInput.trim()}
                  style={[
                    styles.addTagBtn,
                    {
                      backgroundColor: newTagInput.trim()
                        ? colors.accent
                        : colors.bgSurface,
                      borderRadius: radii.sm,
                    },
                  ]}
                >
                  <Plus
                    size={16}
                    color={newTagInput.trim() ? colors.textOnAccent : colors.textMuted}
                  />
                </Pressable>
              </View>
            </View>

            {/* Personal Note Editor */}
            <View style={styles.section}>
              <Text
                style={[
                  styles.sectionLabel,
                  { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                ]}
              >
                個人筆記
              </Text>
              <TextInput
                value={noteDraft}
                onChangeText={setNoteDraft}
                onBlur={() => {
                  if (noteDraft !== post.note) {
                    void onSaveNote(post.id, noteDraft);
                  }
                }}
                multiline
                textAlignVertical="top"
                placeholder="記錄重點、靈感或備忘…"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.noteInput,
                  {
                    backgroundColor: colors.bgCard,
                    borderColor: colors.borderSubtle,
                    borderRadius: radii.md,
                    color: colors.textPrimary,
                    fontFamily: fonts.serifRegular,
                  },
                ]}
              />
            </View>

            {/* Excerpt Maintenance (clean warm-paper pill strip) */}
            <View style={styles.section}>
              <Text
                style={[
                  styles.sectionLabel,
                  { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                ]}
              >
                原文與摘錄
              </Text>
              <View style={styles.excerptPillRow}>
                <Pressable
                  onPress={() => void handleCopy()}
                  style={({ pressed }) => [
                    styles.excerptPillBtn,
                    {
                      backgroundColor: colors.bgSurface,
                      borderRadius: radii.pill,
                      opacity: pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <Copy size={12.5} color={colors.textSecondary} />
                  <Text
                    style={[
                      styles.textLink,
                      { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                    ]}
                  >
                    複製連結
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => void handlePasteExcerptFromClipboard()}
                  style={({ pressed }) => [
                    styles.excerptPillBtn,
                    {
                      backgroundColor: colors.bgSurface,
                      borderRadius: radii.pill,
                      opacity: pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <FileText size={12.5} color={colors.textSecondary} />
                  <Text
                    style={[
                      styles.textLink,
                      { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                    ]}
                  >
                    貼上摘錄
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => void handleRefetch()}
                  disabled={isRefetching}
                  style={({ pressed }) => [
                    styles.excerptPillBtn,
                    {
                      backgroundColor: colors.accentSoft,
                      borderRadius: radii.pill,
                      opacity: pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <RefreshCw size={12.5} color={colors.accent} />
                  <Text
                    style={[
                      styles.textLink,
                      { color: colors.accent, fontFamily: fonts.sansMedium },
                    ]}
                  >
                    {isRefetching ? '擷取中…' : '重新擷取'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setEditingExcerpt((prev) => !prev)}
                  style={({ pressed }) => [
                    styles.excerptPillBtn,
                    {
                      backgroundColor: editingExcerpt ? colors.accentSoft : colors.bgSurface,
                      borderRadius: radii.pill,
                      opacity: pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.textLink,
                      {
                        color: editingExcerpt ? colors.accent : colors.textSecondary,
                        fontFamily: fonts.sansMedium,
                      },
                    ]}
                  >
                    {editingExcerpt ? '收合編修' : '手動編修'}
                  </Text>
                </Pressable>
              </View>

              {editingExcerpt ? (
                <TextInput
                  value={contentDraft}
                  onChangeText={setContentDraft}
                  multiline
                  textAlignVertical="top"
                  placeholder="手動貼上或編輯貼文摘錄…"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.noteInput,
                    {
                      backgroundColor: colors.bgCard,
                      borderColor: colors.borderSubtle,
                      borderRadius: radii.md,
                      color: colors.textPrimary,
                      fontFamily: fonts.sansRegular,
                    },
                  ]}
                />
              ) : null}
            </View>

            {/* Danger zone (2-tap confirm to prevent accidental deletion) */}
            <Pressable
              onPress={() => {
                if (!confirmingDelete) {
                  triggerLightHaptic();
                  setConfirmingDelete(true);
                  return;
                }
                void onDeletePost(post.id);
              }}
              style={({ pressed }) => [
                styles.deleteBtn,
                {
                  backgroundColor: confirmingDelete ? colors.danger : colors.dangerSoft,
                  borderRadius: radii.md,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Trash2 size={15} color={confirmingDelete ? colors.textOnAccent : colors.danger} />
              <Text
                style={[
                  styles.deleteText,
                  {
                    color: confirmingDelete ? colors.textOnAccent : colors.danger,
                    fontFamily: confirmingDelete ? fonts.sansBold : fonts.sansMedium,
                  },
                ]}
              >
                {confirmingDelete ? '再次點擊確認移除' : '移除這篇收藏'}
              </Text>
            </Pressable>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

function QuickActionButton({
  icon,
  label,
  active = false,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  const { colors, fonts, radii } = useEditorialTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.quickActionBtn,
        {
          backgroundColor: active ? colors.accentSoft : colors.bgCard,
          borderColor: active ? colors.accent : colors.borderSubtle,
          borderRadius: radii.md,
          opacity: pressed ? 0.78 : 1,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
      ]}
    >
      {icon}
      <Text
        style={[
          styles.quickActionLabel,
          { color: colors.textPrimary, fontFamily: fonts.sansMedium },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheet: {
    maxHeight: '86%',
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 28 : 18,
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 99,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 12,
  },
  sheetTitle: {
    fontSize: 19,
  },
  sheetSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  doneBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  doneBtnText: {
    fontSize: 13.5,
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 18,
  },
  quickActionGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  quickActionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderWidth: 1,
    gap: 5,
  },
  quickActionLabel: {
    fontSize: 12,
  },
  section: {
    gap: 9,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionLabel: {
    fontSize: 13,
  },
  tagsFlow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  hintText: {
    fontSize: 12.5,
  },
  newTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 5,
    gap: 8,
  },
  newTagInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 5,
  },
  addTagBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paletteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 2,
  },
  colorDotWrap: {
    width: 24,
    height: 24,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 99,
  },
  noteInput: {
    borderWidth: 1,
    padding: 12,
    minHeight: 88,
    fontSize: 14.5,
    lineHeight: 22,
  },
  excerptPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  excerptPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  textLink: {
    fontSize: 12.5,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    marginTop: 4,
  },
  deleteText: {
    fontSize: 13.5,
  },
});
