import React from "react";
import { View, StyleSheet, Pressable, Modal } from "react-native";
import { Feather } from "@expo/vector-icons";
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
  const { theme } = useTheme();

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
          style={[styles.container, { backgroundColor: theme.surface }]}
        >
          <View style={styles.header}>
            <ThemedText type="h4">{title}</ThemedText>
            <Pressable onPress={onClose}>
              <Feather name="x" size={24} color={theme.textSecondary} />
            </Pressable>
          </View>
          {options.map((option) => (
            <Pressable
              key={String(option.value)}
              onPress={() => handleSelect(option.value)}
              style={[
                styles.option,
                {
                  backgroundColor:
                    selectedValue === option.value
                      ? theme.surfaceSecondary
                      : "transparent",
                },
              ]}
            >
              <ThemedText type="body">{option.label}</ThemedText>
              {selectedValue === option.value ? (
                <Feather name="check" size={20} color={theme.primary} />
              ) : null}
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  container: {
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
  },
});
