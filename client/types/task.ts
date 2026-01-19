export interface Task {
  id: string;
  title: string;
  notes: string;
  date: string;
  duration: number;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface UserProfile {
  name: string;
  focusDuration: number;
  breakDuration: number;
  defaultTaskDuration: number;
  notificationsEnabled: boolean;
}

export interface FocusSession {
  id: string;
  taskId: string;
  startedAt: string;
  duration: number;
  completedAt?: string;
}
