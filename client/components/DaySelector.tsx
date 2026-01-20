import React from "react";
import { View, StyleSheet, Pressable, ScrollView, Platform } from "react-native";
import { format, addDays, isSameDay } from "date-fns";
import { BlurView } from "expo-blur";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, GlassStyles } from "@/constants/theme";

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
  const { theme, isDark } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 15, stiffness: 150 });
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
          backgroundColor: isSelected
            ? theme.primary
            : isToday
              ? theme.backgroundTertiary
              : "transparent",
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
          fontWeight: "500",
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
          fontWeight: isSelected || isToday ? "700" : "500",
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
  const { theme, isDark } = useTheme();
  const today = new Date();

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: Platform.OS === "ios" ? "transparent" : theme.surface,
          borderColor: theme.glassBorder,
          shadowColor: theme.shadowColor,
        },
        GlassStyles.cardSubtle,
      ]}
    >
      {Platform.OS === "ios" ? (
        <BlurView
          intensity={50}
          tint={isDark ? "dark" : "light"}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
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
    marginBottom: Spacing.xl,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  scrollContent: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
  },
  dayButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xs,
    minWidth: 54,
  },
});
