import React, { useState, useCallback } from "react";
import { View, StyleSheet, FlatList, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { format } from "date-fns";

import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { GreetingCard } from "@/components/GreetingCard";
import { TaskCard } from "@/components/TaskCard";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { EmptyState } from "@/components/EmptyState";
import { Task, UserProfile } from "@/types/task";
import { getTasksForDate, toggleTaskComplete, getProfile } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const today = format(new Date(), "yyyy-MM-dd");

  const loadData = useCallback(async () => {
    try {
      const [todayTasks, userProfile] = await Promise.all([
        getTasksForDate(today),
        getProfile(),
      ]);
      setTasks(todayTasks);
      setProfile(userProfile);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  }, [today]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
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
    navigation.navigate("AddTask", { date: today });
  };

  const handleEditTask = (task: Task) => {
    navigation.navigate("AddTask", { task, date: today });
  };

  const handleStartFocus = (task: Task) => {
    navigation.navigate("Main", {
      screen: "FocusTab",
      params: { taskId: task.id },
    } as any);
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return 0;
  });

  const renderHeader = () => (
    <View>
      <GreetingCard
        name={profile?.name || ""}
        completedTasks={completedCount}
        totalTasks={tasks.length}
      />
      {tasks.length > 0 ? (
        <ThemedText
          type="subheading"
          style={[styles.sectionTitle, { color: theme.textSecondary }]}
        >
          Today's Tasks
        </ThemedText>
      ) : null}
    </View>
  );

  const renderEmpty = () =>
    loading ? null : (
      <EmptyState
        image={require("../../assets/images/empty-today.png")}
        title="Nothing planned yet"
        subtitle="Tap the + button to add your first task for today"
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
          tasks.length === 0 && styles.emptyContent,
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
        testID="add-task-button"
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
  sectionTitle: {
    marginBottom: Spacing.md,
  },
});
