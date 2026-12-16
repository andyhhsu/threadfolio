import { Image } from 'expo-image';
import { ChevronRight } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { COMPANION_SPRITES } from '@/src/services/companionAssets';
import {
  COMPANION_BY_ID,
  getUnlockedQuotes,
} from '@/src/services/companions';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { CompanionState } from '@/src/types/models';
import { triggerLightHaptic } from '@/src/utils/haptics';

interface StrollingCompanionProps {
  companionState: CompanionState;
  onOpenStudio: () => void;
}

const SPRITE_SIZE = 50;
const EDGE_PADDING = 18;

/**
 * Natural horizontal facing direction of each generated figurine (+1 = faces right, -1 = faces left).
 * Ensures the paper puppet always flips smoothly to face the direction it walks!
 */
const NATURAL_FACING: Record<string, 1 | -1> = {
  'paper-kitten': 1,
  'paper-crane': -1,
  'paper-duck': -1,
  'paper-squirrel': 1,
  'paper-bear': 1,
  'paper-rabbit': 1,
  'coffee-shiba': 1,
  'glasses-fox': 1,
  'matcha-frog': -1,
  'lantern-hedgehog': 1,
  'gold-owl': 1,
  'gold-deer': -1,
};

export const StrollingCompanion: React.FC<StrollingCompanionProps> = ({
  companionState,
  onOpenStudio,
}) => {
  const { colors, fonts, radii, cardShadow, isDark } = useEditorialTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const [whisperText, setWhisperText] = useState<string | null>(null);
  const quoteCursorRef = useRef(0);
  const whisperTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const walkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentXRef = useRef(26);

  const activeId = companionState.activeCompanionId;
  const activeDef = activeId ? COMPANION_BY_ID[activeId] : null;
  const activeOwned = activeId ? companionState.owned[activeId] : null;
  const spriteSource = activeId ? COMPANION_SPRITES[activeId] : null;

  const unlockedQuotes = useMemo(() => {
    if (!activeDef || !activeOwned) return [];
    return getUnlockedQuotes(activeDef.id, activeOwned.count);
  }, [activeDef, activeOwned]);

  // 60fps UI-thread animated values
  const posX = useSharedValue(26);
  const facing = useSharedValue(1);
  const hopY = useSharedValue(0);
  const tiltDeg = useSharedValue(0);
  const breathScaleY = useSharedValue(1);
  const tapJumpY = useSharedValue(0);
  const heartOpacity = useSharedValue(0);
  const heartY = useSharedValue(0);

  // Autonomous Paper-Puppet Stroll <-> Rest physics loop
  useEffect(() => {
    if (!activeId || trackWidth <= SPRITE_SIZE + EDGE_PADDING * 2) return;

    let cancelled = false;
    const minX = EDGE_PADDING;
    const maxX = Math.max(minX + 20, trackWidth - SPRITE_SIZE - EDGE_PADDING);
    const naturalDir = NATURAL_FACING[activeId] ?? 1;

    // Clamp initial X within measured width
    const clampedStart = Math.min(maxX, Math.max(minX, currentXRef.current));
    currentXRef.current = clampedStart;
    posX.value = clampedStart;

    const enterIdle = () => {
      if (cancelled) return;
      cancelAnimation(hopY);
      cancelAnimation(tiltDeg);
      hopY.value = withTiming(0, { duration: 180 });
      // Calm resting breathing + gentle curious head tilt
      breathScaleY.value = withRepeat(
        withSequence(
          withTiming(1.035, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.99, { duration: 1500, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      tiltDeg.value = withSequence(
        withDelay(900, withTiming(3.2, { duration: 420, easing: Easing.inOut(Easing.sin) })),
        withDelay(700, withTiming(-2.2, { duration: 460, easing: Easing.inOut(Easing.sin) })),
        withDelay(600, withTiming(0, { duration: 380, easing: Easing.inOut(Easing.sin) }))
      );

      const restMs = 4200 + Math.floor(Math.random() * 2600);
      walkTimerRef.current = setTimeout(startStroll, restMs);
    };

    const startStroll = () => {
      if (cancelled) return;
      const fromX = currentXRef.current;
      // Pick a pleasant target at least 65px away so every stroll looks deliberate
      let targetX = minX + Math.random() * (maxX - minX);
      if (Math.abs(targetX - fromX) < 65) {
        targetX = fromX > (minX + maxX) / 2 ? minX + 12 : maxX - 12;
      }

      const distance = Math.abs(targetX - fromX);
      const moveDir: 1 | -1 = targetX >= fromX ? 1 : -1;
      // Paper-Mario style crisp 2D turn toward direction of motion
      const targetScaleX = moveDir * naturalDir;
      facing.value = withTiming(targetScaleX, { duration: 180, easing: Easing.out(Easing.quad) });

      // Gentle calm stroll speed (~42 px/sec, clamped between 2.4s and 4.8s)
      const durationMs = Math.min(4800, Math.max(2400, Math.round((distance / 42) * 1000)));

      cancelAnimation(breathScaleY);
      breathScaleY.value = withTiming(1, { duration: 120 });

      // Synchronized light paper-puppet hop gait & subtle waddle
      hopY.value = withRepeat(
        withSequence(
          withTiming(-5.5, { duration: 175, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 175, easing: Easing.in(Easing.quad) })
        ),
        Math.max(2, Math.floor(durationMs / 350)),
        false
      );
      tiltDeg.value = withRepeat(
        withSequence(
          withTiming(-4.2, { duration: 175, easing: Easing.inOut(Easing.sin) }),
          withTiming(4.2, { duration: 175, easing: Easing.inOut(Easing.sin) })
        ),
        Math.max(2, Math.floor(durationMs / 350)),
        true
      );

      posX.value = withTiming(targetX, {
        duration: durationMs,
        easing: Easing.inOut(Easing.quad),
      });
      currentXRef.current = targetX;

      walkTimerRef.current = setTimeout(enterIdle, durationMs + 60);
    };

    // Start gently resting for 1.6s on mount, then take first stroll
    enterIdle();
    if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
    walkTimerRef.current = setTimeout(startStroll, 1600);

    return () => {
      cancelled = true;
      if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
      cancelAnimation(posX);
      cancelAnimation(hopY);
      cancelAnimation(tiltDeg);
      cancelAnimation(breathScaleY);
    };
  }, [activeId, trackWidth, posX, facing, hopY, tiltDeg, breathScaleY]);

  useEffect(() => {
    return () => {
      if (whisperTimerRef.current) clearTimeout(whisperTimerRef.current);
    };
  }, []);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (Math.abs(w - trackWidth) > 2) {
      setTrackWidth(w);
    }
  };

  const handleTapPuppet = () => {
    triggerLightHaptic();
    // Joyful spring hop + floating terracotta heart
    tapJumpY.value = withSequence(
      withTiming(-15, { duration: 130, easing: Easing.out(Easing.quad) }),
      withSpring(0, { damping: 9, stiffness: 220 })
    );
    heartY.value = 0;
    heartOpacity.value = 1;
    heartY.value = withTiming(-26, { duration: 760, easing: Easing.out(Easing.cubic) });
    heartOpacity.value = withSequence(
      withDelay(320, withTiming(0, { duration: 440 }))
    );

    if (unlockedQuotes.length > 0) {
      const nextQuote = unlockedQuotes[quoteCursorRef.current % unlockedQuotes.length];
      quoteCursorRef.current += 1;
      setWhisperText(nextQuote);
      if (whisperTimerRef.current) clearTimeout(whisperTimerRef.current);
      whisperTimerRef.current = setTimeout(() => {
        setWhisperText(null);
      }, 3800);
    }
  };

  const puppetContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: posX.value }],
  }));

  const puppetBodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: hopY.value + tapJumpY.value },
      { scaleX: facing.value },
      { scaleY: breathScaleY.value },
      { rotate: `${tiltDeg.value}deg` },
    ],
  }));

  const shadowStyle = useAnimatedStyle(() => {
    const lift = Math.abs(hopY.value + tapJumpY.value);
    const scale = Math.max(0.55, 1 - lift / 28);
    const opacity = Math.max(0.08, (isDark ? 0.42 : 0.2) - lift / 90);
    return {
      transform: [{ scaleX: scale }, { scaleY: scale }],
      opacity,
    };
  });

  const heartStyle = useAnimatedStyle(() => ({
    opacity: heartOpacity.value,
    transform: [{ translateY: heartY.value }],
  }));

  if (!activeDef || !spriteSource) {
    return null;
  }

  return (
    <View style={styles.stageWrap} onLayout={handleLayout} pointerEvents="box-none">
      {/* Auto-fading editorial whisper bubble when tapped */}
      {whisperText ? (
        <Animated.View
          entering={FadeIn.duration(160)}
          exiting={FadeOut.duration(220)}
          style={styles.whisperAnchor}
        >
          <Pressable
            onPress={() => {
              triggerLightHaptic();
              setWhisperText(null);
              onOpenStudio();
            }}
            style={[
              styles.whisperPill,
              cardShadow,
              {
                backgroundColor: colors.bgCard,
                borderColor: colors.borderSubtle,
                borderRadius: radii.pill,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.whisperName,
                { color: colors.accent, fontFamily: fonts.sansBold },
              ]}
            >
              {activeDef.nickname}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                styles.whisperQuote,
                { color: colors.textSecondary, fontFamily: fonts.serifRegular },
              ]}
            >
              「{whisperText}」
            </Text>
            <ChevronRight size={13} color={colors.textMuted} />
          </Pressable>
        </Animated.View>
      ) : null}

      {/* 60fps Paper Puppet perched right on top edge of search bar */}
      <Animated.View style={[styles.puppetSlot, puppetContainerStyle]}>
        {/* Floating terracotta heart on tap */}
        <Animated.Text
          pointerEvents="none"
          style={[
            styles.floatingHeart,
            { color: colors.accent },
            heartStyle,
          ]}
        >
          ♥
        </Animated.Text>

        {/* Dynamic ground contact shadow */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.contactShadow,
            { backgroundColor: isDark ? '#000000' : '#4A3B2C' },
            shadowStyle,
          ]}
        />

        <Pressable
          onPress={handleTapPuppet}
          onLongPress={() => {
            triggerLightHaptic();
            onOpenStudio();
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`${activeDef.name}，輕點聽一句閱讀小語`}
        >
          <Animated.View style={[styles.spriteFrame, puppetBodyStyle]}>
            <Image
              source={spriteSource}
              style={styles.spriteImage}
              contentFit="contain"
            />
          </Animated.View>
        </Pressable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  stageWrap: {
    height: 46,
    marginHorizontal: 16,
    marginBottom: -9,
    zIndex: 6,
    justifyContent: 'flex-end',
    position: 'relative',
  },
  whisperAnchor: {
    position: 'absolute',
    top: -12,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  whisperPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    maxWidth: '94%',
  },
  whisperName: {
    fontSize: 11.5,
  },
  whisperQuote: {
    fontSize: 12,
    flexShrink: 1,
  },
  puppetSlot: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: SPRITE_SIZE,
    height: SPRITE_SIZE,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  floatingHeart: {
    position: 'absolute',
    top: -4,
    fontSize: 13,
    zIndex: 8,
  },
  contactShadow: {
    position: 'absolute',
    bottom: 2,
    width: 28,
    height: 5,
    borderRadius: 99,
  },
  spriteFrame: {
    width: SPRITE_SIZE,
    height: SPRITE_SIZE,
  },
  spriteImage: {
    width: '100%',
    height: '100%',
  },
});
