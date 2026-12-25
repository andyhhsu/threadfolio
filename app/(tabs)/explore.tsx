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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '@/src/store/useAppStore';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import { getTagSwatch, TAG_PALETTE } from '@/src/theme/tokens';
import type { TagColorKey, TagWithCount } from '@/src/types/models';
import {
  cleanAuthorDisplayName,
  getAuthorMonogram,
} from '@/src/utils/authorDisplay';
import { triggerSelectionHaptic } from '@/src/utils/haptics';

type IndexSection = 'tags' | 'authors';

export default function ExploreScreen() {
  const router = useRouter();
  const { isDark, colors, fonts, radii, cardShadow } = useEditorialTheme();

  const tags = useAppStore((s) => s.tags);
  const authors = useAppStore((s) => s.authors);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setSelectedTagId = useAppStore((s) => s.setSelectedTagId);
  const setSelectedAuthorHandle = useAppStore((s) => s.setSelectedAuthorHandle);
  const createTag = useAppStore((s) => s.createTag);
  const renameTag = useAppStore((s) => s.renameTag);
  const deleteTag = useAppStore((s) => s.deleteTag);
  const showToast = useAppStore((s) => s.showToast);

  const [section, setSection] = useState<IndexSection>('tags');
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState<TagColorKey>('terracotta');
  const [editingTag, setEditingTag] = useState<TagWithCount | null>(null);
  const [editTagName, setEditTagName] = useState('');
  const [editTagColor, setEditTagColor] = useState<TagColorKey>('terracotta');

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
    await createTag(cleaned, newTagColor);
    setNewTagName('');
    showToast({ message: `已建立標籤 #${cleaned}` });
  };

  const openTagEditor = (tag: TagWithCount) => {
    setEditingTag(tag);
    setEditTagName(tag.name);
    setEditTagColor(tag.colorKey);
  };

  const saveTagEdit = async () => {
    if (!editingTag || !editTagName.trim()) return;
    await renameTag(editingTag.id, editTagName.trim(), editTagColor);
    setEditingTag(null);
    showToast({ message: '已更新標籤' });
  };

  const removeTag = async () => {
    if (!editingTag) return;
    await deleteTag(editingTag.id);
    setEditingTag(null);
    showToast({ message: '已刪除標籤' });
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.bgCanvas }]}
    >
      <View style={styles.innerContainer}>
        {/* Clean Editorial Masthead */}
        <View style={styles.header}>
          <Text
            style={[
              styles.title,
              { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
            ]}
          >
            標籤與作者索引
          </Text>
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
              標籤總覽 ({tags.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setSection('authors');
            }}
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
              作者目錄 ({authors.length})
            </Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {section === 'tags' ? (
            <>
              {/* Quick Create Tag Card */}
              <View
                style={[
                  styles.createCard,
                  cardShadow,
                  {
                    backgroundColor: colors.bgCard,
                    borderColor: colors.borderSubtle,
                    borderRadius: radii.lg,
                  },
                ]}
              >
                <View style={styles.createInputRow}>
                  <TextInput
                    value={newTagName}
                    onChangeText={setNewTagName}
                    placeholder="新增標籤（如：設計、咖啡）"
                    placeholderTextColor={colors.textMuted}
                    accessibilityLabel="新增標籤名稱"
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

                <View style={styles.paletteRow}>
                  {TAG_PALETTE.map((swatch) => {
                    const selected = swatch.key === newTagColor;
                    return (
                      <Pressable
                        key={swatch.key}
                        onPress={() => setNewTagColor(swatch.key)}
                        hitSlop={8}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        accessibilityLabel={`標籤顏色：${swatch.label}`}
                        style={[
                          styles.dotRing,
                          selected && {
                            borderColor: colors.textPrimary,
                            borderWidth: 1.5,
                          },
                        ]}
                      >
                        <View style={[styles.dot, { backgroundColor: swatch.dot }]} />
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Tag List */}
              {tags.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text
                    style={[
                      styles.emptyTitle,
                      { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                    ]}
                  >
                    尚無標籤
                  </Text>
                  <Text
                    style={[
                      styles.emptySub,
                      { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                    ]}
                  >
                    收藏貼文時會自動建議 #標籤，亦可於此建立。
                  </Text>
                </View>
              ) : (
                <View style={styles.listStack}>
                  {tags.map((tag) => {
                    const swatch = getTagSwatch(tag.colorKey, isDark);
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
                            borderRadius: radii.md,
                            opacity: pressed ? 0.88 : 1,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.swatchBadge,
                            { backgroundColor: swatch.bg, borderRadius: radii.sm },
                          ]}
                        >
                          <View style={[styles.swatchDot, { backgroundColor: swatch.dot }]} />
                        </View>

                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              styles.rowTitle,
                              { color: colors.textPrimary, fontFamily: fonts.sansBold, fontWeight: '700' },
                            ]}
                          >
                            #{tag.name}
                          </Text>
                          <Text
                            style={[
                              styles.rowSub,
                              { color: colors.textMuted, fontFamily: fonts.sansRegular },
                            ]}
                          >
                            {tag.postCount} 篇收藏
                          </Text>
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
                尚無作者紀錄
              </Text>
              <Text
                style={[
                  styles.emptySub,
                  { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                ]}
              >
                收藏貼文後將自動依創作者整理清單。
              </Text>
            </View>
          ) : (
            <View style={styles.listStack}>
              {authors.map((author) => (
                <Pressable
                  key={author.authorHandle}
                  onPress={() => void handleOpenAuthor(author.authorHandle)}
                  style={({ pressed }) => [
                    styles.indexRow,
                    cardShadow,
                    {
                      backgroundColor: colors.bgCard,
                      borderColor: colors.borderSubtle,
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

                  <View style={{ flex: 1 }}>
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
                      numberOfLines={1}
                      style={[
                        styles.rowSub,
                        { color: colors.textMuted, fontFamily: fonts.sansRegular },
                      ]}
                    >
                      @{author.authorHandle} · {author.postCount} 篇收藏
                    </Text>
                  </View>

                  <ChevronRight size={16} color={colors.textMuted} />
                </Pressable>
              ))}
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

            <View style={styles.paletteRow}>
              {TAG_PALETTE.map((swatch) => {
                const selected = swatch.key === editTagColor;
                return (
                  <Pressable
                    key={swatch.key}
                    onPress={() => setEditTagColor(swatch.key)}
                    hitSlop={8}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={`標籤顏色：${swatch.label}`}
                    style={[
                      styles.dotRing,
                      selected && {
                        borderColor: colors.textPrimary,
                        borderWidth: 1.5,
                      },
                    ]}
                  >
                    <View style={[styles.dot, { backgroundColor: swatch.dot }]} />
                  </Pressable>
                );
              })}
            </View>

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
    paddingBottom: 14,
  },
  kicker: {
    fontSize: 10.5,
    letterSpacing: 1.8,
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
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
    gap: 12,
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
