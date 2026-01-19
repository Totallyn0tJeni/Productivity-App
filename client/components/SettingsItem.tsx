import React from "react";
import { StyleSheet, Pressable, View, Switch } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface SettingsItemProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  isSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function SettingsItem({
  icon,
  label,
  value,
  onPress,
  isSwitch,
  switchValue,
  onSwitchChange,
}: SettingsItemProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!isSwitch) {
      scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
    }
  };

  const handlePressOut = () => {
    if (!isSwitch) {
      scale.value = withSpring(1, { damping: 15, stiffness: 150 });
    }
  };

  return (
    <AnimatedPressable
      onPress={isSwitch ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.container,
        { backgroundColor: theme.surface },
        animatedStyle,
      ]}
      disabled={isSwitch}
    >
      <View style={[styles.iconContainer, { backgroundColor: theme.surfaceSecondary }]}>
        <Feather name={icon} size={20} color={theme.primary} />
      </View>
      <ThemedText type="body" style={styles.label}>
        {label}
      </ThemedText>
      {isSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: theme.border, true: theme.primary }}
          thumbColor={theme.buttonText}
        />
      ) : (
        <View style={styles.valueContainer}>
          {value ? (
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {value}
            </ThemedText>
          ) : null}
          <Feather name="chevron-right" size={20} color={theme.textTertiary} />
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  label: {
    flex: 1,
  },
  valueContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
});
