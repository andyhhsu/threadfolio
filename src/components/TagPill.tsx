import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import { getTagSwatch } from '@/src/theme/tokens';
import type { TagColorKey } from '@/src/types/models';

interface TagPillProps {
  label: string;
  colorKey?: TagColorKey;
  tone?: 'editorial' | 'colorful';
  selected?: boolean;
  dashed?: boolean;
  prefix?: string;
  count?: number;
  compact?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
}

export function TagPill({
  label,
  colorKey = 'terracotta',
  tone = 'editorial',
  selected = false,
  dashed = false,
  prefix = '#',
  count,
  compact = false,
  onPress,
  onLongPress,
}: TagPillProps) {
  const { isDark, colors, fonts, radii } = useEditorialTheme();
  const swatch = getTagSwatch(colorKey, isDark);
  const isColorful = tone === 'colorful';

  const backgroundColor = selected
    ? colors.accent
    : dashed
      ? 'transparent'
      : isColorful
        ? swatch.bg
        : colors.bgSurface;
  const textColor = selected
    ? colors.textOnAccent
    : dashed
      ? colors.textSecondary
      : isColorful
        ? swatch.text
        : colors.textSecondary;
  const borderColor = selected
    ? colors.accent
    : dashed
      ? colors.borderStrong
      : 'transparent';

  const content = (
    <View
      style={[
        styles.pill,
        compact && styles.pillCompact,
        {
          backgroundColor,
          borderColor,
          borderRadius: radii.pill,
          borderStyle: dashed ? 'dashed' : 'solid',
        },
      ]}
    >
      {isColorful && !dashed && !selected ? (
        <View style={[styles.dot, { backgroundColor: swatch.dot }]} />
      ) : null}
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          compact && styles.labelCompact,
          { color: textColor, fontFamily: fonts.sansMedium },
        ]}
      >
        {prefix}
        {label}
      </Text>
      {count !== undefined ? (
        <Text
          style={[
            styles.count,
            {
              color: selected ? colors.textOnAccent : colors.textMuted,
              fontFamily: fonts.sansRegular,
            },
          ]}
        >
          {count}
        </Text>
      ) : null}
    </View>
  );

  if (!onPress && !onLongPress) {
    return content;
  }

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${prefix}${label}${count !== undefined ? `，${count} 篇` : ''}`}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderWidth: 1,
    gap: 5,
  },
  pillCompact: {
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    gap: 4,
  },
  dot: {
    width: 5.5,
    height: 5.5,
    borderRadius: 99,
  },
  label: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  labelCompact: {
    fontSize: 11.5,
    lineHeight: 15,
  },
  count: {
    fontSize: 11,
    marginLeft: 1,
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.97 }],
  },
});
