import { Image } from 'expo-image';
import { Sparkles } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COMPANION_IMAGES } from '@/src/services/companionAssets';
import { COMPANION_DRAW_COST } from '@/src/services/companions';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { CompanionState } from '@/src/types/models';
import { triggerLightHaptic } from '@/src/utils/haptics';

interface CompanionBadgeProps {
  companionState: CompanionState;
  onPress: () => void;
}

const SIZE = 34;
const STROKE = 2.2;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const CompanionBadge: React.FC<CompanionBadgeProps> = ({
  companionState,
  onPress,
}) => {
  const { colors } = useEditorialTheme();
  const canDraw = companionState.points >= COMPANION_DRAW_COST;
  const progress = Math.min(1, companionState.points / COMPANION_DRAW_COST);
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);
  const activeImg = companionState.activeCompanionId
    ? COMPANION_IMAGES[companionState.activeCompanionId]
    : null;

  return (
    <Pressable
      onPress={() => {
        triggerLightHaptic();
        onPress();
      }}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={
        canDraw
          ? '開啟紙藝小夥伴，已可摺新夥伴'
          : `開啟紙藝小夥伴，目前紙箋 ${companionState.points} 張`
      }
      style={({ pressed }) => [
        styles.wrapper,
        { opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.95 : 1 }] },
      ]}
    >
      <Svg
        width={SIZE}
        height={SIZE}
        style={styles.ringSvg}
        pointerEvents="none"
      >
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={colors.borderSubtle}
          strokeWidth={STROKE}
          fill="none"
        />
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={colors.accent}
          strokeWidth={STROKE}
          strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          rotation={-90}
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
      </Svg>

      <View
        style={[
          styles.avatarContainer,
          { backgroundColor: colors.bgSurface },
        ]}
      >
        {activeImg ? (
          <Image
            source={activeImg}
            style={styles.avatarImage}
            contentFit="cover"
          />
        ) : (
          <Sparkles size={14} color={colors.accent} strokeWidth={2} />
        )}
      </View>

      {canDraw ? (
        <View
          style={[
            styles.readyDot,
            {
              backgroundColor: colors.accent,
              borderColor: colors.bgCanvas,
            },
          ]}
        />
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ringSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  avatarContainer: {
    width: SIZE - 8,
    height: SIZE - 8,
    borderRadius: (SIZE - 8) / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  readyDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
});
