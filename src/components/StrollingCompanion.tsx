import { Image } from 'expo-image';
import { ChevronRight } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  type LayoutChangeEvent,
  Platform,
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
import { RiveWebPlayer } from '@/src/components/RiveWebPlayer';
import { COMPANION_SPRITES } from '@/src/services/companionAssets';
import {
  COMPANION_BY_ID,
  getUnlockedQuotes,
} from '@/src/services/companions';
import {
  hasRiveCompanion,
  RIVE_COMPANION_SRC,
} from '@/src/services/riveAssets';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { CompanionState } from '@/src/types/models';
import { triggerLightHaptic } from '@/src/utils/haptics';

interface StrollingCompanionProps {
  companionState: CompanionState;
  totalPostsCount: number;
  onOpenStudio: () => void;
}

type PuppetBehavior =
  | 'stroll'
  | 'dash'
  | 'doubleHop'
  | 'nap'
  | 'lookAround'
  | 'paperSpin'
  | 'idle';

const SPRITE_SIZE = 50;
const EDGE_PADDING = 18;

/**
 * Natural horizontal facing direction of each generated figurine (+1 = faces right, -1 = faces left).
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
  'christmas-penguin': -1,
  'christmas-snowman': -1,
  'christmas-reindeer': 1,
};

function pickNextBehavior(last: PuppetBehavior): PuppetBehavior {
  const weighted: Array<{ id: PuppetBehavior; w: number }> = [
    { id: 'stroll', w: 30 },
    { id: 'idle', w: 18 },
    { id: 'lookAround', w: 16 },
    { id: 'nap', w: 14 },
    { id: 'doubleHop', w: 10 },
    { id: 'dash', w: 7 },
    { id: 'paperSpin', w: 5 },
  ];
  const candidates = weighted.filter((b) => b.id !== last);
  const total = candidates.reduce((acc, b) => acc + b.w, 0);
  let r = Math.random() * total;
  for (const item of candidates) {
    r -= item.w;
    if (r <= 0) return item.id;
  }
  return 'stroll';
}

export const StrollingCompanion: React.FC<StrollingCompanionProps> = ({
  companionState,
  totalPostsCount,
  onOpenStudio,
}) => {
  const { colors, fonts, radii, cardShadow, isDark } = useEditorialTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const [whisperText, setWhisperText] = useState<string | null>(null);
  const [badgeGlyph, setBadgeGlyph] = useState<string>('♥');
  const [isNapping, setIsNapping] = useState(false);
  const [isWalking, setIsWalking] = useState(false);
  const [riveTapSeq, setRiveTapSeq] = useState(0);
  const [riveCheerSeq, setRiveCheerSeq] = useState(0);
  const [riveFailed, setRiveFailed] = useState(false);

  const quoteCursorRef = useRef(0);
  const whisperTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const behaviorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentXRef = useRef(26);
  const lastBehaviorRef = useRef<PuppetBehavior>('idle');
  const prevPostsCountRef = useRef(totalPostsCount);

  const activeId = companionState.activeCompanionId;
  const activeDef = activeId ? COMPANION_BY_ID[activeId] : null;
  const activeOwned = activeId ? companionState.owned[activeId] : null;
  const spriteSource = activeId ? COMPANION_SPRITES[activeId] : null;
  const useRivePuppet = hasRiveCompanion(activeId) && !riveFailed;

  useEffect(() => {
    setRiveFailed(false);
  }, [activeId]);

  const unlockedQuotes = useMemo(() => {
    if (!activeDef || !activeOwned) return [];
    return getUnlockedQuotes(activeDef.id, activeOwned.count);
  }, [activeDef, activeOwned]);

  // 60fps UI-thread animated values
  const posX = useSharedValue(26);
  const facing = useSharedValue(1);
  const hopY = useSharedValue(0);
  const tiltDeg = useSharedValue(0);
  const spinDeg = useSharedValue(0);
  const breathScaleY = useSharedValue(1);
  const tapJumpY = useSharedValue(0);
  const fxOpacity = useSharedValue(0);
  const fxY = useSharedValue(0);
  const zzzOpacity = useSharedValue(0);
  const zzzY = useSharedValue(0);

  const triggerFloatingGlyph = (glyph: string) => {
    setBadgeGlyph(glyph);
    fxY.value = 0;
    fxOpacity.value = 1;
    fxY.value = withTiming(-26, { duration: 820, easing: Easing.out(Easing.cubic) });
    fxOpacity.value = withSequence(
      withDelay(340, withTiming(0, { duration: 480 }))
    );
  };

  // Live Save Celebration whenever user adds a brand-new Threads post!
  useEffect(() => {
    if (totalPostsCount > prevPostsCountRef.current && activeId) {
      setIsNapping(false);
      setIsWalking(false);
      setRiveCheerSeq((n) => n + 1);
      cancelAnimation(zzzOpacity);
      zzzOpacity.value = 0;
      breathScaleY.value = withTiming(1, { duration: 100 });
      tapJumpY.value = withSequence(
        withTiming(-15, { duration: 120, easing: Easing.out(Easing.quad) }),
        withSpring(0, { damping: 10, stiffness: 240 }),
        withTiming(-12, { duration: 110, easing: Easing.out(Easing.quad) }),
        withSpring(0, { damping: 10, stiffness: 220 })
      );
      triggerFloatingGlyph('+1 ✦');
    }
    prevPostsCountRef.current = totalPostsCount;
  }, [totalPostsCount, activeId, breathScaleY, tapJumpY, zzzOpacity]);

  // 7-Behavior Personality State Machine
  useEffect(() => {
    if (!activeId || trackWidth <= SPRITE_SIZE + EDGE_PADDING * 2) return;

    let cancelled = false;
    const minX = EDGE_PADDING;
    const maxX = Math.max(minX + 24, trackWidth - SPRITE_SIZE - EDGE_PADDING);
    const naturalDir = NATURAL_FACING[activeId] ?? 1;

    const clampedStart = Math.min(maxX, Math.max(minX, currentXRef.current));
    currentXRef.current = clampedStart;
    posX.value = clampedStart;

    const stopSleepFx = () => {
      setIsNapping(false);
      cancelAnimation(zzzOpacity);
      cancelAnimation(zzzY);
      zzzOpacity.value = 0;
    };

    const scheduleNext = (delayMs: number) => {
      if (cancelled) return;
      behaviorTimerRef.current = setTimeout(() => {
        if (cancelled) return;
        const next = pickNextBehavior(lastBehaviorRef.current);
        lastBehaviorRef.current = next;
        runBehavior(next);
      }, delayMs);
    };

    const pickTargetX = (minDist: number) => {
      const fromX = currentXRef.current;
      let target = minX + Math.random() * (maxX - minX);
      if (Math.abs(target - fromX) < minDist) {
        target = fromX > (minX + maxX) / 2 ? minX + 10 : maxX - 10;
      }
      return target;
    };

    const runBehavior = (behavior: PuppetBehavior) => {
      if (cancelled) return;
      stopSleepFx();
      setIsWalking(behavior === 'stroll' || behavior === 'dash');
      cancelAnimation(hopY);
      cancelAnimation(tiltDeg);
      cancelAnimation(breathScaleY);
      cancelAnimation(spinDeg);
      spinDeg.value = 0;

      if (behavior === 'stroll') {
        const targetX = pickTargetX(65);
        const distance = Math.abs(targetX - currentXRef.current);
        const moveDir: 1 | -1 = targetX >= currentXRef.current ? 1 : -1;
        facing.value = withTiming(moveDir * naturalDir, { duration: 170 });
        breathScaleY.value = withTiming(1, { duration: 120 });

        const durationMs = Math.min(4600, Math.max(2200, Math.round((distance / 44) * 1000)));
        const hops = Math.max(2, Math.floor(durationMs / 340));
        hopY.value = withRepeat(
          withSequence(
            withTiming(-5.5, { duration: 170, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 170, easing: Easing.in(Easing.quad) })
          ),
          hops,
          false
        );
        tiltDeg.value = withRepeat(
          withSequence(
            withTiming(-4.2, { duration: 170, easing: Easing.inOut(Easing.sin) }),
            withTiming(4.2, { duration: 170, easing: Easing.inOut(Easing.sin) })
          ),
          hops,
          true
        );
        posX.value = withTiming(targetX, {
          duration: durationMs,
          easing: Easing.inOut(Easing.quad),
        });
        currentXRef.current = targetX;
        scheduleNext(durationMs + 220);
        return;
      }

      if (behavior === 'dash') {
        const targetX = pickTargetX(110);
        const distance = Math.abs(targetX - currentXRef.current);
        const moveDir: 1 | -1 = targetX >= currentXRef.current ? 1 : -1;
        facing.value = withTiming(moveDir * naturalDir, { duration: 120 });
        breathScaleY.value = withTiming(0.95, { duration: 100 });

        const durationMs = Math.min(1850, Math.max(950, Math.round((distance / 115) * 1000)));
        const hops = Math.max(3, Math.floor(durationMs / 200));
        hopY.value = withRepeat(
          withSequence(
            withTiming(-7.5, { duration: 100, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 100, easing: Easing.in(Easing.quad) })
          ),
          hops,
          false
        );
        // Lean forward during dash, then playful brake tilt on arrival
        tiltDeg.value = withSequence(
          withTiming(moveDir * 10, { duration: Math.max(200, durationMs - 140) }),
          withTiming(-moveDir * 6, { duration: 120 }),
          withSpring(0, { damping: 10, stiffness: 200 })
        );
        posX.value = withTiming(targetX, {
          duration: durationMs,
          easing: Easing.out(Easing.cubic),
        });
        currentXRef.current = targetX;
        scheduleNext(durationMs + 550);
        return;
      }

      if (behavior === 'doubleHop') {
        breathScaleY.value = withTiming(1, { duration: 100 });
        hopY.value = withSequence(
          withTiming(-11, { duration: 150, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 150, easing: Easing.in(Easing.quad) }),
          withDelay(90, withTiming(-13, { duration: 160, easing: Easing.out(Easing.quad) })),
          withSpring(0, { damping: 10, stiffness: 220 })
        );
        tiltDeg.value = withSequence(
          withTiming(-6, { duration: 150 }),
          withTiming(6, { duration: 240 }),
          withSpring(0, { damping: 12, stiffness: 180 })
        );
        triggerFloatingGlyph('✦');
        scheduleNext(1900 + Math.floor(Math.random() * 1000));
        return;
      }

      if (behavior === 'lookAround') {
        hopY.value = withTiming(0, { duration: 140 });
        breathScaleY.value = withTiming(1.02, { duration: 240 });
        const curFace = facing.value >= 0 ? 1 : -1;
        facing.value = withSequence(
          withDelay(300, withTiming(-curFace, { duration: 160 })),
          withDelay(780, withTiming(curFace, { duration: 160 })),
          withDelay(650, withTiming(-curFace, { duration: 160 }))
        );
        tiltDeg.value = withSequence(
          withDelay(320, withTiming(6, { duration: 260 })),
          withDelay(680, withTiming(-5.5, { duration: 260 })),
          withDelay(520, withTiming(0, { duration: 260 }))
        );
        scheduleNext(2800 + Math.floor(Math.random() * 900));
        return;
      }

      if (behavior === 'paperSpin') {
        hopY.value = withSequence(
          withTiming(-14, { duration: 220, easing: Easing.out(Easing.quad) }),
          withSpring(0, { damping: 10, stiffness: 200 })
        );
        spinDeg.value = withTiming(360, {
          duration: 460,
          easing: Easing.out(Easing.cubic),
        });
        triggerFloatingGlyph('✦');
        scheduleNext(1800 + Math.floor(Math.random() * 900));
        return;
      }

      if (behavior === 'nap') {
        setIsNapping(true);
        hopY.value = withTiming(2, { duration: 400 });
        tiltDeg.value = withTiming(4, { duration: 500 });
        breathScaleY.value = withRepeat(
          withSequence(
            withTiming(0.87, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
            withTiming(0.93, { duration: 1600, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          true
        );
        zzzOpacity.value = withRepeat(
          withSequence(
            withTiming(0.85, { duration: 700 }),
            withTiming(0, { duration: 1100 })
          ),
          -1,
          false
        );
        zzzY.value = withRepeat(
          withSequence(
            withTiming(-18, { duration: 1800, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 0 })
          ),
          -1,
          false
        );
        scheduleNext(5200 + Math.floor(Math.random() * 2400));
        return;
      }

      // Default: calm idle breathing
      hopY.value = withTiming(0, { duration: 180 });
      tiltDeg.value = withTiming(0, { duration: 260 });
      breathScaleY.value = withRepeat(
        withSequence(
          withTiming(1.035, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.99, { duration: 1500, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      scheduleNext(3400 + Math.floor(Math.random() * 2200));
    };

    // Gentle idle on mount, then first stroll
    runBehavior('idle');
    if (behaviorTimerRef.current) clearTimeout(behaviorTimerRef.current);
    behaviorTimerRef.current = setTimeout(() => {
      lastBehaviorRef.current = 'stroll';
      runBehavior('stroll');
    }, 1400);

    return () => {
      cancelled = true;
      if (behaviorTimerRef.current) clearTimeout(behaviorTimerRef.current);
      cancelAnimation(posX);
      cancelAnimation(hopY);
      cancelAnimation(tiltDeg);
      cancelAnimation(spinDeg);
      cancelAnimation(breathScaleY);
      cancelAnimation(zzzOpacity);
      cancelAnimation(zzzY);
    };
  }, [activeId, trackWidth, posX, facing, hopY, tiltDeg, spinDeg, breathScaleY, zzzOpacity, zzzY]);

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
    setRiveTapSeq((n) => n + 1);

    if (isNapping) {
      // Adorable startled wake-up hop!
      setIsNapping(false);
      cancelAnimation(zzzOpacity);
      zzzOpacity.value = 0;
      breathScaleY.value = withTiming(1, { duration: 120 });
      tapJumpY.value = withSequence(
        withTiming(-18, { duration: 120, easing: Easing.out(Easing.quad) }),
        withSpring(0, { damping: 8, stiffness: 240 })
      );
      triggerFloatingGlyph('！');
      setWhisperText('唔…被你抓到在打盹了！');
    } else {
      const reactionRoll = Math.random();
      if (reactionRoll < 0.35) {
        // Shy wiggle + sparkle
        tiltDeg.value = withSequence(
          withTiming(-9, { duration: 90 }),
          withTiming(9, { duration: 120 }),
          withTiming(-6, { duration: 100 }),
          withSpring(0, { damping: 12, stiffness: 200 })
        );
        triggerFloatingGlyph('✦');
      } else {
        // Joyful hop + heart
        tapJumpY.value = withSequence(
          withTiming(-15, { duration: 130, easing: Easing.out(Easing.quad) }),
          withSpring(0, { damping: 9, stiffness: 220 })
        );
        triggerFloatingGlyph('♥');
      }

      if (unlockedQuotes.length > 0) {
        const nextQuote = unlockedQuotes[quoteCursorRef.current % unlockedQuotes.length];
        quoteCursorRef.current += 1;
        setWhisperText(nextQuote);
      }
    }

    if (whisperTimerRef.current) clearTimeout(whisperTimerRef.current);
    whisperTimerRef.current = setTimeout(() => {
      setWhisperText(null);
    }, 3800);
  };

  const puppetContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: posX.value }],
  }));

  const puppetBodyStyle = useAnimatedStyle(() => {
    // When Rive's 3-bone mesh rig drives breathing/waddle/hop on Web,
    // keep only horizontal facing flip + paperSpin so both engines never double-transform!
    if (Platform.OS === 'web' && activeId && Boolean(RIVE_COMPANION_SRC[activeId])) {
      return {
        transform: [
          { scaleX: facing.value },
          { rotate: `${spinDeg.value}deg` },
        ],
      };
    }
    return {
      transform: [
        { translateY: hopY.value + tapJumpY.value },
        { scaleX: facing.value },
        { scaleY: breathScaleY.value },
        { rotate: `${tiltDeg.value + spinDeg.value}deg` },
      ],
    };
  });

  const shadowStyle = useAnimatedStyle(() => {
    const lift = Math.max(0, -(hopY.value + tapJumpY.value));
    const scale = Math.max(0.55, 1 - lift / 28);
    const opacity = Math.max(0.08, (isDark ? 0.42 : 0.2) - lift / 90);
    return {
      transform: [{ scaleX: scale }, { scaleY: scale }],
      opacity,
    };
  });

  const fxStyle = useAnimatedStyle(() => ({
    opacity: fxOpacity.value,
    transform: [{ translateY: fxY.value }],
  }));

  const zzzStyle = useAnimatedStyle(() => ({
    opacity: zzzOpacity.value,
    transform: [{ translateY: zzzY.value }],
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
                { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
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
        {/* Floating reaction glyph (♥ / ✦ / +1 ✦ / ！) */}
        <Animated.Text
          pointerEvents="none"
          style={[
            styles.floatingFx,
            { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
            fxStyle,
          ]}
        >
          {badgeGlyph}
        </Animated.Text>

        {/* Soft floating zZ while napping */}
        <Animated.Text
          pointerEvents="none"
          style={[
            styles.floatingZzz,
            { color: colors.textMuted, fontFamily: fonts.sansMedium },
            zzzStyle,
          ]}
        >
          zZ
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
          accessibilityLabel={`${activeDef.name}，輕點互動`}
        >
          <Animated.View style={[styles.spriteFrame, puppetBodyStyle]}>
            {useRivePuppet && activeId ? (
              <View style={styles.riveCanvasOffset}>
                <RiveWebPlayer
                  src={RIVE_COMPANION_SRC[activeId]}
                  stateMachines="CompanionSM"
                  width={SPRITE_SIZE + 12}
                  height={SPRITE_SIZE + 12}
                  booleans={{ isWalking, isNapping }}
                  triggers={{ tap: riveTapSeq, cheer: riveCheerSeq }}
                  onError={() => setRiveFailed(true)}
                />
              </View>
            ) : (
              <Image
                source={spriteSource}
                style={styles.spriteImage}
                contentFit="contain"
              />
            )}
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
  floatingFx: {
    position: 'absolute',
    top: -6,
    fontSize: 12.5,
    zIndex: 8,
  },
  floatingZzz: {
    position: 'absolute',
    top: 2,
    right: -4,
    fontSize: 11,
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
  riveCanvasOffset: {
    width: SPRITE_SIZE + 12,
    height: SPRITE_SIZE + 12,
    marginLeft: -6,
    marginTop: -8,
  },
  spriteImage: {
    width: '100%',
    height: '100%',
  },
});
