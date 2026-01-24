import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useRoute, RouteProp } from "@react-navigation/native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSpring,
  Easing,
  interpolate,
  cancelAnimation,
} from "react-native-reanimated";
import Svg, { Path, Circle, Defs, LinearGradient as SvgGradient, Stop } from "react-native-svg";
import * as Haptics from "expo-haptics";
import { v4 as uuidv4 } from "uuid";

import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, GlassStyles, Shadows } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";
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

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const DESTINATIONS = [
  { code: "TKY", name: "Tokyo", emoji: "jp" },
  { code: "PAR", name: "Paris", emoji: "fr" },
  { code: "NYC", name: "New York", emoji: "us" },
  { code: "LDN", name: "London", emoji: "gb" },
  { code: "SYD", name: "Sydney", emoji: "au" },
  { code: "DXB", name: "Dubai", emoji: "ae" },
];

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

function FlightPath({
  progress,
  primaryColor,
  secondaryColor,
}: {
  progress: number;
  primaryColor: string;
  secondaryColor: string;
}) {
  const pathWidth = SCREEN_WIDTH - 80;
  const pathHeight = 60;
  
  const startX = 20;
  const endX = pathWidth - 20;
  const midX = pathWidth / 2;
  const startY = pathHeight - 15;
  const midY = 15;
  const endY = pathHeight - 15;

  const pathD = `M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`;
  
  const planeX = interpolate(progress, [0, 100], [startX, endX]);
  const planeY = startY - (Math.sin((progress / 100) * Math.PI) * (startY - midY));

  return (
    <Svg width={pathWidth} height={pathHeight} style={styles.flightPath}>
      <Defs>
        <SvgGradient id="pathGradient" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={primaryColor} stopOpacity="0.3" />
          <Stop offset={`${progress / 100}`} stopColor={primaryColor} stopOpacity="1" />
          <Stop offset={`${progress / 100}`} stopColor={secondaryColor} stopOpacity="0.2" />
          <Stop offset="1" stopColor={secondaryColor} stopOpacity="0.2" />
        </SvgGradient>
      </Defs>
      <Path
        d={pathD}
        stroke="url(#pathGradient)"
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
        strokeDasharray="8 4"
      />
      <Circle cx={startX} cy={startY} r={6} fill={primaryColor} />
      <Circle cx={endX} cy={endY} r={6} fill={secondaryColor} opacity={0.5} />
      <Circle cx={planeX} cy={planeY} r={10} fill={primaryColor} />
      <Path
        d={`M ${planeX - 5} ${planeY} L ${planeX + 5} ${planeY - 3} L ${planeX + 5} ${planeY + 3} Z`}
        fill="white"
      />
    </Svg>
  );
}

export default function FocusScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const route = useRoute<FocusScreenRouteProp>();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [selectedDestination, setSelectedDestination] = useState(DESTINATIONS[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [phase, setPhase] = useState<"select" | "boarding" | "flying" | "landed">("select");

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const sessionStartRef = useRef<string | null>(null);

  const pulseAnim = useSharedValue(1);
  const planeRotation = useSharedValue(0);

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
          setPhase("boarding");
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
        cancelAnimation(pulseAnim);
        cancelAnimation(planeRotation);
      };
    }, [loadData])
  );

  useEffect(() => {
    if (isRunning) {
      pulseAnim.value = withRepeat(
        withTiming(1.05, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
    } else {
      cancelAnimation(pulseAnim);
      pulseAnim.value = withSpring(1);
    }
  }, [isRunning]);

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

  const progress = totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnim.value }],
  }));

  const handleTimerComplete = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsRunning(false);
    setPhase("landed");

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

  const handleStartFlight = () => {
    if (!currentTask) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    const duration = profile?.focusDuration || 25;
    setTotalSeconds(duration * 60);
    setRemainingSeconds(duration * 60);
    sessionStartRef.current = new Date().toISOString();
    setIsRunning(true);
    setPhase("flying");
  };

  const handleToggleTimer = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRunning(!isRunning);
  };

  const handleSelectTask = (task: Task) => {
    Haptics.selectionAsync();
    setCurrentTask(task);
    setPhase("boarding");
  };

  const handleSelectDestination = (dest: typeof DESTINATIONS[0]) => {
    Haptics.selectionAsync();
    setSelectedDestination(dest);
  };

  const handleCompleteTask = async () => {
    if (!currentTask) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await toggleTaskComplete(currentTask.id);
    setCurrentTask(null);
    setIsRunning(false);
    setRemainingSeconds(0);
    setPhase("select");
    loadData();
  };

  const handleNewFlight = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentTask(null);
    setPhase("select");
    setRemainingSeconds(0);
  };

  if (tasks.length === 0 && phase === "select") {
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
          title="No flights scheduled"
          subtitle="Add some tasks to book your focus flight"
        />
      </View>
    );
  }

  if (phase === "select") {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
        contentContainerStyle={{
          paddingTop: insets.top + Spacing["2xl"],
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
        }}
      >
        <ThemedText type="heading" style={styles.sectionTitle}>
          Book Your Focus Flight
        </ThemedText>
        <ThemedText type="body" style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>
          Choose your destination and mission
        </ThemedText>

        <ThemedText type="caption" style={[styles.label, { color: theme.textSecondary }]}>
          DESTINATION
        </ThemedText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.destinationScroll}
          contentContainerStyle={styles.destinationContainer}
        >
          {DESTINATIONS.map((dest) => (
            <Pressable
              key={dest.code}
              onPress={() => handleSelectDestination(dest)}
              style={[
                styles.destinationCard,
                {
                  backgroundColor: selectedDestination.code === dest.code
                    ? theme.primary
                    : Platform.OS === "ios" ? "transparent" : theme.surface,
                  borderColor: selectedDestination.code === dest.code
                    ? theme.primary
                    : theme.glassBorder,
                },
              ]}
            >
              {Platform.OS === "ios" && selectedDestination.code !== dest.code ? (
                <BlurView intensity={40} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
              ) : null}
              <View style={styles.destinationContent}>
                <ThemedText
                  type="h4"
                  style={{
                    color: selectedDestination.code === dest.code ? theme.buttonText : theme.text,
                  }}
                >
                  {dest.code}
                </ThemedText>
                <ThemedText
                  type="small"
                  style={{
                    color: selectedDestination.code === dest.code ? theme.buttonText : theme.textSecondary,
                  }}
                >
                  {dest.name}
                </ThemedText>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        <ThemedText type="caption" style={[styles.label, { color: theme.textSecondary }]}>
          SELECT MISSION
        </ThemedText>
        <View style={styles.taskList}>
          {tasks.slice(0, 6).map((task) => (
            <Pressable
              key={task.id}
              onPress={() => handleSelectTask(task)}
              style={[
                styles.taskCard,
                {
                  backgroundColor: Platform.OS === "ios" ? "transparent" : theme.surface,
                  borderColor: theme.glassBorder,
                },
                GlassStyles.cardSubtle,
              ]}
            >
              {Platform.OS === "ios" ? (
                <BlurView intensity={50} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
              ) : null}
              <View style={styles.taskCardContent}>
                <View style={[styles.taskIcon, { backgroundColor: theme.backgroundTertiary }]}>
                  <Feather name="target" size={18} color={theme.primary} />
                </View>
                <View style={styles.taskInfo}>
                  <ThemedText type="body" numberOfLines={1}>{task.title}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    {task.duration} min estimated
                  </ThemedText>
                </View>
                <Feather name="chevron-right" size={20} color={theme.textTertiary} />
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    );
  }

  if (phase === "boarding") {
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
        <View style={styles.boardingContainer}>
          <View
            style={[
              styles.boardingPass,
              {
                backgroundColor: Platform.OS === "ios" ? "transparent" : theme.surfaceSolid,
                borderColor: theme.glassBorder,
              },
            ]}
          >
            {Platform.OS === "ios" ? (
              <BlurView intensity={60} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
            ) : null}
            
            <LinearGradient
              colors={[`${theme.primary}20`, "transparent"]}
              style={styles.boardingHeader}
            >
              <ThemedText type="small" style={{ color: theme.textSecondary, letterSpacing: 2 }}>
                BOARDING PASS
              </ThemedText>
              <ThemedText type="h3" style={{ marginTop: Spacing.xs }}>
                Focus Flight
              </ThemedText>
            </LinearGradient>

            <View style={styles.boardingRoute}>
              <View style={styles.routePoint}>
                <ThemedText type="h2">{selectedDestination.code}</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {selectedDestination.name}
                </ThemedText>
              </View>
              <View style={styles.routeLine}>
                <View style={[styles.routeDot, { backgroundColor: theme.primary }]} />
                <View style={[styles.routeDash, { backgroundColor: theme.textTertiary }]} />
                <Feather name="send" size={20} color={theme.primary} style={{ transform: [{ rotate: "45deg" }] }} />
                <View style={[styles.routeDash, { backgroundColor: theme.textTertiary }]} />
                <View style={[styles.routeDot, { backgroundColor: theme.secondary }]} />
              </View>
              <View style={[styles.routePoint, { alignItems: "flex-end" }]}>
                <ThemedText type="h2">FCS</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Focus Zone
                </ThemedText>
              </View>
            </View>

            <View style={[styles.boardingDivider, { borderColor: theme.glassBorder }]} />

            <View style={styles.boardingDetails}>
              <View style={styles.detailItem}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>MISSION</ThemedText>
                <ThemedText type="body" numberOfLines={2} style={{ marginTop: 4 }}>
                  {currentTask?.title}
                </ThemedText>
              </View>
              <View style={styles.detailItem}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>DURATION</ThemedText>
                <ThemedText type="body" style={{ marginTop: 4 }}>
                  {profile?.focusDuration || 25} min
                </ThemedText>
              </View>
            </View>

            <View style={styles.boardingBarcode}>
              {Array.from({ length: 30 }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.barcodeBar,
                    {
                      backgroundColor: theme.text,
                      width: Math.random() > 0.5 ? 3 : 2,
                      height: 40 + Math.random() * 20,
                    },
                  ]}
                />
              ))}
            </View>
          </View>

          <Pressable
            onPress={handleStartFlight}
            style={styles.takeoffButton}
          >
            <LinearGradient
              colors={[theme.primary, "#5A7A6D"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Feather name="send" size={22} color={theme.buttonText} style={{ marginRight: Spacing.sm, transform: [{ rotate: "-45deg" }] }} />
            <ThemedText type="subheading" style={{ color: theme.buttonText }}>
              Begin Takeoff
            </ThemedText>
          </Pressable>

          <Pressable onPress={handleNewFlight}>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              Change Flight
            </ThemedText>
          </Pressable>
        </View>
      </View>
    );
  }

  if (phase === "landed") {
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
        <View style={styles.landedContainer}>
          <View style={[styles.successCircle, { backgroundColor: `${theme.success}20` }]}>
            <Feather name="check-circle" size={64} color={theme.success} />
          </View>
          <ThemedText type="heading" style={{ marginTop: Spacing.xl, textAlign: "center" }}>
            Flight Complete!
          </ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.sm }}>
            You arrived at {selectedDestination.name}
          </ThemedText>

          <View
            style={[
              styles.statsCard,
              {
                backgroundColor: Platform.OS === "ios" ? "transparent" : theme.surface,
                borderColor: theme.glassBorder,
              },
              GlassStyles.card,
            ]}
          >
            {Platform.OS === "ios" ? (
              <BlurView intensity={50} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
            ) : null}
            <View style={styles.statsContent}>
              <View style={styles.statItem}>
                <ThemedText type="h2">{Math.floor(totalSeconds / 60)}</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>minutes</ThemedText>
              </View>
              <View style={[styles.statDivider, { backgroundColor: theme.glassBorder }]} />
              <View style={styles.statItem}>
                <ThemedText type="h2">1</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>mission</ThemedText>
              </View>
            </View>
          </View>

          <View style={styles.landedActions}>
            <Pressable onPress={handleCompleteTask} style={styles.completeButton}>
              <LinearGradient
                colors={[theme.success, "#4A8A66"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Feather name="check" size={20} color={theme.buttonText} style={{ marginRight: Spacing.sm }} />
              <ThemedText type="body" style={{ color: theme.buttonText, fontWeight: "600" }}>
                Complete Mission
              </ThemedText>
            </Pressable>

            <Pressable onPress={handleNewFlight}>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                Book Another Flight
              </ThemedText>
            </Pressable>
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
          paddingTop: insets.top + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.lg,
        },
      ]}
    >
      <View style={styles.flyingHeader}>
        <ThemedText type="small" style={{ color: theme.textSecondary, letterSpacing: 1 }}>
          IN FLIGHT TO
        </ThemedText>
        <ThemedText type="h4">{selectedDestination.name}</ThemedText>
      </View>

      <View style={styles.flightPathContainer}>
        <FlightPath progress={progress} primaryColor={theme.primary} secondaryColor={theme.secondary} />
      </View>

      <View style={styles.timerSection}>
        <Animated.View
          style={[
            styles.timerCircle,
            {
              borderColor: theme.glassBorder,
              shadowColor: theme.shadowColor,
            },
            pulseStyle,
          ]}
        >
          {Platform.OS === "ios" ? (
            <BlurView intensity={50} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.surface }]} />
          )}
          <ThemedText type="display" style={styles.timerText}>
            {formatTime(remainingSeconds)}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            {isRunning ? "Stay focused" : "Paused"}
          </ThemedText>
        </Animated.View>
      </View>

      <View
        style={[
          styles.missionCard,
          {
            backgroundColor: Platform.OS === "ios" ? "transparent" : theme.surface,
            borderColor: theme.glassBorder,
          },
          GlassStyles.cardSubtle,
        ]}
      >
        {Platform.OS === "ios" ? (
          <BlurView intensity={40} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
        ) : null}
        <View style={styles.missionContent}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>CURRENT MISSION</ThemedText>
          <ThemedText type="body" numberOfLines={1} style={{ marginTop: 4 }}>
            {currentTask?.title}
          </ThemedText>
        </View>
      </View>

      <View style={styles.flyingControls}>
        <Pressable
          onPress={handleToggleTimer}
          style={[styles.controlButton, { backgroundColor: isRunning ? theme.secondary : theme.primary }]}
        >
          <Feather name={isRunning ? "pause" : "play"} size={28} color={theme.buttonText} />
        </Pressable>
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressTrack, { backgroundColor: theme.backgroundTertiary }]}>
          <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: theme.primary }]} />
        </View>
        <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
          {Math.round(progress)}% complete
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    textAlign: "center",
  },
  sectionSubtitle: {
    textAlign: "center",
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  label: {
    letterSpacing: 1,
    marginBottom: Spacing.md,
    marginLeft: Spacing.xs,
  },
  destinationScroll: {
    marginBottom: Spacing.xl,
    marginHorizontal: -Spacing.lg,
  },
  destinationContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  destinationCard: {
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    overflow: "hidden",
  },
  destinationContent: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    alignItems: "center",
  },
  taskList: {
    gap: Spacing.sm,
  },
  taskCard: {
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  taskCardContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  taskIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  taskInfo: {
    flex: 1,
  },
  boardingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
  boardingPass: {
    width: "100%",
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Spacing.xl,
  },
  boardingHeader: {
    padding: Spacing.xl,
    alignItems: "center",
  },
  boardingRoute: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  routePoint: {
    flex: 1,
  },
  routeLine: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    gap: Spacing.xs,
  },
  routeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  routeDash: {
    height: 2,
    width: 20,
  },
  boardingDivider: {
    borderTopWidth: 1,
    borderStyle: "dashed",
    marginHorizontal: Spacing.lg,
  },
  boardingDetails: {
    flexDirection: "row",
    padding: Spacing.xl,
    gap: Spacing.xl,
  },
  detailItem: {
    flex: 1,
  },
  boardingBarcode: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    paddingBottom: Spacing.xl,
    gap: 2,
  },
  barcodeBar: {
    opacity: 0.3,
  },
  takeoffButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    paddingHorizontal: Spacing["2xl"],
    borderRadius: BorderRadius.full,
    overflow: "hidden",
    marginBottom: Spacing.lg,
    ...Shadows.fab,
  },
  flyingHeader: {
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  flightPathContainer: {
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  flightPath: {
    marginHorizontal: Spacing.xl,
  },
  timerSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  timerCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    overflow: "hidden",
    ...Shadows.card,
  },
  timerText: {
    fontSize: 48,
    letterSpacing: 2,
  },
  missionCard: {
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  missionContent: {
    padding: Spacing.lg,
    alignItems: "center",
  },
  flyingControls: {
    alignItems: "center",
    marginVertical: Spacing.xl,
  },
  controlButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.fab,
  },
  progressBar: {
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  progressTrack: {
    width: "100%",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  landedContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
  successCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  statsCard: {
    width: "100%",
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
    overflow: "hidden",
  },
  statsContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    height: 40,
    marginHorizontal: Spacing.xl,
  },
  landedActions: {
    alignItems: "center",
    marginTop: Spacing.xl,
    gap: Spacing.lg,
  },
  completeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    paddingHorizontal: Spacing["2xl"],
    borderRadius: BorderRadius.full,
    overflow: "hidden",
    ...Shadows.fab,
  },
});
