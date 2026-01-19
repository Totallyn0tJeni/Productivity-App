import React, { useState, useCallback } from "react";
import { View, StyleSheet, FlatList, RefreshControl, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { format, addWeeks, startOfWeek, addDays, isSameDay } from "date-fns";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { DaySelector } from "@/components/DaySelector";
import { TaskCard } from "@/components/TaskCard";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { EmptyState } from "@/components/EmptyState";
import { Task } from "@/types/task";
import { getTasksForWeek, toggleTaskComplete } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [weekStart, setWeekStart] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [tasks, setTasks] = useState<Task[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    try {
      const weekTasks = await getTasksForWeek(weekStart);
      setTasks(weekTasks);
    } catch (error) {
      console.error("Error loading tasks:", error);
    } finally {
      setLoading(false);
    }
  }, [weekStart]);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [loadTasks])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  };

  const handlePrevWeek = () => {
    Haptics.selectionAsync();
    const newWeekStart = addWeeks(weekStart, -1);
    setWeekStart(newWeekStart);
    setSelectedDate(newWeekStart);
  };

  const handleNextWeek = () => {
    Haptics.selectionAsync();
    const newWeekStart = addWeeks(weekStart, 1);
    setWeekStart(newWeekStart);
    setSelectedDate(newWeekStart);
  };

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
  };

  const handleToggleComplete = async (taskId: string) => {
    const updatedTask = await toggleTaskComplete(taskId);
    if (updatedTask) {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? updatedTask : t))
      );
    }
  };

  const handleAddTask = () => {
    navigation.navigate("AddTask", {
      date: format(selectedDate, "yyyy-MM-dd"),
    });
  };

  const handleEditTask = (task: Task) => {
    navigation.navigate("AddTask", {
      task,
      date: format(selectedDate, "yyyy-MM-dd"),
    });
  };

  const handleStartFocus = (task: Task) => {
    navigation.navigate("Main", {
      screen: "FocusTab",
      params: { taskId: task.id },
    } as any);
  };

  const selectedDateStr = format(selectedDate, "yyyy-MM-dd");
  const filteredTasks = tasks.filter((t) => t.date === selectedDateStr);
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return 0;
  });

  const weekEnd = addDays(weekStart, 6);
  const weekLabel = `${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d")}`;

  const renderHeader = () => (
    <View>
      <View style={styles.weekNav}>
        <Pressable onPress={handlePrevWeek} style={styles.navButton}>
          <Feather name="chevron-left" size={24} color={theme.text} />
        </Pressable>
        <ThemedText type="subheading">{weekLabel}</ThemedText>
        <Pressable onPress={handleNextWeek} style={styles.navButton}>
          <Feather name="chevron-right" size={24} color={theme.text} />
        </Pressable>
      </View>
      <DaySelector
        selectedDate={selectedDate}
        onSelectDate={handleSelectDate}
        weekStart={weekStart}
      />
      {filteredTasks.length > 0 ? (
        <ThemedText
          type="subheading"
          style={[styles.sectionTitle, { color: theme.textSecondary }]}
        >
          {format(selectedDate, "EEEE, MMMM d")}
        </ThemedText>
      ) : null}
    </View>
  );

  const renderEmpty = () =>
    loading ? null : (
      <EmptyState
        image={require("../../assets/images/empty-plan.png")}
        title="No tasks planned"
        subtitle={`Nothing scheduled for ${format(selectedDate, "MMMM d")}`}
      />
    );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        data={sortedTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={() => handleEditTask(item)}
            onToggleComplete={() => handleToggleComplete(item.id)}
            onStartFocus={() => handleStartFocus(item)}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing["4xl"],
          },
          filteredTasks.length === 0 && styles.emptyContent,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
          />
        }
      />
      <FloatingActionButton
        onPress={handleAddTask}
        style={{
          position: "absolute",
          bottom: tabBarHeight + Spacing.lg,
          right: Spacing.lg,
        }}
        testID="add-task-plan-button"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    flexGrow: 1,
  },
  emptyContent: {
    flex: 1,
  },
  weekNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  navButton: {
    padding: Spacing.sm,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
});
