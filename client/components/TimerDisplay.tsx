import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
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
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const progress =
    totalSeconds > 0
      ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100
      : 0;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 15, stiffness: 150 });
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
      <ProgressRing progress={progress} size={280} strokeWidth={12}>
        <ThemedText type="display" style={styles.time}>
          {formatTime(remainingSeconds)}
        </ThemedText>
        <ThemedText
          type="caption"
          style={{ color: theme.textSecondary, marginTop: Spacing.xs }}
        >
          {isRunning ? "Focus time" : "Ready to focus"}
        </ThemedText>
      </ProgressRing>

      <View style={styles.controls}>
        <AnimatedPressable
          onPress={handleToggle}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[
            styles.mainButton,
            { backgroundColor: isRunning ? theme.secondary : theme.primary },
            animatedStyle,
          ]}
          testID="timer-toggle-button"
        >
          <Feather
            name={isRunning ? "pause" : "play"}
            size={32}
            color={theme.buttonText}
          />
        </AnimatedPressable>

        {(remainingSeconds < totalSeconds || isRunning) ? (
          <Pressable
            onPress={onReset}
            style={[styles.resetButton, { borderColor: theme.border }]}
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
  time: {
    fontSize: 56,
    lineHeight: 64,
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
    ...Shadows.fab,
  },
  resetButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
