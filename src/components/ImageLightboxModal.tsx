import { Image } from 'expo-image';
import { ExternalLink, X } from 'lucide-react-native';
import React, { useEffect, useMemo } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  FadeIn,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { SavedPost } from '@/src/types/models';
import { cleanAuthorDisplayName } from '@/src/utils/authorDisplay';
import { triggerLightHaptic } from '@/src/utils/haptics';
import { sanitizePostText } from '@/src/utils/postText';

interface ImageLightboxModalProps {
  post: SavedPost | null;
  onClose: () => void;
  onOpenOriginal: (post: SavedPost) => void;
}

const DISMISS_DISTANCE = 108;
const DISMISS_VELOCITY = 760;

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  post,
  onClose,
  onOpenOriginal,
}) => {
  const { colors, fonts, radii } = useEditorialTheme();
  const insets = useSafeAreaInsets();
  const dragY = useSharedValue(0);

  useEffect(() => {
    dragY.value = 0;
  }, [post?.id, dragY]);

  const handleDismissFromGesture = () => {
    triggerLightHaptic();
    onClose();
  };

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(Platform.OS !== 'web')
        .activeOffsetY([-10, 10])
        .onUpdate((e) => {
          dragY.value = e.translationY;
        })
        .onEnd((e) => {
          if (
            Math.abs(e.translationY) >= DISMISS_DISTANCE ||
            Math.abs(e.velocityY) >= DISMISS_VELOCITY
          ) {
            const target = e.translationY >= 0 ? 320 : -320;
            dragY.value = withTiming(target, { duration: 150 });
            scheduleOnRN(handleDismissFromGesture);
          } else {
            dragY.value = withSpring(0, { damping: 18, stiffness: 240 });
          }
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onClose]
  );

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      Math.abs(dragY.value),
      [0, 220],
      [1, 0.25],
      Extrapolation.CLAMP
    ),
  }));

  const chromeAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      Math.abs(dragY.value),
      [0, 90],
      [1, 0],
      Extrapolation.CLAMP
    ),
  }));

  const imageAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: dragY.value },
      {
        scale: interpolate(
          Math.abs(dragY.value),
          [0, 240],
          [1, 0.84],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  if (!post || !post.thumbnailUrl) return null;

  const cleanAuthor =
    cleanAuthorDisplayName(post.authorName, post.authorHandle) || `@${post.authorHandle}`;
  const cleanCaption = sanitizePostText(post.contentText).replace(/\s+/g, ' ');

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <GestureHandlerRootView style={styles.flexOne}>
        <Animated.View entering={FadeIn.duration(160)} style={styles.root}>
          {/* Animated dark backdrop */}
          <Animated.View style={[styles.backdrop, backdropAnimatedStyle]}>
            <Pressable
              style={styles.flexOne}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="關閉原圖檢視"
            />
          </Animated.View>

          {/* Top Bar */}
          <Animated.View
            style={[
              styles.topBar,
              chromeAnimatedStyle,
              { paddingTop: Math.max(insets.top, 16) + 8 },
            ]}
            pointerEvents="box-none"
          >
            <View style={styles.authorMeta}>
              <Text
                numberOfLines={1}
                style={[
                  styles.authorName,
                  { fontFamily: fonts.sansBold, fontWeight: '700' },
                ]}
              >
                {cleanAuthor}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.authorHandle, { fontFamily: fonts.sansRegular }]}
              >
                @{post.authorHandle}
                {Platform.OS !== 'web' ? ' · 上下滑動可關閉' : ''}
              </Text>
            </View>

            <Pressable
              onPress={() => {
                triggerLightHaptic();
                onClose();
              }}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="關閉原圖"
              style={({ pressed }) => [
                styles.closeBtn,
                { opacity: pressed ? 0.72 : 1 },
              ]}
            >
              <X size={20} color="#FAF7F2" />
            </Pressable>
          </Animated.View>

          {/* Full Uncropped Image Stage with Pull-Down-to-Dismiss */}
          <GestureDetector gesture={panGesture}>
            <Pressable style={styles.imageStage} onPress={onClose}>
              <Animated.View
                entering={ZoomIn.duration(180)}
                style={[styles.imageFrame, imageAnimatedStyle]}
              >
                <Image
                  source={{ uri: post.thumbnailUrl }}
                  style={styles.fullImage}
                  contentFit="contain"
                  transition={150}
                />
              </Animated.View>
            </Pressable>
          </GestureDetector>

          {/* Bottom Caption + Open Original */}
          <Animated.View
            style={[
              styles.bottomBar,
              chromeAnimatedStyle,
              { paddingBottom: Math.max(insets.bottom, 16) + 12 },
            ]}
          >
            {cleanCaption ? (
              <Text
                numberOfLines={2}
                style={[styles.caption, { fontFamily: fonts.sansRegular }]}
              >
                {cleanCaption}
              </Text>
            ) : null}

            <Pressable
              onPress={() => {
                triggerLightHaptic();
                onClose();
                onOpenOriginal(post);
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="前往 Threads 原文"
              style={({ pressed }) => [
                styles.openBtn,
                {
                  backgroundColor: colors.accent,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <ExternalLink size={14} color={colors.textOnAccent} />
              <Text
                style={[
                  styles.openBtnText,
                  {
                    color: colors.textOnAccent,
                    fontFamily: fonts.sansBold,
                    fontWeight: '700',
                  },
                ]}
              >
                前往 Threads 原文
              </Text>
            </Pressable>
          </Animated.View>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  root: {
    flex: 1,
    justifyContent: 'space-between',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 13, 11, 0.94)',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 10,
    gap: 12,
    zIndex: 10,
  },
  authorMeta: {
    flex: 1,
    gap: 1,
  },
  authorName: {
    color: '#FAF7F2',
    fontSize: 15,
  },
  authorHandle: {
    color: 'rgba(250, 247, 242, 0.68)',
    fontSize: 12,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageStage: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  imageFrame: {
    width: '100%',
    height: '100%',
    maxWidth: 920,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 12,
    alignItems: 'center',
    zIndex: 10,
  },
  caption: {
    color: 'rgba(250, 247, 242, 0.84)',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    maxWidth: 540,
  },
  openBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  openBtnText: {
    fontSize: 13.5,
  },
});
