import React from "react";
import { View, StyleSheet, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

import { ThemedText } from "@/components/ThemedText";
import { ProgressRing } from "@/components/ProgressRing";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, GlassStyles } from "@/constants/theme";

interface GreetingCardProps {
  name: string;
  completedTasks: number;
  totalTasks: number;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function GreetingCard({
  name,
  completedTasks,
  totalTasks,
}: GreetingCardProps) {
  const { theme, isDark } = useTheme();
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <View
      style={[
        styles.card,
        {
          borderColor: theme.glassBorder,
          shadowColor: theme.shadowColor,
        },
        GlassStyles.card,
      ]}
    >
      <LinearGradient
        colors={
          isDark
            ? ["rgba(143, 179, 163, 0.15)", "rgba(212, 184, 154, 0.1)"]
            : ["rgba(107, 142, 127, 0.12)", "rgba(201, 168, 138, 0.08)"]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {Platform.OS === "ios" ? (
        <BlurView
          intensity={40}
          tint={isDark ? "dark" : "light"}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <ThemedText type="heading" style={styles.greeting}>
            {getGreeting()}
            {name ? `, ${name}` : ""}
          </ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {totalTasks === 0
              ? "No tasks for today"
              : completedTasks === totalTasks
                ? "All done! Great work!"
                : `${completedTasks} of ${totalTasks} tasks done`}
          </ThemedText>
        </View>
        <View style={[styles.ringContainer, { backgroundColor: theme.backgroundTertiary }]}>
          <ProgressRing progress={progress} size={72} strokeWidth={6}>
            <ThemedText type="subheading" style={{ fontWeight: "700" }}>
              {Math.round(progress)}%
            </ThemedText>
          </ProgressRing>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
    overflow: "hidden",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.xl,
  },
  textContainer: {
    flex: 1,
    marginRight: Spacing.lg,
  },
  greeting: {
    marginBottom: Spacing.xs,
  },
  ringContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
