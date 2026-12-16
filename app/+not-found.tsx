import { Link, Stack } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';

export default function NotFoundScreen() {
  const { colors, fonts, radii } = useEditorialTheme();

  return (
    <>
      <Stack.Screen options={{ title: '找不到頁面' }} />
      <View style={[styles.container, { backgroundColor: colors.bgCanvas }]}>
        <Text
          style={[
            styles.title,
            { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
          ]}
        >
          這頁紙箋暫時不存在
        </Text>
        <Link
          href="/(tabs)"
          style={[
            styles.link,
            {
              backgroundColor: colors.accent,
              color: colors.textOnAccent,
              borderRadius: radii.pill,
              fontFamily: fonts.sansMedium,
            },
          ]}
        >
          回到我的收藏
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 20,
  },
  link: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    fontSize: 14,
    overflow: 'hidden',
  },
});
