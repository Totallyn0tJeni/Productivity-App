import { Platform } from "react-native";

export const Colors = {
  light: {
    primary: "#6B8E7F",
    secondary: "#C9A88A",
    background: "#F0EDE8",
    surface: "rgba(255, 255, 255, 0.65)",
    surfaceSecondary: "rgba(255, 255, 255, 0.45)",
    surfaceSolid: "#FFFFFF",
    glass: "rgba(255, 255, 255, 0.7)",
    glassBorder: "rgba(255, 255, 255, 0.5)",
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
    backgroundRoot: "#F0EDE8",
    backgroundDefault: "rgba(255, 255, 255, 0.65)",
    backgroundSecondary: "rgba(255, 255, 255, 0.45)",
    backgroundTertiary: "rgba(255, 255, 255, 0.25)",
    border: "rgba(255, 255, 255, 0.6)",
    shadowColor: "rgba(107, 142, 127, 0.15)",
  },
  dark: {
    primary: "#8FB3A3",
    secondary: "#D4B89A",
    background: "#1A1D1C",
    surface: "rgba(45, 50, 48, 0.75)",
    surfaceSecondary: "rgba(55, 60, 58, 0.65)",
    surfaceSolid: "#252928",
    glass: "rgba(45, 50, 48, 0.8)",
    glassBorder: "rgba(255, 255, 255, 0.1)",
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
    backgroundDefault: "rgba(45, 50, 48, 0.75)",
    backgroundSecondary: "rgba(55, 60, 58, 0.65)",
    backgroundTertiary: "rgba(65, 70, 68, 0.55)",
    border: "rgba(255, 255, 255, 0.08)",
    shadowColor: "rgba(0, 0, 0, 0.3)",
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
  xs: 12,
  sm: 16,
  md: 20,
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

export const GlassStyles = {
  card: {
    borderWidth: 1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
  },
  cardSubtle: {
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 4,
  },
  fab: {
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
};

export const Shadows = {
  fab: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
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
