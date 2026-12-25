import { Tabs } from 'expo-router';
import { Bookmark, SlidersHorizontal, Tags } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/src/store/useAppStore';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';

function TabIconWrap({
  focused,
  badgeDot = false,
  children,
}: {
  focused: boolean;
  badgeDot?: boolean;
  children: React.ReactNode;
}) {
  const { colors, radii } = useEditorialTheme();
  return (
    <View style={styles.tabVisualStack}>
      <View
        style={[
          styles.topTick,
          {
            backgroundColor: focused ? colors.accent : 'transparent',
            borderRadius: radii.pill,
          },
        ]}
      />
      <View
        style={[
          styles.iconPill,
          {
            backgroundColor: focused ? colors.accentSoft : 'transparent',
            borderRadius: radii.pill,
          },
        ]}
      >
        {children}
        {badgeDot && !focused ? (
          <View
            style={[
              styles.inboxDot,
              {
                backgroundColor: colors.accent,
                borderColor: colors.bgElevated,
              },
            ]}
          />
        ) : null}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { colors, fonts } = useEditorialTheme();
  const inboxCount = useAppStore((s) => s.counts.inbox);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const bottomPad = Math.max(insets.bottom, 12);
  const wideHorizontalPad = width > 640 ? Math.round((width - 520) / 2) : 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarHideOnKeyboard: true,
        tabBarItemStyle: {
          paddingVertical: 2,
          justifyContent: 'center',
        },
        tabBarLabelStyle: {
          fontFamily: fonts.sansBold,
          fontSize: 11.5,
          lineHeight: 16,
          letterSpacing: 0.4,
          includeFontPadding: false,
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: colors.bgElevated,
          borderTopColor: colors.borderStrong,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 66 + bottomPad,
          paddingTop: 4,
          paddingBottom: bottomPad,
          paddingHorizontal: wideHorizontalPad,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '書桌',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrap focused={focused} badgeDot={inboxCount > 0}>
              <Bookmark size={18.5} color={color} strokeWidth={focused ? 2.25 : 1.85} />
            </TabIconWrap>
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: '索引',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrap focused={focused}>
              <Tags size={18.5} color={color} strokeWidth={focused ? 2.25 : 1.85} />
            </TabIconWrap>
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: '設定',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrap focused={focused}>
              <SlidersHorizontal
                size={18.5}
                color={color}
                strokeWidth={focused ? 2.25 : 1.85}
              />
            </TabIconWrap>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabVisualStack: {
    alignItems: 'center',
    gap: 3,
  },
  topTick: {
    width: 18,
    height: 2.5,
  },
  iconPill: {
    width: 48,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  inboxDot: {
    position: 'absolute',
    top: 3,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 99,
    borderWidth: 1.5,
  },
});
