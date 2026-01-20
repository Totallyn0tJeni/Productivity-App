import React from "react";
import { View, StyleSheet, Pressable, Modal, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface Option {
  label: string;
  value: number | string;
}

interface OptionPickerProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: Option[];
  selectedValue: number | string;
  onSelect: (value: number | string) => void;
}

export function OptionPicker({
  visible,
  onClose,
  title,
  options,
  selectedValue,
  onSelect,
}: OptionPickerProps) {
  const { theme, isDark } = useTheme();

  const handleSelect = (value: number | string) => {
    Haptics.selectionAsync();
    onSelect(value);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View
          style={[
            styles.container,
            {
              backgroundColor: Platform.OS === "ios" ? "transparent" : theme.surfaceSolid,
              borderColor: theme.glassBorder,
            },
          ]}
        >
          {Platform.OS === "ios" ? (
            <BlurView
              intensity={80}
              tint={isDark ? "dark" : "light"}
              style={StyleSheet.absoluteFill}
            />
          ) : null}
          <View style={styles.header}>
            <ThemedText type="h4">{title}</ThemedText>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Feather name="x" size={24} color={theme.textSecondary} />
            </Pressable>
          </View>
          <View style={styles.optionsContainer}>
            {options.map((option, index) => (
              <Pressable
                key={String(option.value)}
                onPress={() => handleSelect(option.value)}
                style={[
                  styles.option,
                  {
                    backgroundColor:
                      selectedValue === option.value
                        ? theme.backgroundTertiary
                        : "transparent",
                  },
                  index < options.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: theme.glassBorder,
                  },
                ]}
              >
                <ThemedText type="body">{option.label}</ThemedText>
                {selectedValue === option.value ? (
                  <View
                    style={[
                      styles.checkCircle,
                      { backgroundColor: theme.primary },
                    ]}
                  >
                    <Feather name="check" size={14} color={theme.buttonText} />
                  </View>
                ) : null}
              </Pressable>
            ))}
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  container: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  optionsContainer: {
    paddingVertical: Spacing.sm,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
