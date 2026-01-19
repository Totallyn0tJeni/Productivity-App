import { Platform } from "react-native";

export const Colors = {
  light: {
    primary: "#6B8E7F",
    secondary: "#C9A88A",
    background: "#FAF9F6",
    surface: "#FFFFFF",
    surfaceSecondary: "#F0EDE6",
    text: "#2C3534",
    textSecondary: "#697572",
    textTertiary: "#9CA9A6",
    buttonText: "#FFFFFF",
    tabIconDefault: "#9CA9A6",
    tabIconSelected: "#6B8E7F",
    link: "#6B8E7F",
    success: "#5F9E7C",
    warning: "#D4A574",
    error: "#C07B6B",
    backgroundRoot: "#FAF9F6",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#F0EDE6",
    backgroundTertiary: "#E8E5DD",
    border: "#E8E5DD",
  },
  dark: {
    primary: "#8FB3A3",
    secondary: "#D4B89A",
    background: "#1A1D1C",
    surface: "#252928",
    surfaceSecondary: "#2F3332",
    text: "#F5F5F4",
    textSecondary: "#A8B0AD",
    textTertiary: "#6B7370",
    buttonText: "#FFFFFF",
    tabIconDefault: "#6B7370",
    tabIconSelected: "#8FB3A3",
    link: "#8FB3A3",
    success: "#7AB892",
    warning: "#E0B888",
    error: "#D4928A",
    backgroundRoot: "#1A1D1C",
    backgroundDefault: "#252928",
    backgroundSecondary: "#2F3332",
    backgroundTertiary: "#3A3E3D",
    border: "#3A3E3D",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  "4xl": 48,
  "5xl": 56,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  "2xl": 40,
  "3xl": 50,
  full: 9999,
};

export const Typography = {
  display: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
    fontFamily: "Lora_700Bold",
  },
  heading: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "600" as const,
    fontFamily: "Lora_600SemiBold",
  },
  h1: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
    fontFamily: "Lora_700Bold",
  },
  h2: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700" as const,
    fontFamily: "Lora_700Bold",
  },
  h3: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "600" as const,
    fontFamily: "Lora_600SemiBold",
  },
  h4: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  subheading: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "600" as const,
    fontFamily: "Inter_600SemiBold",
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
    fontFamily: "Inter_400Regular",
  },
  caption: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
    fontFamily: "Inter_400Regular",
  },
  small: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "400" as const,
    fontFamily: "Inter_400Regular",
  },
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
    fontFamily: "Inter_400Regular",
  },
};

export const Shadows = {
  fab: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "Inter_400Regular",
    serif: "Lora_400Regular",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "Inter_400Regular",
    serif: "Lora_400Regular",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "Inter_400Regular, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Lora_400Regular, Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
