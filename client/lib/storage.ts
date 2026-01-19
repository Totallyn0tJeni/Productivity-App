import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task, UserProfile, FocusSession } from "@/types/task";

const TASKS_KEY = "@focus_planner_tasks";
const PROFILE_KEY = "@focus_planner_profile";
const SESSIONS_KEY = "@focus_planner_sessions";

const defaultProfile: UserProfile = {
  name: "",
  focusDuration: 25,
  breakDuration: 5,
  defaultTaskDuration: 30,
  notificationsEnabled: false,
};

export async function getTasks(): Promise<Task[]> {
  try {
    const data = await AsyncStorage.getItem(TASKS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting tasks:", error);
    return [];
  }
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  try {
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Error saving tasks:", error);
  }
}

export async function addTask(task: Task): Promise<void> {
  const tasks = await getTasks();
  tasks.push(task);
  await saveTasks(tasks);
}

export async function updateTask(updatedTask: Task): Promise<void> {
  const tasks = await getTasks();
  const index = tasks.findIndex((t) => t.id === updatedTask.id);
  if (index !== -1) {
    tasks[index] = updatedTask;
    await saveTasks(tasks);
  }
}

export async function deleteTask(taskId: string): Promise<void> {
  const tasks = await getTasks();
  const filtered = tasks.filter((t) => t.id !== taskId);
  await saveTasks(filtered);
}

export async function toggleTaskComplete(taskId: string): Promise<Task | null> {
  const tasks = await getTasks();
  const index = tasks.findIndex((t) => t.id === taskId);
  if (index !== -1) {
    tasks[index].completed = !tasks[index].completed;
    tasks[index].completedAt = tasks[index].completed
      ? new Date().toISOString()
      : undefined;
    await saveTasks(tasks);
    return tasks[index];
  }
  return null;
}

export async function getProfile(): Promise<UserProfile> {
  try {
    const data = await AsyncStorage.getItem(PROFILE_KEY);
    return data ? { ...defaultProfile, ...JSON.parse(data) } : defaultProfile;
  } catch (error) {
    console.error("Error getting profile:", error);
    return defaultProfile;
  }
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.error("Error saving profile:", error);
  }
}

export async function getSessions(): Promise<FocusSession[]> {
  try {
    const data = await AsyncStorage.getItem(SESSIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting sessions:", error);
    return [];
  }
}

export async function addSession(session: FocusSession): Promise<void> {
  const sessions = await getSessions();
  sessions.push(session);
  await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export async function getTasksForDate(date: string): Promise<Task[]> {
  const tasks = await getTasks();
  return tasks.filter((t) => t.date === date);
}

export async function getTasksForWeek(startDate: Date): Promise<Task[]> {
  const tasks = await getTasks();
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);

  return tasks.filter((t) => {
    const taskDate = new Date(t.date);
    return taskDate >= start && taskDate < end;
  });
}
