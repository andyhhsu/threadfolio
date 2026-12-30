import { Image } from 'expo-image';
import { ExternalLink, RefreshCw, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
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
const DOUBLE_TAP_ZOOM = 2.4;
const MAX_ZOOM = 4;

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  post,
  onClose,
  onOpenOriginal,
}) => {
  const { colors, fonts, radii } = useEditorialTheme();
  const insets = useSafeAreaInsets();
  const [imageError, setImageError] = useState(false);

  const dragY = useSharedValue(0);
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const panX = useSharedValue(0);
  const panY = useSharedValue(0);
  const savedPanX = useSharedValue(0);
  const savedPanY = useSharedValue(0);

  useEffect(() => {
    setImageError(false);
    dragY.value = 0;
    scale.value = 1;
    savedScale.value = 1;
    panX.value = 0;
    panY.value = 0;
    savedPanX.value = 0;
    savedPanY.value = 0;
  }, [post?.id, post?.thumbnailUrl, dragY, scale, savedScale, panX, panY, savedPanX, savedPanY]);

  const handleDismissFromGesture = () => {
    triggerLightHaptic();
    onClose();
  };

  const composedGesture = useMemo(() => {
    const isNative = Platform.OS !== 'web';

    const doubleTap = Gesture.Tap()
      .enabled(isNative)
      .numberOfTaps(2)
      .maxDuration(260)
      .onEnd(() => {
        if (scale.value > 1.15) {
          scale.value = withSpring(1, { damping: 18, stiffness: 240 });
          savedScale.value = 1;
          panX.value = withSpring(0, { damping: 18, stiffness: 240 });
          panY.value = withSpring(0, { damping: 18, stiffness: 240 });
          savedPanX.value = 0;
          savedPanY.value = 0;
        } else {
          scale.value = withSpring(DOUBLE_TAP_ZOOM, { damping: 18, stiffness: 240 });
          savedScale.value = DOUBLE_TAP_ZOOM;
        }
      });

    const singleTap = Gesture.Tap()
      .enabled(isNative)
      .numberOfTaps(1)
      .onEnd(() => {
        if (scale.value <= 1.05) {
          scheduleOnRN(handleDismissFromGesture);
        }
      });

    const pinch = Gesture.Pinch()
      .enabled(isNative)
      .onUpdate((e) => {
        const next = Math.max(0.85, Math.min(MAX_ZOOM, savedScale.value * e.scale));
        scale.value = next;
      })
      .onEnd(() => {
        if (scale.value < 1.05) {
          scale.value = withSpring(1, { damping: 18, stiffness: 240 });
          savedScale.value = 1;
          panX.value = withSpring(0, { damping: 18, stiffness: 240 });
          panY.value = withSpring(0, { damping: 18, stiffness: 240 });
          savedPanX.value = 0;
          savedPanY.value = 0;
        } else {
          const clamped = Math.min(MAX_ZOOM, scale.value);
          scale.value = clamped;
          savedScale.value = clamped;
        }
      });

    const pan = Gesture.Pan()
      .enabled(isNative)
      .minDistance(8)
      .onUpdate((e) => {
        if (scale.value > 1.05) {
          const maxOffset = (scale.value - 1) * 180;
          panX.value = Math.max(
            -maxOffset,
            Math.min(maxOffset, savedPanX.value + e.translationX)
          );
          panY.value = Math.max(
            -maxOffset * 1.4,
            Math.min(maxOffset * 1.4, savedPanY.value + e.translationY)
          );
        } else {
          dragY.value = e.translationY;
        }
      })
      .onEnd((e) => {
        if (scale.value > 1.05) {
          savedPanX.value = panX.value;
          savedPanY.value = panY.value;
          return;
        }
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
      });

    return Gesture.Simultaneous(
      pinch,
      pan,
      Gesture.Exclusive(doubleTap, singleTap)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose]);

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      Math.abs(dragY.value),
      [0, 220],
      [1, 0.25],
      Extrapolation.CLAMP
    ),
  }));

  const chromeAnimatedStyle = useAnimatedStyle(() => {
    const dragFade = interpolate(
      Math.abs(dragY.value),
      [0, 90],
      [1, 0],
      Extrapolation.CLAMP
    );
    const zoomFade = interpolate(scale.value, [1.05, 1.35], [1, 0], Extrapolation.CLAMP);
    return {
      opacity: Math.min(dragFade, zoomFade),
    };
  });

  const imageAnimatedStyle = useAnimatedStyle(() => {
    const dismissScale = interpolate(
      Math.abs(dragY.value),
      [0, 240],
      [1, 0.84],
      Extrapolation.CLAMP
    );
    return {
      transform: [
        { translateX: panX.value },
        { translateY: panY.value + dragY.value },
        { scale: scale.value * dismissScale },
      ],
    };
  });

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
                {Platform.OS !== 'web'
                  ? ' · 雙指或雙擊放大 · 上下滑關閉'
                  : ' · 點擊外部或按 Esc 關閉'}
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

          {/* Full Uncropped Image Stage with Pinch-to-Zoom + Double-Tap + Swipe-to-Dismiss */}
          <GestureDetector gesture={composedGesture}>
            <View style={styles.imageStage}>
              {imageError ? (
                <View style={styles.errorBox}>
                  <RefreshCw size={22} color="#FAF7F2" />
                  <Text style={[styles.errorTitle, { fontFamily: fonts.sansBold }]}>
                    圖片連結已過期
                  </Text>
                  <Text style={[styles.errorSub, { fontFamily: fonts.sansRegular }]}>
                    可回到卡片點「重新載入」，或直接開啟 Threads 原文檢視
                  </Text>
                </View>
              ) : Platform.OS === 'web' ? (
                <Pressable style={styles.imageFrame} onPress={onClose}>
                  <Image
                    source={{ uri: post.thumbnailUrl }}
                    style={styles.fullImage}
                    contentFit="contain"
                    transition={150}
                    onError={() => setImageError(true)}
                  />
                </Pressable>
              ) : (
                <Animated.View
                  entering={ZoomIn.duration(180)}
                  style={[styles.imageFrame, imageAnimatedStyle]}
                >
                  <Image
                    source={{ uri: post.thumbnailUrl }}
                    style={styles.fullImage}
                    contentFit="contain"
                    transition={150}
                    onError={() => setImageError(true)}
                  />
                </Animated.View>
              )}
            </View>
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
    overflow: 'hidden',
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
  errorBox: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 28,
  },
  errorTitle: {
    color: '#FAF7F2',
    fontSize: 15.5,
  },
  errorSub: {
    color: 'rgba(250, 247, 242, 0.72)',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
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
