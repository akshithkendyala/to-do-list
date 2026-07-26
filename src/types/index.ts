export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type TaskCategory = 'Work' | 'Personal' | 'Fitness' | 'Learning' | 'Focus' | 'Design' | 'Finance' | 'Other';
export type GoalStatus = 'Not Started' | 'In Progress' | 'On Track' | 'At Risk' | 'Completed' | 'Archived';
export type ActiveTab = 'dashboard' | 'goals' | 'analytics' | 'calendar' | 'notes';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: Priority;
  dueTime?: string;
  dueDate?: string; // YYYY-MM-DD
  completed: boolean;
  completedAt?: string;
  estimatedMinutes?: number;
  subtasks?: SubTask[];
  recurring?: 'none' | 'daily' | 'weekly' | 'workdays';
  reminder?: boolean;
  colorTag?: string;
  order: number;
}

export interface ShortTermGoal {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  deadline: string; // YYYY-MM-DD
  status: GoalStatus;
  milestones: SubTask[];
  archived: boolean;
  createdAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  targetDate: string;
  completed: boolean;
}

export interface LongTermGoal {
  id: string;
  vision: string;
  motivationQuote: string;
  category: TaskCategory;
  targetDate: string; // YYYY-MM-DD
  milestones: Milestone[];
  archived: boolean;
  createdAt: string;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string; // YYYY-MM-DD
  activeDaysCount: number;
  history: Record<string, number>; // YYYY-MM-DD -> completion percentage
}

export interface SuccessScoreBreakdown {
  score: number;
  tasksCompletedPoints: number;
  priorityBonus: number;
  goalProgressPoints: number;
  streakBonus: number;
}

export interface DailyReflection {
  date: string; // YYYY-MM-DD
  productivityHours: number;
  reflectionNotes: string;
  mood: 'great' | 'productive' | 'neutral' | 'tired' | 'off';
  topCategory?: TaskCategory;
}

export interface FilterOptions {
  priority: Priority | 'all';
  category: TaskCategory | 'all';
  status: 'all' | 'pending' | 'completed';
  timeframe: 'today' | 'week' | 'month' | 'all';
  searchQuery: string;
}
