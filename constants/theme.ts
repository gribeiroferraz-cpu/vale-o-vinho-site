/**
 * Wine Curator Theme - Burgundy/Wine color palette
 */

import { Platform } from "react-native";

// Primary wine/burgundy colors
const wineColor = "#722F37";
const wineColorLight = "#8B4049";
const wineColorDark = "#5A252C";

// Gold accent for "Best Buy" badge
const goldAccent = "#D4AF37";

export const Colors = {
  light: {
    text: "#1A1A1A",
    textSecondary: "#666666",
    textDisabled: "#999999",
    background: "#FAFAFA",
    card: "#FFFFFF",
    elevated: "#F5F5F5",
    tint: wineColor,
    tintLight: wineColorLight,
    tintDark: wineColorDark,
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: wineColor,
    border: "#E5E5E5",
    gold: goldAccent,
    success: "#34C759",
    warning: "#FF9500",
    error: "#FF3B30",
    // Score colors
    scoreExceptional: wineColor,
    scoreExcellent: wineColorLight,
    scoreVeryGood: "#A65D64",
    scoreGood: "#C07A80",
    scoreRegular: "#999999",
  },
  dark: {
    text: "#FFFFFF",
    textSecondary: "#B3B3B3",
    textDisabled: "#666666",
    background: "#121212",
    card: "#1E1E1E",
    elevated: "#2A2A2A",
    tint: "#E8A8AE",
    tintLight: "#F0C0C4",
    tintDark: "#D08088",
    icon: "#9BA1A6",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: "#E8A8AE",
    border: "#333333",
    gold: goldAccent,
    success: "#32D74B",
    warning: "#FF9F0A",
    error: "#FF453A",
    // Score colors
    scoreExceptional: "#E8A8AE",
    scoreExcellent: "#D08088",
    scoreVeryGood: "#B86870",
    scoreGood: "#A05058",
    scoreRegular: "#666666",
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Spacing system (8pt grid)
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

// Border radius
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

// Get score classification
export function getScoreClassification(score: number): {
  label: string;
  colorKey: keyof typeof Colors.light;
} {
  if (score >= 95) return { label: "Excepcional", colorKey: "scoreExceptional" };
  if (score >= 90) return { label: "Excelente", colorKey: "scoreExcellent" };
  if (score >= 85) return { label: "Muito Bom", colorKey: "scoreVeryGood" };
  if (score >= 80) return { label: "Bom", colorKey: "scoreGood" };
  return { label: "Regular", colorKey: "scoreRegular" };
}

// Wine style labels
export const WineStyleLabels: Record<string, string> = {
  tinto: "Tinto",
  branco: "Branco",
  rose: "Rosé",
  espumante: "Espumante",
};
