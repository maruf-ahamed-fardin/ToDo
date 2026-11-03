import AsyncStorage from '@react-native-async-storage/async-storage';
import { TodoItem, UserPreferences } from '../types/todo';
import { addDaysISO, getTodayISO } from '../utils/dateUtils';

const STORAGE_KEY = '@taskflow_todos_v2';
const PREFS_KEY = '@taskflow_prefs_v2';
const INITIALIZED_KEY = '@taskflow_initialized_v2';

export const DEFAULT_PREFERENCES: UserPreferences = {
  userName: 'Achiever',
  dailyGoal: 5,
  themeMode: 'system',
  totalFocusMinutes: 50,
  completedFocusSessions: 2,
};

export function createStarterTodos(): TodoItem[] {
  const today = getTodayISO();
  const tomorrow = addDaysISO(1);

  return [
    {
      id: 'starter-1',
      title: 'Complete daily workout & hydration',
      notes: '30 mins cardio + strength training session and 2.5L water.',
      completed: false,
      priority: 'high',
      category: 'health',
      dueDate: today,
      recurrence: 'daily',
      isPinned: true,
      focusMinutes: 25,
      subtasks: [
        { id: 'sub-1', title: '10 min warm-up & stretching', completed: true },
        { id: 'sub-2', title: '20 min main workout', completed: false },
        { id: 'sub-3', title: 'Drink 2.5L water throughout day', completed: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'starter-2',
      title: 'Review mobile app UI & Play Store checklist',
      notes: 'Verify responsive layout, dark mode, focus timer, and analytics tab.',
      completed: false,
      priority: 'high',
      category: 'work',
      dueDate: today,
      recurrence: 'none',
      isPinned: true,
      focusMinutes: 25,
      subtasks: [
        { id: 'sub-4', title: 'Test dark & light theme switching', completed: true },
        { id: 'sub-5', title: 'Try Pomodoro focus timer session', completed: true },
        { id: 'sub-6', title: 'Generate EAS production build', completed: false },
      ],
      createdAt: new Date(Date.now() - 60000).toISOString(),
    },
    {
      id: 'starter-3',
      title: 'Buy weekly groceries & essentials',
      notes: 'Fresh fruits, oats, coffee beans, and olive oil.',
      completed: false,
      priority: 'medium',
      category: 'shopping',
      dueDate: tomorrow,
      recurrence: 'weekly',
      isPinned: false,
      subtasks: [
        { id: 'sub-7', title: 'Fruits & vegetables', completed: false },
        { id: 'sub-8', title: 'Coffee & breakfast items', completed: false },
      ],
      createdAt: new Date(Date.now() - 120000).toISOString(),
    },
    {
      id: 'starter-4',
      title: 'Read 15 pages of TypeScript / Architecture book',
      notes: 'Take quick summary notes after reading.',
      completed: true,
      priority: 'low',
      category: 'study',
      dueDate: today,
      recurrence: 'daily',
      isPinned: false,
      createdAt: new Date(Date.now() - 180000).toISOString(),
      completedAt: new Date().toISOString(),
    },
  ];
}

export async function loadTodosFromStorage(): Promise<TodoItem[]> {
  try {
    const initialized = await AsyncStorage.getItem(INITIALIZED_KEY);
    const raw = await AsyncStorage.getItem(STORAGE_KEY);

    if (!initialized && !raw) {
      const starter = createStarterTodos();
      await AsyncStorage.setItem(INITIALIZED_KEY, 'true');
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
      return starter;
    }

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TodoItem[]) : [];
  } catch (error) {
    console.error('Failed to load todos from local storage:', error);
    return [];
  }
}

export async function saveTodosToStorage(todos: TodoItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error('Failed to save todos to local storage:', error);
  }
}

export async function loadPreferencesFromStorage(): Promise<UserPreferences> {
  try {
    const raw = await AsyncStorage.getItem(PREFS_KEY);
    if (!raw) {
      await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(DEFAULT_PREFERENCES));
      return DEFAULT_PREFERENCES;
    }
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch (error) {
    console.error('Failed to load preferences:', error);
    return DEFAULT_PREFERENCES;
  }
}

export async function savePreferencesToStorage(
  prefs: UserPreferences
): Promise<void> {
  try {
    await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch (error) {
    console.error('Failed to save preferences:', error);
  }
}
