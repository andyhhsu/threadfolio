import React, { createContext, useContext, useMemo } from 'react';
import { Platform, useColorScheme, type ViewStyle } from 'react-native';
import {
  DARK_COLORS,
  FONTS,
  LIGHT_COLORS,
  RADII,
  SPACING,
  type EditorialColors,
} from '@/src/theme/tokens';
import type { ThemePreference } from '@/src/types/models';

export interface EditorialTheme {
  isDark: boolean;
  preference: ThemePreference;
  colors: EditorialColors;
  fonts: typeof FONTS;
  radii: typeof RADII;
  spacing: typeof SPACING;
  cardShadow: ViewStyle;
  floatingShadow: ViewStyle;
}

const ThemeContext = createContext<EditorialTheme | null>(null);

interface Props {
  preference: ThemePreference;
  children: React.ReactNode;
}

export function EditorialThemeProvider({ preference, children }: Props) {
  const systemScheme = useColorScheme();

  const theme = useMemo<EditorialTheme>(() => {
    const isDark =
      preference === 'dark'
        ? true
        : preference === 'light'
          ? false
          : systemScheme === 'dark';

    const colors = isDark ? DARK_COLORS : LIGHT_COLORS;

    const cardShadow: ViewStyle =
      Platform.OS === 'web'
        ? ({
            boxShadow: isDark
              ? '0 6px 20px rgba(11, 10, 9, 0.36)'
              : '0 4px 18px rgba(42, 33, 24, 0.048)',
          } as unknown as ViewStyle)
        : {
            shadowColor: colors.shadowColor,
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: isDark ? 0.26 : 0.055,
            shadowRadius: 14,
            elevation: isDark ? 3 : 2,
          };

    const floatingShadow: ViewStyle =
      Platform.OS === 'web'
        ? ({
            boxShadow: isDark
              ? '0 12px 32px rgba(11, 10, 9, 0.56)'
              : '0 12px 30px rgba(42, 33, 24, 0.16)',
          } as unknown as ViewStyle)
        : {
            shadowColor: colors.shadowColor,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: isDark ? 0.45 : 0.16,
            shadowRadius: 20,
            elevation: 8,
          };

    return {
      isDark,
      preference,
      colors,
      fonts: FONTS,
      radii: RADII,
      spacing: SPACING,
      cardShadow,
      floatingShadow,
    };
  }, [preference, systemScheme]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useEditorialTheme(): EditorialTheme {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useEditorialTheme must be used within EditorialThemeProvider');
  }
  return ctx;
}
