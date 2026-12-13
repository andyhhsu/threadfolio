import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { AppState, Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { UndoToast } from '@/src/components/UndoToast';
import { useClipboardWatcher } from '@/src/hooks/useClipboardWatcher';
import { NativeShareBridge } from '@/src/hooks/useNativeShareBridge';
import { useAppStore } from '@/src/store/useAppStore';
import { EDITORIAL_FONT_MAP } from '@/src/theme/loadFonts';
import { EditorialThemeProvider, useEditorialTheme } from '@/src/theme/ThemeProvider';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

void SplashScreen.preventAutoHideAsync().catch(() => {});

function AppShell() {
  const { isDark, colors } = useEditorialTheme();
  const insets = useSafeAreaInsets();
  const undoToast = useAppStore((s) => s.undoToast);
  const clearToast = useAppStore((s) => s.clearToast);
  const quickSavePost = useAppStore((s) => s.quickSavePost);
  const checkpointDatabase = useAppStore((s) => s.checkpointDatabase);
  useClipboardWatcher();

  // Flush SQLite WAL into main DB file when backgrounded so Android Auto Backup stays 100% up-to-date
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background' || nextState === 'inactive') {
        void checkpointDatabase();
      }
    });
    return () => sub.remove();
  }, [checkpointDatabase]);

  const tabBarHeight = 62 + Math.max(insets.bottom, 12);
  const toastBottomOffset = tabBarHeight + (quickSavePost ? 124 : 16);

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bgCanvas },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <UndoToast
        toast={undoToast}
        onDismiss={clearToast}
        bottomOffset={toastBottomOffset}
      />
    </View>
  );
}

export default function RootLayout() {
  const bootstrap = useAppStore((s) => s.bootstrap);
  const isHydrated = useAppStore((s) => s.isHydrated);
  const themePreference = useAppStore((s) => s.preferences.themePreference);

  const [fontsLoaded, fontError] = useFonts(EDITORIAL_FONT_MAP);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const ready = isHydrated && (Platform.OS === 'web' || fontsLoaded || Boolean(fontError));

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <EditorialThemeProvider preference={themePreference}>
          <NativeShareBridge>
            <AppShell />
          </NativeShareBridge>
        </EditorialThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
