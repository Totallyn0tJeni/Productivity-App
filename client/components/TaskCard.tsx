import React from "react";
import { StyleSheet, Pressable, View, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, GlassStyles } from "@/constants/theme";
import { Task } from "@/types/task";

interface TaskCardProps {
  task: Task;
  onPress?: () => void;
  onToggleComplete?: () => void;
  onStartFocus?: () => void;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function TaskCard({
  task,
  onPress,
  onToggleComplete,
  onStartFocus,
}: TaskCardProps) {
  const { theme, isDark } = useTheme();
  const scale = useSharedValue(1);
  const checkScale = useSharedValue(task.completed ? 1 : 0);

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedCheckStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkScale.value,
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    checkScale.value = withSpring(task.completed ? 0 : 1, springConfig);
    onToggleComplete?.();
  };

  const handleStartFocus = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onStartFocus?.();
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        {
          backgroundColor: Platform.OS === "ios" ? "transparent" : theme.surface,
          borderColor: theme.glassBorder,
          shadowColor: theme.shadowColor,
          opacity: task.completed ? 0.7 : 1,
        },
        GlassStyles.cardSubtle,
        animatedCardStyle,
      ]}
      testID={`task-card-${task.id}`}
    >
      {Platform.OS === "ios" ? (
        <BlurView
          intensity={50}
          tint={isDark ? "dark" : "light"}
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      <View style={styles.cardContent}>
        <Pressable
          onPress={handleToggle}
          style={[
            styles.checkbox,
            {
              borderColor: task.completed ? theme.primary : theme.textTertiary,
              backgroundColor: task.completed ? theme.primary : "transparent",
            },
          ]}
          testID={`task-checkbox-${task.id}`}
        >
          <Animated.View style={animatedCheckStyle}>
            <Feather name="check" size={14} color={theme.buttonText} />
          </Animated.View>
        </Pressable>

        <View style={styles.content}>
          <ThemedText
            type="subheading"
            style={[
              styles.title,
              task.completed && {
                textDecorationLine: "line-through",
                color: theme.textTertiary,
              },
            ]}
            numberOfLines={1}
          >
            {task.title}
          </ThemedText>
          <View style={styles.meta}>
            <View style={[styles.metaChip, { backgroundColor: theme.backgroundTertiary }]}>
              <Feather name="clock" size={11} color={theme.textSecondary} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {task.duration} min
              </ThemedText>
            </View>
            {task.notes ? (
              <View style={[styles.metaChip, { backgroundColor: theme.backgroundTertiary }]}>
                <Feather name="file-text" size={11} color={theme.textSecondary} />
              </View>
            ) : null}
          </View>
        </View>

        {!task.completed ? (
          <Pressable
            onPress={handleStartFocus}
            style={[styles.focusButton, { backgroundColor: theme.primary }]}
            testID={`task-focus-${task.id}`}
          >
            <Feather name="play" size={16} color={theme.buttonText} />
          </Pressable>
        ) : null}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
  },
  title: {
    marginBottom: Spacing.xs,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 6,
  },
  focusButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: Spacing.sm,
  },
});
