import React from "react";
import { View, StyleSheet } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { ProgressRing } from "@/components/ProgressRing";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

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
  const { theme } = useTheme();
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <View
      style={[styles.card, { backgroundColor: theme.surfaceSecondary }]}
    >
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
      <ProgressRing progress={progress} size={64} strokeWidth={6}>
        <ThemedText type="caption" style={{ fontWeight: "600" }}>
          {Math.round(progress)}%
        </ThemedText>
      </ProgressRing>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.xl,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.xl,
  },
  textContainer: {
    flex: 1,
    marginRight: Spacing.lg,
  },
  greeting: {
    marginBottom: Spacing.xs,
  },
});
