import { useRouter } from 'expo-router';
import {
  ChevronRight,
  Hash,
  Pencil,
  Plus,
  Trash2,
  UserRound,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { Easing, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '@/src/store/useAppStore';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { TagWithCount } from '@/src/types/models';
import {
  cleanAuthorDisplayName,
  getAuthorMonogram,
} from '@/src/utils/authorDisplay';
import { triggerLightHaptic, triggerSelectionHaptic } from '@/src/utils/haptics';

type IndexSection = 'tags' | 'authors';

export default function ExploreScreen() {
  const router = useRouter();
  const { colors, fonts, radii, cardShadow } = useEditorialTheme();

  const tags = useAppStore((s) => s.tags);
  const authors = useAppStore((s) => s.authors);
  const counts = useAppStore((s) => s.counts);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setSelectedTagId = useAppStore((s) => s.setSelectedTagId);
  const setSelectedAuthorHandle = useAppStore((s) => s.setSelectedAuthorHandle);
  const createTag = useAppStore((s) => s.createTag);
  const renameTag = useAppStore((s) => s.renameTag);
  const mergeTags = useAppStore((s) => s.mergeTags);
  const deleteTag = useAppStore((s) => s.deleteTag);
  const showToast = useAppStore((s) => s.showToast);

  const [section, setSection] = useState<IndexSection>('tags');
  const [showCreateTag, setShowCreateTag] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [editingTag, setEditingTag] = useState<TagWithCount | null>(null);
  const [editTagName, setEditTagName] = useState('');

  const handleOpenTag = async (tagId: string) => {
    triggerSelectionHaptic();
    await setActiveTab('all');
    await setSelectedAuthorHandle(null);
    await setSelectedTagId(tagId);
    router.navigate('/(tabs)');
  };

  const handleOpenAuthor = async (authorHandle: string) => {
    triggerSelectionHaptic();
    await setActiveTab('all');
    await setSelectedTagId(null);
    await setSelectedAuthorHandle(authorHandle);
    router.navigate('/(tabs)');
  };

  const handleCreateTag = async () => {
    const cleaned = newTagName.trim().replace(/^#+/, '');
    if (!cleaned) return;
    await createTag(cleaned);
    setNewTagName('');
    setShowCreateTag(false);
    showToast({ message: `已建立標籤 #${cleaned}` });
  };

  const openTagEditor = (tag: TagWithCount) => {
    setEditingTag(tag);
    setEditTagName(tag.name);
  };

  const saveTagEdit = async () => {
    if (!editingTag || !editTagName.trim()) return;
    await renameTag(editingTag.id, editTagName.trim(), editingTag.colorKey);
    setEditingTag(null);
    showToast({ message: '已更新標籤' });
  };

  const removeTag = async () => {
    if (!editingTag) return;
    await deleteTag(editingTag.id);
    setEditingTag(null);
    showToast({ message: '已移除標籤' });
  };

  const handleMergeTagInto = async (target: TagWithCount) => {
    if (!editingTag || editingTag.id === target.id) return;
    const moved = await mergeTags(editingTag.id, target.id);
    const sourceName = editingTag.name;
    setEditingTag(null);
    showToast({
      message: `已將 #${sourceName} 合併至 #${target.name}（${moved} 篇）`,
    });
  };

  const maxTagCount = Math.max(1, ...tags.map((t) => t.postCount));
  const maxAuthorCount = Math.max(1, ...authors.map((a) => a.postCount));

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.bgCanvas }]}
    >
      <View style={styles.innerContainer}>
        {/* Clean Editorial Masthead + Compact Top-Right +新增 Tag Action */}
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.title,
                  { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                ]}
              >
                藏書索引
              </Text>
              <Text
                style={[
                  styles.headerSub,
                  { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                ]}
              >
                依標籤與創作者分類瀏覽
              </Text>
            </View>

            {section === 'tags' ? (
              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  setShowCreateTag((prev) => !prev);
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={showCreateTag ? '收合新增標籤輸入列' : '新增主題標籤'}
                style={({ pressed }) => [
                  styles.headerAddBtn,
                  {
                    backgroundColor: showCreateTag ? colors.bgSurface : colors.accent,
                    borderRadius: radii.pill,
                    opacity: pressed ? 0.82 : 1,
                    transform: [{ scale: pressed ? 0.96 : 1 }],
                  },
                ]}
              >
                {showCreateTag ? (
                  <X size={13.5} color={colors.textSecondary} strokeWidth={2.4} />
                ) : (
                  <Plus size={13.5} color={colors.textOnAccent} strokeWidth={2.6} />
                )}
                <Text
                  style={[
                    styles.headerAddText,
                    {
                      color: showCreateTag ? colors.textSecondary : colors.textOnAccent,
                      fontFamily: fonts.sansBold,
                      fontWeight: '700',
                    },
                  ]}
                >
                  {showCreateTag ? '收合' : '新增標籤'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Ex-Libris 4-Column Library Ledger Strip */}
        <View
          style={[
            styles.ledgerCard,
            cardShadow,
            {
              backgroundColor: colors.bgCard,
              borderColor: colors.borderSubtle,
              borderBottomColor: colors.borderStrong,
              borderRadius: radii.lg,
            },
          ]}
        >
          {[
            { label: '全部收藏', value: counts.all, accent: false },
            { label: '精選', value: counts.starred, accent: true },
            { label: '主題標籤', value: tags.length, accent: false },
            { label: '創作者', value: authors.length, accent: false },
          ].map((stat, idx) => (
            <View
              key={stat.label}
              style={[
                styles.ledgerCell,
                idx > 0 && {
                  borderLeftWidth: StyleSheet.hairlineWidth,
                  borderLeftColor: colors.borderSubtle,
                },
              ]}
            >
              <Text
                style={[
                  styles.ledgerNum,
                  {
                    color: stat.accent ? colors.accent : colors.textPrimary,
                    fontFamily: fonts.serifBold,
                    fontWeight: '700',
                  },
                ]}
              >
                {stat.value}
              </Text>
              <Text
                style={[
                  styles.ledgerLabel,
                  { color: colors.textMuted, fontFamily: fonts.sansRegular },
                ]}
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Segmented Switch */}
        <View
          style={[
            styles.segmentWrap,
            {
              backgroundColor: colors.bgSurface,
              borderColor: colors.borderSubtle,
              borderRadius: radii.md,
            },
          ]}
        >
          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setSection('tags');
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: section === 'tags' }}
            style={[
              styles.segmentBtn,
              section === 'tags' && [
                styles.segmentActive,
                { backgroundColor: colors.bgCard, borderRadius: radii.sm },
              ],
            ]}
          >
            <Hash
              size={14}
              color={section === 'tags' ? colors.accent : colors.textSecondary}
            />
            <Text
              style={[
                styles.segmentText,
                {
                  color: section === 'tags' ? colors.textPrimary : colors.textSecondary,
                  fontFamily: section === 'tags' ? fonts.sansBold : fonts.sansMedium,
                },
              ]}
            >
              主題標籤 ({tags.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setSection('authors');
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: section === 'authors' }}
            style={[
              styles.segmentBtn,
              section === 'authors' && [
                styles.segmentActive,
                { backgroundColor: colors.bgCard, borderRadius: radii.sm },
              ],
            ]}
          >
            <UserRound
              size={14}
              color={section === 'authors' ? colors.accent : colors.textSecondary}
            />
            <Text
              style={[
                styles.segmentText,
                {
                  color: section === 'authors' ? colors.textPrimary : colors.textSecondary,
                  fontFamily: section === 'authors' ? fonts.sansBold : fonts.sansMedium,
                },
              ]}
            >
              創作者名錄 ({authors.length})
            </Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {section === 'tags' ? (
            <>
              {/* Collapsible Minimal Create Tag Input (opens on tap of top-right +新增標籤) */}
              {showCreateTag ? (
                <Animated.View
                  entering={FadeInDown.duration(180).easing(Easing.out(Easing.cubic))}
                  style={[
                    styles.createCard,
                    cardShadow,
                    {
                      backgroundColor: colors.bgCard,
                      borderColor: colors.accent,
                      borderRadius: radii.lg,
                    },
                  ]}
                >
                  <View style={styles.createInputRow}>
                    <TextInput
                      value={newTagName}
                      onChangeText={setNewTagName}
                      placeholder="輸入新主題標籤（如：台北咖啡、設計靈感）"
                      placeholderTextColor={colors.textMuted}
                      accessibilityLabel="新增標籤名稱"
                      autoFocus
                      returnKeyType="done"
                      onSubmitEditing={() => void handleCreateTag()}
                      style={[
                        styles.createInput,
                        { color: colors.textPrimary, fontFamily: fonts.sansRegular },
                      ]}
                    />
                    <Pressable
                      onPress={() => void handleCreateTag()}
                      disabled={!newTagName.trim()}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: !newTagName.trim() }}
                      accessibilityLabel="建立標籤"
                      style={[
                        styles.createBtn,
                        {
                          backgroundColor: newTagName.trim()
                            ? colors.accent
                            : colors.bgSurface,
                          borderRadius: radii.pill,
                        },
                      ]}
                    >
                      <Plus
                        size={16}
                        color={newTagName.trim() ? colors.textOnAccent : colors.textMuted}
                      />
                    </Pressable>
                  </View>
                </Animated.View>
              ) : null}

              {/* Tag List (Unified Warm-Washi Editorial Aesthetic) */}
              {tags.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text
                    style={[
                      styles.emptyTitle,
                      { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                    ]}
                  >
                    尚無主題標籤
                  </Text>
                  <Text
                    style={[
                      styles.emptySub,
                      { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                    ]}
                  >
                    收入貼文時會自動擷取 #標籤建議，也可點右上角「＋新增標籤」預先建立。
                  </Text>
                </View>
              ) : (
                <View style={styles.listStack}>
                  {tags.map((tag) => {
                    const ratioPct =
                      tag.postCount > 0
                        ? Math.max(10, Math.round((tag.postCount / maxTagCount) * 100))
                        : 0;
                    const barOpacity =
                      tag.postCount > 0
                        ? Math.min(0.95, 0.35 + (tag.postCount / maxTagCount) * 0.6)
                        : 0;
                    return (
                      <Pressable
                        key={tag.id}
                        onPress={() => void handleOpenTag(tag.id)}
                        style={({ pressed }) => [
                          styles.indexRow,
                          cardShadow,
                          {
                            backgroundColor: colors.bgCard,
                            borderColor: colors.borderSubtle,
                            borderBottomColor: colors.borderStrong,
                            borderRadius: radii.md,
                            opacity: pressed ? 0.88 : 1,
                            transform: [{ scale: pressed ? 0.988 : 1 }],
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.swatchBadge,
                            {
                              backgroundColor: colors.bgSurface,
                              borderColor: colors.borderSubtle,
                              borderWidth: 1,
                              borderRadius: radii.sm,
                            },
                          ]}
                        >
                          <Hash size={15} color={colors.accent} strokeWidth={2.2} />
                        </View>

                        <View style={styles.rowCenterCol}>
                          <View style={styles.rowTitleLine}>
                            <Text
                              numberOfLines={1}
                              style={[
                                styles.rowTitle,
                                { color: colors.textPrimary, fontFamily: fonts.sansBold, fontWeight: '700' },
                              ]}
                            >
                              {tag.name}
                            </Text>
                            <Text
                              style={[
                                styles.rowCountBadge,
                                { color: colors.textMuted, fontFamily: fonts.sansRegular },
                              ]}
                            >
                              {tag.postCount} 篇
                            </Text>
                          </View>
                          <View
                            style={[
                              styles.shareBarTrack,
                              { backgroundColor: colors.bgSurface, borderRadius: radii.pill },
                            ]}
                          >
                            {ratioPct > 0 ? (
                              <View
                                style={[
                                  styles.shareBarFill,
                                  {
                                    width: `${ratioPct}%`,
                                    backgroundColor: colors.accent,
                                    opacity: barOpacity,
                                    borderRadius: radii.pill,
                                  },
                                ]}
                              />
                            ) : null}
                          </View>
                        </View>

                        <Pressable
                          onPress={() => openTagEditor(tag)}
                          hitSlop={10}
                          accessibilityRole="button"
                          accessibilityLabel={`編輯標籤 #${tag.name}`}
                          style={[
                            styles.editIconBtn,
                            { backgroundColor: colors.bgSurface, borderRadius: radii.pill },
                          ]}
                        >
                          <Pencil size={13} color={colors.textSecondary} />
                        </Pressable>

                        <ChevronRight size={16} color={colors.textMuted} />
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </>
          ) : authors.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text
                style={[
                  styles.emptyTitle,
                  { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                ]}
              >
                尚無創作者名錄
              </Text>
              <Text
                style={[
                  styles.emptySub,
                  { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                ]}
              >
                收藏貼文後，會自動依創作者幫你分類整理。
              </Text>
            </View>
          ) : (
            <View style={styles.listStack}>
              {authors.map((author) => {
                const ratioPct = Math.max(
                  10,
                  Math.round((author.postCount / maxAuthorCount) * 100)
                );
                return (
                  <Pressable
                    key={author.authorHandle}
                    onPress={() => void handleOpenAuthor(author.authorHandle)}
                    style={({ pressed }) => [
                      styles.indexRow,
                      cardShadow,
                      {
                        backgroundColor: colors.bgCard,
                        borderColor: colors.borderSubtle,
                        borderBottomColor: colors.borderStrong,
                        borderRadius: radii.md,
                        opacity: pressed ? 0.88 : 1,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.authorMono,
                        {
                          backgroundColor: colors.bgSurface,
                          borderColor: colors.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.authorMonoText,
                          { color: colors.accent, fontFamily: fonts.serifBold, fontWeight: '700' },
                        ]}
                      >
                        {getAuthorMonogram(author.authorName, author.authorHandle)}
                      </Text>
                    </View>

                    <View style={styles.rowCenterCol}>
                      <View style={styles.rowTitleLine}>
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.rowTitle,
                            { color: colors.textPrimary, fontFamily: fonts.sansBold, fontWeight: '700' },
                          ]}
                        >
                          {cleanAuthorDisplayName(author.authorName, author.authorHandle) ||
                            `@${author.authorHandle}`}
                        </Text>
                        <Text
                          style={[
                            styles.rowCountBadge,
                            { color: colors.textMuted, fontFamily: fonts.sansRegular },
                          ]}
                        >
                          {author.postCount} 篇
                        </Text>
                      </View>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.rowSub,
                          { color: colors.textMuted, fontFamily: fonts.sansRegular },
                        ]}
                      >
                        @{author.authorHandle}
                      </Text>
                      <View
                        style={[
                          styles.shareBarTrack,
                          { backgroundColor: colors.bgSurface, borderRadius: radii.pill },
                        ]}
                      >
                        <View
                          style={[
                            styles.shareBarFill,
                            {
                              width: `${ratioPct}%`,
                              backgroundColor: colors.accent,
                              opacity: 0.72,
                              borderRadius: radii.pill,
                            },
                          ]}
                        />
                      </View>
                    </View>

                    <ChevronRight size={16} color={colors.textMuted} />
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>
      </View>

      {/* Edit Tag Modal */}
      <Modal
        visible={Boolean(editingTag)}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingTag(null)}
      >
        <View style={styles.modalWrap}>
          <Pressable
            style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
            onPress={() => setEditingTag(null)}
          />
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.bgCanvas,
                borderColor: colors.borderSubtle,
                borderRadius: radii.xl,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text
                style={[
                  styles.modalTitle,
                  { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                ]}
              >
                編輯標籤
              </Text>
              <Pressable onPress={() => setEditingTag(null)} hitSlop={10}>
                <X size={18} color={colors.textMuted} />
              </Pressable>
            </View>

            <TextInput
              value={editTagName}
              onChangeText={setEditTagName}
              placeholder="標籤名稱"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.modalInput,
                {
                  backgroundColor: colors.bgCard,
                  borderColor: colors.borderSubtle,
                  borderRadius: radii.md,
                  color: colors.textPrimary,
                  fontFamily: fonts.sansRegular,
                },
              ]}
            />

            {/* Optional Merge into Another Tag (Unified Warm-Paper Chips) */}
            {editingTag && tags.length > 1 ? (
              <View style={styles.mergeSection}>
                <Text
                  style={[
                    styles.mergeLabel,
                    { color: colors.textMuted, fontFamily: fonts.sansRegular },
                  ]}
                >
                  重複了？合併至其他標籤：
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.mergeChipsRow}
                >
                  {tags
                    .filter((t) => t.id !== editingTag.id)
                    .map((target) => (
                      <Pressable
                        key={target.id}
                        onPress={() => void handleMergeTagInto(target)}
                        style={({ pressed }) => [
                          styles.mergeChip,
                          {
                            backgroundColor: colors.bgSurface,
                            borderColor: colors.borderSubtle,
                            borderWidth: 1,
                            borderRadius: radii.pill,
                            opacity: pressed ? 0.72 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.mergeChipText,
                            { color: colors.textPrimary, fontFamily: fonts.sansMedium },
                          ]}
                        >
                          併入 #{target.name}
                        </Text>
                      </Pressable>
                    ))}
                </ScrollView>
              </View>
            ) : null}

            <View style={styles.modalBtnRow}>
              <Pressable
                onPress={() => void removeTag()}
                style={[
                  styles.modalDeleteBtn,
                  { backgroundColor: colors.dangerSoft, borderRadius: radii.pill },
                ]}
              >
                <Trash2 size={14} color={colors.danger} />
                <Text
                  style={[
                    styles.modalDeleteText,
                    { color: colors.danger, fontFamily: fonts.sansMedium },
                  ]}
                >
                  刪除
                </Text>
              </Pressable>

              <Pressable
                onPress={() => void saveTagEdit()}
                style={[
                  styles.modalSaveBtn,
                  { backgroundColor: colors.accent, borderRadius: radii.pill },
                ]}
              >
                <Text
                  style={[
                    styles.modalSaveText,
                    { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                  ]}
                >
                  儲存變更
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 12,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  headerAddText: {
    fontSize: 12.5,
  },
  headerSub: {
    fontSize: 13,
    marginTop: 4,
  },
  kicker: {
    fontSize: 10.5,
    letterSpacing: 1.8,
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    letterSpacing: 0.6,
  },
  ledgerCard: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingVertical: 11,
    borderWidth: 1,
    borderBottomWidth: 2,
    borderCurve: 'continuous',
  },
  ledgerCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  ledgerNum: {
    fontSize: 18,
    fontVariant: ['tabular-nums'],
  },
  ledgerLabel: {
    fontSize: 11,
  },
  segmentWrap: {
    flexDirection: 'row',
    marginHorizontal: 16,
    padding: 4,
    borderWidth: 1,
    marginBottom: 14,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    gap: 6,
  },
  segmentActive: {},
  segmentText: {
    fontSize: 13.5,
    fontVariant: ['tabular-nums'],
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 36,
    gap: 14,
  },
  createCard: {
    borderWidth: 1,
    padding: 14,
    gap: 11,
  },
  createInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  createInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 4,
  },
  createBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paletteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dotRing: {
    width: 24,
    height: 24,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 15,
    height: 15,
    borderRadius: 99,
  },
  listStack: {
    gap: 10,
  },
  indexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderWidth: 1,
    borderBottomWidth: 2,
    gap: 12,
  },
  rowCenterCol: {
    flex: 1,
    gap: 5,
  },
  rowTitleLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowCountBadge: {
    fontSize: 12,
  },
  shareBarTrack: {
    height: 3.5,
    width: '100%',
    overflow: 'hidden',
  },
  shareBarFill: {
    height: '100%',
  },
  swatchBadge: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchDot: {
    width: 11,
    height: 11,
    borderRadius: 99,
  },
  authorMono: {
    width: 38,
    height: 38,
    borderRadius: 99,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorMonoText: {
    fontSize: 16,
  },
  rowTitle: {
    fontSize: 15,
  },
  rowSub: {
    fontSize: 12,
    marginTop: 2,
  },
  editIconBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
    paddingVertical: 46,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
  },
  emptySub: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 21,
  },
  modalWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  modalCard: {
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 18,
  },
  modalInput: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14.5,
  },
  modalBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  mergeSection: {
    gap: 8,
    paddingTop: 2,
  },
  mergeLabel: {
    fontSize: 12,
  },
  mergeChipsRow: {
    gap: 7,
    alignItems: 'center',
  },
  mergeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  mergeDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
  },
  mergeChipText: {
    fontSize: 12,
  },
  modalDeleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  modalDeleteText: {
    fontSize: 13,
  },
  modalSaveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  modalSaveText: {
    fontSize: 13.5,
  },
});
