import React, { useState, useEffect, useCallback, useRef } from "react";
import { View, StyleSheet, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useRoute, RouteProp } from "@react-navigation/native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { v4 as uuidv4 } from "uuid";

import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, GlassStyles } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
import { TimerDisplay } from "@/components/TimerDisplay";
import { EmptyState } from "@/components/EmptyState";
import { Task, UserProfile, FocusSession } from "@/types/task";
import {
  getTasks,
  getProfile,
  toggleTaskComplete,
  addSession,
} from "@/lib/storage";
import { MainTabParamList } from "@/navigation/MainTabNavigator";

type FocusScreenRouteProp = RouteProp<MainTabParamList, "FocusTab">;

export default function FocusScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const route = useRoute<FocusScreenRouteProp>();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const sessionStartRef = useRef<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [allTasks, userProfile] = await Promise.all([
        getTasks(),
        getProfile(),
      ]);
      const incompleteTasks = allTasks.filter((t) => !t.completed);
      setTasks(incompleteTasks);
      setProfile(userProfile);

      const passedTaskId = route.params?.taskId;
      if (passedTaskId) {
        const task = allTasks.find((t) => t.id === passedTaskId);
        if (task && !task.completed) {
          setCurrentTask(task);
          const duration = userProfile?.focusDuration || 25;
          setTotalSeconds(duration * 60);
          setRemainingSeconds(duration * 60);
        }
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  }, [route.params?.taskId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }, [loadData])
  );

  useEffect(() => {
    if (isRunning && remainingSeconds > 0) {
      intervalRef.current = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const handleTimerComplete = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsRunning(false);

    if (currentTask && sessionStartRef.current) {
      const session: FocusSession = {
        id: uuidv4(),
        taskId: currentTask.id,
        startedAt: sessionStartRef.current,
        duration: totalSeconds,
        completedAt: new Date().toISOString(),
      };
      await addSession(session);
      sessionStartRef.current = null;
    }
  };

  const handleToggleTimer = () => {
    if (!currentTask) return;

    if (!isRunning) {
      if (remainingSeconds === 0) {
        const duration = profile?.focusDuration || 25;
        setTotalSeconds(duration * 60);
        setRemainingSeconds(duration * 60);
      }
      sessionStartRef.current = new Date().toISOString();
    }
    setIsRunning(!isRunning);
  };

  const handleResetTimer = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsRunning(false);
    const duration = profile?.focusDuration || 25;
    setRemainingSeconds(duration * 60);
    sessionStartRef.current = null;
  };

  const handleSelectTask = (task: Task) => {
    Haptics.selectionAsync();
    setCurrentTask(task);
    setIsRunning(false);
    const duration = profile?.focusDuration || 25;
    setTotalSeconds(duration * 60);
    setRemainingSeconds(duration * 60);
    sessionStartRef.current = null;
  };

  const handleCompleteTask = async () => {
    if (!currentTask) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await toggleTaskComplete(currentTask.id);
    setCurrentTask(null);
    setIsRunning(false);
    setRemainingSeconds(0);
    loadData();
  };

  const handleSkipTask = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentTask(null);
    setIsRunning(false);
    setRemainingSeconds(0);
    sessionStartRef.current = null;
  };

  if (!currentTask && tasks.length === 0) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.backgroundRoot,
            paddingTop: insets.top + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
      >
        <EmptyState
          image={require("../../assets/images/no-focus-task.png")}
          title="No tasks to focus on"
          subtitle="Add some tasks to get started with your focus session"
        />
      </View>
    );
  }

  if (!currentTask) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.backgroundRoot,
            paddingTop: insets.top + Spacing["3xl"],
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
      >
        <View style={styles.selectContainer}>
          <ThemedText type="heading" style={styles.selectTitle}>
            Choose a task
          </ThemedText>
          <ThemedText
            type="body"
            style={[styles.selectSubtitle, { color: theme.textSecondary }]}
          >
            Pick one to focus on
          </ThemedText>
          <View style={styles.taskList}>
            {tasks.slice(0, 5).map((task) => (
              <Pressable
                key={task.id}
                onPress={() => handleSelectTask(task)}
                style={[
                  styles.taskItem,
                  {
                    backgroundColor:
                      Platform.OS === "ios" ? "transparent" : theme.surface,
                    borderColor: theme.glassBorder,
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
                <View style={styles.taskItemContent}>
                  <ThemedText type="body" numberOfLines={1} style={{ flex: 1 }}>
                    {task.title}
                  </ThemedText>
                  <View
                    style={[
                      styles.durationChip,
                      { backgroundColor: theme.backgroundTertiary },
                    ]}
                  >
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>
                      {task.duration} min
                    </ThemedText>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundRoot,
          paddingTop: insets.top + Spacing["2xl"],
          paddingBottom: tabBarHeight + Spacing.xl,
        },
      ]}
    >
      <View style={styles.timerContainer}>
        <TimerDisplay
          remainingSeconds={remainingSeconds}
          totalSeconds={totalSeconds}
          isRunning={isRunning}
          onToggle={handleToggleTimer}
          onReset={handleResetTimer}
        />
      </View>

      <View
        style={[
          styles.taskInfoCard,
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
        <View style={styles.taskInfoContent}>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Currently focusing on
          </ThemedText>
          <ThemedText type="h4" style={styles.taskTitle} numberOfLines={2}>
            {currentTask.title}
          </ThemedText>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={handleCompleteTask}
          style={styles.completeButton}
        >
          <LinearGradient
            colors={[theme.success, "#4A8A66"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <ThemedText
            type="body"
            style={{ color: theme.buttonText, fontWeight: "600" }}
          >
            Mark Complete
          </ThemedText>
        </Pressable>
        <Pressable onPress={handleSkipTask}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Switch Task
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  timerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  taskInfoCard: {
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xl,
    overflow: "hidden",
  },
  taskInfoContent: {
    alignItems: "center",
    padding: Spacing.lg,
  },
  taskTitle: {
    textAlign: "center",
    marginTop: Spacing.xs,
  },
  actions: {
    alignItems: "center",
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  completeButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing["2xl"],
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  selectContainer: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
  },
  selectTitle: {
    textAlign: "center",
  },
  selectSubtitle: {
    textAlign: "center",
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  taskList: {
    gap: Spacing.sm,
  },
  taskItem: {
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  taskItemContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  durationChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 6,
  },
});
