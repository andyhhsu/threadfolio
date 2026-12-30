import { Archive, Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { TagPill } from '@/src/components/TagPill';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { TagWithCount } from '@/src/types/models';

interface InboxBatchBarProps {
  selectedCount: number;
  tags: TagWithCount[];
  onBatchArchive: (options?: {
    tagId?: string;
    newTagName?: string;
  }) => Promise<void> | void;
}

export function InboxBatchBar({
  selectedCount,
  tags,
  onBatchArchive,
}: InboxBatchBarProps) {
  const { colors, fonts, radii, floatingShadow } = useEditorialTheme();
  const [newTagInput, setNewTagInput] = useState('');

  if (selectedCount <= 0) return null;

  const handleSubmitNewTag = async () => {
    const trimmed = newTagInput.trim();
    if (!trimmed) return;
    setNewTagInput('');
    await onBatchArchive({ newTagName: trimmed });
  };

  return (
    <View style={styles.batchBarOuter}>
      <View
        style={[
          styles.batchBarCard,
          floatingShadow,
          {
            backgroundColor: colors.bgElevated,
            borderColor: colors.borderStrong,
            borderRadius: radii.lg,
          },
        ]}
      >
        <View style={styles.batchBarTop}>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.batchBarTitle,
                { color: colors.textPrimary, fontFamily: fonts.sansBold, fontWeight: '700' },
              ]}
            >
              批次歸檔 {selectedCount} 篇
            </Text>
            <Text
              style={[
                styles.batchBarSub,
                { color: colors.textMuted, fontFamily: fonts.sansRegular },
              ]}
            >
              點下方標籤可一次貼標並歸入書庫
            </Text>
          </View>

          <Pressable
            onPress={() => void onBatchArchive()}
            style={({ pressed }) => [
              styles.batchArchiveBtn,
              {
                backgroundColor: colors.accent,
                borderRadius: radii.pill,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Archive size={13} color={colors.textOnAccent} />
            <Text
              style={[
                styles.batchArchiveText,
                { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
              ]}
            >
              直接歸檔
            </Text>
          </Pressable>
        </View>

        {tags.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.batchTagsRow}
          >
            {tags.slice(0, 12).map((tag) => (
              <TagPill
                key={tag.id}
                label={tag.name}
                colorKey={tag.colorKey}
                compact
                onPress={() => void onBatchArchive({ tagId: tag.id })}
              />
            ))}
          </ScrollView>
        ) : null}

        <View
          style={[
            styles.batchNewTagRow,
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
            placeholder="或輸入新標籤，直接批次貼標歸檔…"
            placeholderTextColor={colors.textMuted}
            returnKeyType="done"
            onSubmitEditing={() => void handleSubmitNewTag()}
            style={[
              styles.batchNewTagInput,
              { color: colors.textPrimary, fontFamily: fonts.sansRegular },
            ]}
          />
          <Pressable
            onPress={() => void handleSubmitNewTag()}
            disabled={!newTagInput.trim()}
            style={[
              styles.batchNewTagSubmit,
              {
                backgroundColor: newTagInput.trim() ? colors.accent : colors.bgSurface,
                borderRadius: radii.pill,
              },
            ]}
          >
            <Plus
              size={14}
              color={newTagInput.trim() ? colors.textOnAccent : colors.textMuted}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  batchBarOuter: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    zIndex: 75,
  },
  batchBarCard: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  batchBarTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  batchBarTitle: {
    fontSize: 14.5,
  },
  batchBarSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  batchArchiveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  batchArchiveText: {
    fontSize: 12.5,
  },
  batchTagsRow: {
    gap: 7,
    alignItems: 'center',
  },
  batchNewTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingLeft: 12,
    paddingRight: 5,
    paddingVertical: 4,
    gap: 8,
  },
  batchNewTagInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 5,
  },
  batchNewTagSubmit: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
