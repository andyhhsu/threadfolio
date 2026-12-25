import { ClipboardPaste, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import type { ClipboardSuggestion } from '@/src/store/useAppStore';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';

interface ClipboardBannerProps {
  suggestion: ClipboardSuggestion | null;
  onAccept: () => void;
  onDismiss: () => void;
}

export function ClipboardBanner({
  suggestion,
  onAccept,
  onDismiss,
}: ClipboardBannerProps) {
  const { colors, fonts, radii, cardShadow } = useEditorialTheme();

  if (!suggestion) return null;

  return (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOutUp.duration(180)}
      style={[
        styles.container,
        cardShadow,
        {
          backgroundColor: colors.bgElevated,
          borderColor: colors.accent,
          borderRadius: radii.md,
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: colors.accentSoft, borderRadius: radii.sm },
        ]}
      >
        <ClipboardPaste size={17} color={colors.accent} strokeWidth={2} />
      </View>

      <View style={styles.textCol}>
        <Text
          style={[
            styles.title,
            { color: colors.textPrimary, fontFamily: fonts.sansBold, fontWeight: '700' },
          ]}
        >
          剪貼簿有剛複製的 Threads 連結
        </Text>
        <Text
          numberOfLines={1}
          style={[
            styles.sub,
            { color: colors.textSecondary, fontFamily: fonts.sansRegular },
          ]}
        >
          @{suggestion.authorHandle} · {suggestion.canonicalUrl.replace(/^https?:\/\/(www\.)?/, '')}
        </Text>
      </View>

      <Pressable
        onPress={onAccept}
        style={({ pressed }) => [
          styles.saveBtn,
          {
            backgroundColor: colors.accent,
            borderRadius: radii.pill,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Text
          style={[
            styles.saveText,
            { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
          ]}
        >
          收入書庫
        </Text>
      </Pressable>

      <Pressable
        onPress={onDismiss}
        hitSlop={10}
        style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.55 }]}
      >
        <X size={16} color={colors.textMuted} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    gap: 10,
  },
  iconWrap: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 13,
  },
  sub: {
    fontSize: 11.5,
  },
  saveBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  saveText: {
    fontSize: 12.5,
  },
  closeBtn: {
    padding: 4,
  },
});
