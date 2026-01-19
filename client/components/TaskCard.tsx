import React from "react";
import { StyleSheet, Pressable, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
  withTiming,
  interpolateColor,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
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
  const { theme } = useTheme();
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
          backgroundColor: theme.surface,
          opacity: task.completed ? 0.6 : 1,
        },
        animatedCardStyle,
      ]}
      testID={`task-card-${task.id}`}
    >
      <Pressable
        onPress={handleToggle}
        style={[
          styles.checkbox,
          {
            borderColor: task.completed ? theme.primary : theme.border,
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
          <View style={styles.metaItem}>
            <Feather name="clock" size={12} color={theme.textTertiary} />
            <ThemedText type="small" style={{ color: theme.textTertiary }}>
              {task.duration} min
            </ThemedText>
          </View>
          {task.notes ? (
            <View style={styles.metaItem}>
              <Feather name="file-text" size={12} color={theme.textTertiary} />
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
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.xs / 2,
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
    gap: Spacing.md,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  focusButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: Spacing.sm,
  },
});
