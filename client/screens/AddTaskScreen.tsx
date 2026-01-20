import React, { useState, useEffect } from "react";
import { View, StyleSheet, TextInput, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import DateTimePicker from "@react-native-community/datetimepicker";
import { format, parse } from "date-fns";
import * as Haptics from "expo-haptics";
import { v4 as uuidv4 } from "uuid";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, GlassStyles } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { OptionPicker } from "@/components/OptionPicker";
import { Task } from "@/types/task";
import { addTask, updateTask, deleteTask, getProfile } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "AddTask">;
type AddTaskRouteProp = RouteProp<RootStackParamList, "AddTask">;

const DURATION_OPTIONS = [
  { label: "15 minutes", value: 15 },
  { label: "30 minutes", value: 30 },
  { label: "45 minutes", value: 45 },
  { label: "60 minutes", value: 60 },
  { label: "90 minutes", value: 90 },
  { label: "120 minutes", value: 120 },
];

export default function AddTaskScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<AddTaskRouteProp>();

  const existingTask = route.params?.task;
  const passedDate = route.params?.date || format(new Date(), "yyyy-MM-dd");

  const [title, setTitle] = useState(existingTask?.title || "");
  const [notes, setNotes] = useState(existingTask?.notes || "");
  const [date, setDate] = useState(
    existingTask?.date
      ? parse(existingTask.date, "yyyy-MM-dd", new Date())
      : parse(passedDate, "yyyy-MM-dd", new Date())
  );
  const [duration, setDuration] = useState(existingTask?.duration || 30);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDurationPicker, setShowDurationPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadDefaultDuration = async () => {
      if (!existingTask) {
        const profile = await getProfile();
        setDuration(profile.defaultTaskDuration);
      }
    };
    loadDefaultDuration();
  }, [existingTask]);

  const handleSave = async () => {
    if (!title.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const taskData: Task = {
        id: existingTask?.id || uuidv4(),
        title: title.trim(),
        notes: notes.trim(),
        date: format(date, "yyyy-MM-dd"),
        duration,
        completed: existingTask?.completed || false,
        createdAt: existingTask?.createdAt || new Date().toISOString(),
        completedAt: existingTask?.completedAt,
      };

      if (existingTask) {
        await updateTask(taskData);
      } else {
        await addTask(taskData);
      }

      navigation.goBack();
    } catch (error) {
      console.error("Error saving task:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!existingTask) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    try {
      await deleteTask(existingTask.id);
      navigation.goBack();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing["2xl"],
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View
        style={[
          styles.inputCard,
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
        <View style={styles.inputCardContent}>
          <TextInput
            style={[
              styles.titleInput,
              {
                color: theme.text,
                backgroundColor: theme.backgroundTertiary,
              },
            ]}
            placeholder="What do you want to accomplish?"
            placeholderTextColor={theme.textTertiary}
            value={title}
            onChangeText={setTitle}
            autoFocus={!existingTask}
            testID="task-title-input"
          />

          <Pressable
            onPress={() => setShowDatePicker(true)}
            style={[
              styles.pickerButton,
              { backgroundColor: theme.backgroundTertiary },
            ]}
          >
            <Feather name="calendar" size={20} color={theme.primary} />
            <ThemedText type="body" style={{ flex: 1 }}>
              {format(date, "EEEE, MMMM d")}
            </ThemedText>
            <Feather name="chevron-right" size={20} color={theme.textTertiary} />
          </Pressable>

          <Pressable
            onPress={() => setShowDurationPicker(true)}
            style={[
              styles.pickerButton,
              { backgroundColor: theme.backgroundTertiary },
            ]}
          >
            <Feather name="clock" size={20} color={theme.primary} />
            <ThemedText type="body" style={{ flex: 1 }}>
              {duration} minutes
            </ThemedText>
            <Feather name="chevron-right" size={20} color={theme.textTertiary} />
          </Pressable>

          <TextInput
            style={[
              styles.notesInput,
              {
                color: theme.text,
                backgroundColor: theme.backgroundTertiary,
              },
            ]}
            placeholder="Add any notes..."
            placeholderTextColor={theme.textTertiary}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            testID="task-notes-input"
          />
        </View>
      </View>

      {showDatePicker || Platform.OS === "ios" ? (
        <View
          style={[
            styles.datePickerContainer,
            Platform.OS === "android" && !showDatePicker && { display: "none" },
            {
              backgroundColor: Platform.OS === "ios" ? "transparent" : theme.surface,
              borderColor: theme.glassBorder,
            },
            GlassStyles.cardSubtle,
          ]}
        >
          {Platform.OS === "ios" ? (
            <BlurView
              intensity={40}
              tint={isDark ? "dark" : "light"}
              style={StyleSheet.absoluteFill}
            />
          ) : null}
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === "ios" ? "inline" : "default"}
            onChange={handleDateChange}
            minimumDate={new Date()}
            themeVariant={isDark ? "dark" : "light"}
          />
        </View>
      ) : null}

      <Pressable
        onPress={handleSave}
        disabled={saving || !title.trim()}
        style={[
          styles.saveButton,
          { opacity: saving || !title.trim() ? 0.5 : 1 },
        ]}
        testID="save-task-button"
      >
        <LinearGradient
          colors={[theme.primary, "#5A7A6D"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <ThemedText
          type="body"
          style={{ color: theme.buttonText, fontWeight: "600" }}
        >
          {existingTask ? "Update Task" : "Add Task"}
        </ThemedText>
      </Pressable>

      {existingTask ? (
        <Pressable
          onPress={handleDelete}
          style={[
            styles.deleteButton,
            { borderColor: theme.error, backgroundColor: theme.backgroundTertiary },
          ]}
          testID="delete-task-button"
        >
          <Feather name="trash-2" size={20} color={theme.error} />
          <ThemedText
            type="body"
            style={{ color: theme.error, marginLeft: Spacing.sm }}
          >
            Delete Task
          </ThemedText>
        </Pressable>
      ) : null}

      <OptionPicker
        visible={showDurationPicker}
        onClose={() => setShowDurationPicker(false)}
        title="Time Estimate"
        options={DURATION_OPTIONS}
        selectedValue={duration}
        onSelect={(value) =>
          setDuration(typeof value === "string" ? parseInt(value, 10) : value)
        }
      />
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inputCard: {
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
    overflow: "hidden",
  },
  inputCardContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  titleInput: {
    height: 56,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.lg,
    fontSize: 17,
  },
  pickerButton: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  notesInput: {
    minHeight: 100,
    borderRadius: BorderRadius.xs,
    padding: Spacing.lg,
    fontSize: 16,
  },
  datePickerContainer: {
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
    overflow: "hidden",
    padding: Spacing.sm,
  },
  saveButton: {
    height: 56,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: Spacing.md,
  },
  deleteButton: {
    flexDirection: "row",
    height: 56,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
