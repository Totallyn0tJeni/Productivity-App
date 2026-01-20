import React, { useState, useCallback } from "react";
import { View, StyleSheet, Image, TextInput, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect } from "@react-navigation/native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, GlassStyles } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { SettingsItem } from "@/components/SettingsItem";
import { OptionPicker } from "@/components/OptionPicker";
import { UserProfile } from "@/types/task";
import { getProfile, saveProfile } from "@/lib/storage";

const FOCUS_DURATION_OPTIONS = [
  { label: "15 minutes", value: 15 },
  { label: "25 minutes", value: 25 },
  { label: "45 minutes", value: 45 },
  { label: "60 minutes", value: 60 },
];

const BREAK_DURATION_OPTIONS = [
  { label: "5 minutes", value: 5 },
  { label: "10 minutes", value: 10 },
  { label: "15 minutes", value: 15 },
];

const TASK_DURATION_OPTIONS = [
  { label: "15 minutes", value: 15 },
  { label: "30 minutes", value: 30 },
  { label: "45 minutes", value: 45 },
  { label: "60 minutes", value: 60 },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();

  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    focusDuration: 25,
    breakDuration: 5,
    defaultTaskDuration: 30,
    notificationsEnabled: false,
  });

  const [pickerType, setPickerType] = useState<
    "focus" | "break" | "task" | null
  >(null);

  const loadProfile = useCallback(async () => {
    try {
      const userProfile = await getProfile();
      setProfile(userProfile);
    } catch (error) {
      console.error("Error loading profile:", error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const handleUpdateProfile = async (updates: Partial<UserProfile>) => {
    const newProfile = { ...profile, ...updates };
    setProfile(newProfile);
    await saveProfile(newProfile);
  };

  const handleNameChange = (name: string) => {
    handleUpdateProfile({ name });
  };

  const handleNotificationsToggle = (enabled: boolean) => {
    Haptics.selectionAsync();
    handleUpdateProfile({ notificationsEnabled: enabled });
  };

  const handleSelectOption = (
    type: "focus" | "break" | "task",
    value: number | string
  ) => {
    const numValue = typeof value === "string" ? parseInt(value, 10) : value;
    switch (type) {
      case "focus":
        handleUpdateProfile({ focusDuration: numValue });
        break;
      case "break":
        handleUpdateProfile({ breakDuration: numValue });
        break;
      case "task":
        handleUpdateProfile({ defaultTaskDuration: numValue });
        break;
    }
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View
        style={[
          styles.avatarCard,
          {
            backgroundColor: Platform.OS === "ios" ? "transparent" : theme.surface,
            borderColor: theme.glassBorder,
            shadowColor: theme.shadowColor,
          },
          GlassStyles.card,
        ]}
      >
        {Platform.OS === "ios" ? (
          <BlurView
            intensity={50}
            tint={isDark ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        <View style={styles.avatarContent}>
          <View
            style={[
              styles.avatarContainer,
              { borderColor: theme.glassBorder },
            ]}
          >
            <Image
              source={require("../../assets/images/avatar-default.png")}
              style={styles.avatar}
              resizeMode="cover"
            />
          </View>
          <TextInput
            style={[
              styles.nameInput,
              {
                color: theme.text,
                backgroundColor: theme.backgroundTertiary,
              },
            ]}
            placeholder="Your name"
            placeholderTextColor={theme.textTertiary}
            value={profile.name}
            onChangeText={handleNameChange}
            autoCapitalize="words"
            testID="name-input"
          />
        </View>
      </View>

      <ThemedText
        type="caption"
        style={[styles.sectionTitle, { color: theme.textSecondary }]}
      >
        FOCUS SETTINGS
      </ThemedText>

      <SettingsItem
        icon="clock"
        label="Focus Duration"
        value={`${profile.focusDuration} min`}
        onPress={() => setPickerType("focus")}
      />

      <SettingsItem
        icon="coffee"
        label="Break Duration"
        value={`${profile.breakDuration} min`}
        onPress={() => setPickerType("break")}
      />

      <ThemedText
        type="caption"
        style={[styles.sectionTitle, { color: theme.textSecondary }]}
      >
        TASK SETTINGS
      </ThemedText>

      <SettingsItem
        icon="list"
        label="Default Task Duration"
        value={`${profile.defaultTaskDuration} min`}
        onPress={() => setPickerType("task")}
      />

      <ThemedText
        type="caption"
        style={[styles.sectionTitle, { color: theme.textSecondary }]}
      >
        NOTIFICATIONS
      </ThemedText>

      <SettingsItem
        icon="bell"
        label="Enable Notifications"
        isSwitch
        switchValue={profile.notificationsEnabled}
        onSwitchChange={handleNotificationsToggle}
      />

      <OptionPicker
        visible={pickerType === "focus"}
        onClose={() => setPickerType(null)}
        title="Focus Duration"
        options={FOCUS_DURATION_OPTIONS}
        selectedValue={profile.focusDuration}
        onSelect={(value) => handleSelectOption("focus", value)}
      />

      <OptionPicker
        visible={pickerType === "break"}
        onClose={() => setPickerType(null)}
        title="Break Duration"
        options={BREAK_DURATION_OPTIONS}
        selectedValue={profile.breakDuration}
        onSelect={(value) => handleSelectOption("break", value)}
      />

      <OptionPicker
        visible={pickerType === "task"}
        onClose={() => setPickerType(null)}
        title="Default Task Duration"
        options={TASK_DURATION_OPTIONS}
        selectedValue={profile.defaultTaskDuration}
        onSelect={(value) => handleSelectOption("task", value)}
      />
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  avatarCard: {
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
    overflow: "hidden",
  },
  avatarContent: {
    alignItems: "center",
    padding: Spacing.xl,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: "hidden",
    marginBottom: Spacing.lg,
    borderWidth: 3,
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  nameInput: {
    height: 48,
    width: "100%",
    maxWidth: 260,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
    textAlign: "center",
  },
  sectionTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
    marginLeft: Spacing.xs,
    letterSpacing: 1,
    fontWeight: "600",
  },
});
