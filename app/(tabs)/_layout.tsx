import { Tabs } from 'expo-router';
import { Bookmark, SlidersHorizontal, Tags } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';

function TabIconWrap({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  const { colors, radii } = useEditorialTheme();
  return (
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
    </View>
  );
}

export default function TabsLayout() {
  const { colors, fonts } = useEditorialTheme();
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
          fontFamily: fonts.sansMedium,
          fontSize: 11.5,
          lineHeight: 16,
          includeFontPadding: false,
          marginTop: 3,
        },
        tabBarStyle: {
          backgroundColor: colors.bgElevated,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 64 + bottomPad,
          paddingTop: 7,
          paddingBottom: bottomPad,
          paddingHorizontal: wideHorizontalPad,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '收藏',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrap focused={focused}>
              <Bookmark size={19} color={color} strokeWidth={focused ? 2.2 : 1.9} />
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
              <Tags size={19} color={color} strokeWidth={focused ? 2.2 : 1.9} />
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
                size={19}
                color={color}
                strokeWidth={focused ? 2.2 : 1.9}
              />
            </TabIconWrap>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 46,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
