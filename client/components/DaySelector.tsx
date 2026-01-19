import React from "react";
import { View, StyleSheet, Pressable, ScrollView } from "react-native";
import {
  format,
  addDays,
  isSameDay,
  startOfWeek,
} from "date-fns";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface DaySelectorProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  weekStart: Date;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function DayButton({
  date,
  isSelected,
  isToday,
  onPress,
}: {
  date: Date;
  isSelected: boolean;
  isToday: boolean;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const handlePress = () => {
    Haptics.selectionAsync();
    onPress();
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.dayButton,
        {
          backgroundColor: isSelected ? theme.primary : "transparent",
          borderColor: isToday && !isSelected ? theme.primary : "transparent",
          borderWidth: isToday && !isSelected ? 1 : 0,
        },
        animatedStyle,
      ]}
    >
      <ThemedText
        type="small"
        style={{
          color: isSelected
            ? theme.buttonText
            : isToday
              ? theme.primary
              : theme.textTertiary,
          marginBottom: Spacing.xs,
        }}
      >
        {format(date, "EEE")}
      </ThemedText>
      <ThemedText
        type="subheading"
        style={{
          color: isSelected
            ? theme.buttonText
            : isToday
              ? theme.primary
              : theme.text,
        }}
      >
        {format(date, "d")}
      </ThemedText>
    </AnimatedPressable>
  );
}

export function DaySelector({
  selectedDate,
  onSelectDate,
  weekStart,
}: DaySelectorProps) {
  const { theme } = useTheme();
  const today = new Date();

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <View style={[styles.container, { backgroundColor: theme.surface }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {days.map((date) => (
          <DayButton
            key={date.toISOString()}
            date={date}
            isSelected={isSameDay(date, selectedDate)}
            isToday={isSameDay(date, today)}
            onPress={() => onSelectDate(date)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
    borderRadius: BorderRadius.xs,
    paddingVertical: Spacing.sm,
  },
  scrollContent: {
    paddingHorizontal: Spacing.sm,
    gap: Spacing.xs,
  },
  dayButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xs,
    minWidth: 52,
  },
});
