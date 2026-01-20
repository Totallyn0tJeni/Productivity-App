import React from "react";
import { View, StyleSheet, Pressable, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ProgressRing } from "@/components/ProgressRing";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface TimerDisplayProps {
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  onToggle: () => void;
  onReset: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function TimerDisplay({
  remainingSeconds,
  totalSeconds,
  isRunning,
  onToggle,
  onReset,
}: TimerDisplayProps) {
  const { theme, isDark } = useTheme();
  const scale = useSharedValue(1);

  const progress =
    totalSeconds > 0
      ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100
      : 0;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onToggle();
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.timerCircle,
          {
            borderColor: theme.glassBorder,
            shadowColor: theme.shadowColor,
          },
        ]}
      >
        {Platform.OS === "ios" ? (
          <BlurView
            intensity={40}
            tint={isDark ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <View
            style={[StyleSheet.absoluteFill, { backgroundColor: theme.surface }]}
          />
        )}
        <ProgressRing progress={progress} size={260} strokeWidth={10}>
          <ThemedText type="display" style={styles.time}>
            {formatTime(remainingSeconds)}
          </ThemedText>
          <ThemedText
            type="caption"
            style={{ color: theme.textSecondary, marginTop: Spacing.sm }}
          >
            {isRunning ? "Stay focused" : "Ready when you are"}
          </ThemedText>
        </ProgressRing>
      </View>

      <View style={styles.controls}>
        <AnimatedPressable
          onPress={handleToggle}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.mainButton, animatedStyle]}
          testID="timer-toggle-button"
        >
          <LinearGradient
            colors={
              isRunning
                ? [theme.secondary, "#B89A7A"]
                : [theme.primary, "#5A7A6D"]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Feather
            name={isRunning ? "pause" : "play"}
            size={32}
            color={theme.buttonText}
          />
        </AnimatedPressable>

        {remainingSeconds < totalSeconds || isRunning ? (
          <Pressable
            onPress={onReset}
            style={[
              styles.resetButton,
              {
                backgroundColor: theme.backgroundTertiary,
                borderColor: theme.glassBorder,
              },
            ]}
            testID="timer-reset-button"
          >
            <Feather name="rotate-ccw" size={20} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  timerCircle: {
    width: 300,
    height: 300,
    borderRadius: 150,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    overflow: "hidden",
    ...Shadows.card,
  },
  time: {
    fontSize: 52,
    lineHeight: 60,
    letterSpacing: 2,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing["3xl"],
    gap: Spacing.lg,
  },
  mainButton: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    ...Shadows.fab,
  },
  resetButton: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
