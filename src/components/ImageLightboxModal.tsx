import { Image } from 'expo-image';
import { ExternalLink, X } from 'lucide-react-native';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  post,
  onClose,
  onOpenOriginal,
}) => {
  const { colors, fonts, radii } = useEditorialTheme();
  const insets = useSafeAreaInsets();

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
      <Animated.View entering={FadeIn.duration(160)} style={styles.root}>
        {/* Backdrop */}
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="關閉原圖檢視"
        />

        {/* Top Bar */}
        <View
          style={[
            styles.topBar,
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
        </View>

        {/* Full Uncropped Image Stage */}
        <Pressable style={styles.imageStage} onPress={onClose}>
          <Animated.View
            entering={ZoomIn.duration(180)}
            style={styles.imageFrame}
          >
            <Image
              source={{ uri: post.thumbnailUrl }}
              style={styles.fullImage}
              contentFit="contain"
              transition={150}
            />
          </Animated.View>
        </Pressable>

        {/* Bottom Caption + Open Original */}
        <View
          style={[
            styles.bottomBar,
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
        </View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'rgba(15, 13, 11, 0.94)',
    justifyContent: 'space-between',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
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
