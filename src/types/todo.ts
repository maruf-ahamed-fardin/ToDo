export type Priority = 'low' | 'medium' | 'high';

export type Category =
  | 'personal'
  | 'work'
  | 'shopping'
  | 'health'
  | 'finance'
  | 'study';

export type Recurrence = 'none' | 'daily' | 'weekly' | 'monthly';

export type SmartFilter =
  | 'all'
  | 'today'
  | 'upcoming'
  | 'overdue'
  | 'pinned'
  | 'completed';

export type SortOption =
  | 'smart'
  | 'dueDate'
  | 'priority'
  | 'newest'
  | 'alphabetical';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TodoItem {
  id: string;
  title: string;
  notes?: string;
  completed: boolean;
  priority: Priority;
  category: Category;
  dueDate?: string; // YYYY-MM-DD
  recurrence?: Recurrence;
  isPinned?: boolean;
  subtasks?: Subtask[];
  focusMinutes?: number;
  createdAt: string;
  completedAt?: string;
}

export interface UserPreferences {
  userName: string;
  dailyGoal: number;
  themeMode: ThemeMode;
  totalFocusMinutes: number;
  completedFocusSessions: number;
}

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; bg: string; darkBg: string; weight: number }
> = {
  high: {
    label: 'High',
    color: '#E11D48',
    bg: '#FFE4E6',
    darkBg: 'rgba(225, 29, 72, 0.16)',
    weight: 3,
  },
  medium: {
    label: 'Medium',
    color: '#D97706',
    bg: '#FEF3C7',
    darkBg: 'rgba(217, 119, 6, 0.16)',
    weight: 2,
  },
  low: {
    label: 'Low',
    color: '#0284C7',
    bg: '#E0F2FE',
    darkBg: 'rgba(2, 132, 199, 0.16)',
    weight: 1,
  },
};

export const CATEGORY_CONFIG: Record<
  Category,
  { label: string; icon: string; color: string; bg: string; darkBg: string }
> = {
  personal: {
    label: 'Personal',
    icon: 'person-outline',
    color: '#0D9488',
    bg: '#F0FDFA',
    darkBg: 'rgba(13, 148, 136, 0.15)',
  },
  work: {
    label: 'Work',
    icon: 'briefcase-outline',
    color: '#2563EB',
    bg: '#EFF6FF',
    darkBg: 'rgba(37, 99, 235, 0.15)',
  },
  shopping: {
    label: 'Shopping',
    icon: 'bag-handle-outline',
    color: '#D97706',
    bg: '#FFFBEB',
    darkBg: 'rgba(217, 119, 6, 0.15)',
  },
  health: {
    label: 'Health',
    icon: 'heart-outline',
    color: '#059669',
    bg: '#ECFDF5',
    darkBg: 'rgba(5, 150, 105, 0.15)',
  },
  finance: {
    label: 'Finance',
    icon: 'card-outline',
    color: '#4F46E5',
    bg: '#EEF2FF',
    darkBg: 'rgba(79, 70, 229, 0.15)',
  },
  study: {
    label: 'Study',
    icon: 'book-outline',
    color: '#9333EA',
    bg: '#FAF5FF',
    darkBg: 'rgba(147, 51, 234, 0.15)',
  },
};

export const RECURRENCE_CONFIG: Record<
  Recurrence,
  { label: string; icon: string }
> = {
  none: { label: 'Once', icon: 'calendar-outline' },
  daily: { label: 'Daily', icon: 'repeat-outline' },
  weekly: { label: 'Weekly', icon: 'sync-outline' },
  monthly: { label: 'Monthly', icon: 'calendar-number-outline' },
};
