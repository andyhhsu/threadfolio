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
              ? '0 4px 18px rgba(0, 0, 0, 0.35)'
              : '0 4px 20px rgba(42, 33, 24, 0.06)',
          } as unknown as ViewStyle)
        : {
            shadowColor: colors.shadowColor,
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: isDark ? 0.28 : 0.07,
            shadowRadius: 12,
            elevation: isDark ? 3 : 2,
          };

    const floatingShadow: ViewStyle =
      Platform.OS === 'web'
        ? ({
            boxShadow: isDark
              ? '0 10px 30px rgba(0, 0, 0, 0.55)'
              : '0 10px 28px rgba(42, 33, 24, 0.16)',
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
