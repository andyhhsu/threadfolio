import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import type { UndoToastState } from '@/src/store/useAppStore';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';

interface UndoToastProps {
  toast: UndoToastState | null;
  onDismiss: () => void;
  bottomOffset?: number;
}

export function UndoToast({ toast, onDismiss, bottomOffset = 20 }: UndoToastProps) {
  const { isDark, colors, fonts, radii, floatingShadow } = useEditorialTheme();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, 3200);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const textColor = isDark ? '#161412' : '#FAF7F2';
  const actionColor = isDark ? '#C45D3E' : '#F0A28A';

  return (
    <Animated.View
      entering={FadeInDown.duration(200)}
      exiting={FadeOutDown.duration(180)}
      style={[
        styles.wrapper,
        { bottom: bottomOffset },
      ]}
      pointerEvents="box-none"
    >
      <View
        style={[
          styles.toast,
          floatingShadow,
          {
            backgroundColor: colors.bgToast,
            borderRadius: radii.pill,
          },
        ]}
      >
        <Text
          numberOfLines={1}
          style={[
            styles.message,
            { color: textColor, fontFamily: fonts.sansMedium },
          ]}
        >
          {toast.message}
        </Text>
        {toast.actionLabel && toast.onAction ? (
          <Pressable
            onPress={() => {
              void toast.onAction?.();
              onDismiss();
            }}
            hitSlop={8}
            style={({ pressed }) => [pressed && { opacity: 0.7 }]}
          >
            <Text
              style={[
                styles.action,
                { color: actionColor, fontFamily: fonts.sansBold, fontWeight: '700' },
              ]}
            >
              {toast.actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 60,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 11,
    gap: 14,
    maxWidth: 420,
  },
  message: {
    fontSize: 13.5,
    flexShrink: 1,
  },
  action: {
    fontSize: 13.5,
  },
});
