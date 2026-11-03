import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import {
  createStarterTodos,
  DEFAULT_PREFERENCES,
  loadPreferencesFromStorage,
  loadTodosFromStorage,
  savePreferencesToStorage,
  saveTodosToStorage,
} from '../storage/todoStorage';
import {
  Category,
  Priority,
  Recurrence,
  Subtask,
  TodoItem,
  UserPreferences,
} from '../types/todo';
import { AppColors, DARK_COLORS, LIGHT_COLORS } from '../theme/colors';
import { getTodayISO } from '../utils/dateUtils';

export interface CreateTodoInput {
  title: string;
  notes?: string;
  priority: Priority;
  category: Category;
  dueDate?: string;
  recurrence?: Recurrence;
  isPinned?: boolean;
  subtasks?: Subtask[];
}

export interface UpdateTodoInput {
  title?: string;
  notes?: string;
  priority?: Priority;
  category?: Category;
  completed?: boolean;
  dueDate?: string;
  recurrence?: Recurrence;
  isPinned?: boolean;
  subtasks?: Subtask[];
  focusMinutes?: number;
}

interface TodoContextValue {
  todos: TodoItem[];
  preferences: UserPreferences;
  colors: AppColors;
  isLoading: boolean;
  addTodo: (input: CreateTodoInput) => void;
  toggleTodo: (id: string) => void;
  togglePinTodo: (id: string) => void;
  updateTodo: (id: string, updates: UpdateTodoInput) => void;
  deleteTodo: (id: string) => void;
  addSubtask: (todoId: string, title: string) => void;
  toggleSubtask: (todoId: string, subtaskId: string) => void;
  deleteSubtask: (todoId: string, subtaskId: string) => void;
  clearCompleted: () => void;
  resetSampleData: () => void;
  importBackupJson: (rawJson: string) => boolean;
  updatePreferences: (updates: Partial<UserPreferences>) => void;
  recordFocusSession: (minutes: number, taskId?: string) => void;
  stats: {
    total: number;
    completed: number;
    active: number;
    overdue: number;
    dueToday: number;
    pinned: number;
    completedToday: number;
    progressPercent: number;
    dailyGoalPercent: number;
  };
}

const TodoContext = createContext<TodoContextValue | undefined>(undefined);

export function TodoProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [preferences, setPreferences] =
    useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    Promise.all([loadTodosFromStorage(), loadPreferencesFromStorage()]).then(
      ([storedTodos, storedPrefs]) => {
        if (isMounted) {
          setTodos(storedTodos);
          setPreferences(storedPrefs);
          setIsLoading(false);
        }
      }
    );
    return () => {
      isMounted = false;
    };
  }, []);

  const colors = useMemo<AppColors>(() => {
    const mode = preferences.themeMode;
    if (mode === 'dark') return DARK_COLORS;
    if (mode === 'light') return LIGHT_COLORS;
    return systemColorScheme === 'dark' ? DARK_COLORS : LIGHT_COLORS;
  }, [preferences.themeMode, systemColorScheme]);

  const persistUpdate = useCallback(
    (updater: (prev: TodoItem[]) => TodoItem[]) => {
      setTodos((prev) => {
        const next = updater(prev);
        void saveTodosToStorage(next);
        return next;
      });
    },
    []
  );

  const updatePreferences = useCallback((updates: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...updates };
      void savePreferencesToStorage(next);
      return next;
    });
  }, []);

  const addTodo = useCallback(
    (input: CreateTodoInput) => {
      const trimmedTitle = input.title.trim();
      if (!trimmedTitle) return;

      const newTodo: TodoItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: trimmedTitle,
        notes: input.notes?.trim() || undefined,
        completed: false,
        priority: input.priority,
        category: input.category,
        dueDate: input.dueDate || undefined,
        recurrence: input.recurrence ?? 'none',
        isPinned: input.isPinned ?? false,
        subtasks: input.subtasks ?? [],
        focusMinutes: 0,
        createdAt: new Date().toISOString(),
      };

      persistUpdate((prev) => [newTodo, ...prev]);
    },
    [persistUpdate]
  );

  const toggleTodo = useCallback(
    (id: string) => {
      persistUpdate((prev) =>
        prev.map((todo) => {
          if (todo.id !== id) return todo;
          const nextCompleted = !todo.completed;
          return {
            ...todo,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
          };
        })
      );
    },
    [persistUpdate]
  );

  const togglePinTodo = useCallback(
    (id: string) => {
      persistUpdate((prev) =>
        prev.map((todo) =>
          todo.id === id ? { ...todo, isPinned: !todo.isPinned } : todo
        )
      );
    },
    [persistUpdate]
  );

  const updateTodo = useCallback(
    (id: string, updates: UpdateTodoInput) => {
      persistUpdate((prev) =>
        prev.map((todo) => (todo.id === id ? { ...todo, ...updates } : todo))
      );
    },
    [persistUpdate]
  );

  const deleteTodo = useCallback(
    (id: string) => {
      persistUpdate((prev) => prev.filter((todo) => todo.id !== id));
    },
    [persistUpdate]
  );

  const addSubtask = useCallback(
    (todoId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const newSub: Subtask = {
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: trimmed,
        completed: false,
      };
      persistUpdate((prev) =>
        prev.map((todo) =>
          todo.id === todoId
            ? { ...todo, subtasks: [...(todo.subtasks ?? []), newSub] }
            : todo
        )
      );
    },
    [persistUpdate]
  );

  const toggleSubtask = useCallback(
    (todoId: string, subtaskId: string) => {
      persistUpdate((prev) =>
        prev.map((todo) => {
          if (todo.id !== todoId) return todo;
          const nextSubtasks = (todo.subtasks ?? []).map((s) =>
            s.id === subtaskId ? { ...s, completed: !s.completed } : s
          );
          return { ...todo, subtasks: nextSubtasks };
        })
      );
    },
    [persistUpdate]
  );

  const deleteSubtask = useCallback(
    (todoId: string, subtaskId: string) => {
      persistUpdate((prev) =>
        prev.map((todo) => {
          if (todo.id !== todoId) return todo;
          return {
            ...todo,
            subtasks: (todo.subtasks ?? []).filter((s) => s.id !== subtaskId),
          };
        })
      );
    },
    [persistUpdate]
  );

  const clearCompleted = useCallback(() => {
    persistUpdate((prev) => prev.filter((todo) => !todo.completed));
  }, [persistUpdate]);

  const resetSampleData = useCallback(() => {
    const sample = createStarterTodos();
    setTodos(sample);
    void saveTodosToStorage(sample);
  }, []);

  const importBackupJson = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson);
      if (Array.isArray(parsed)) {
        setTodos(parsed as TodoItem[]);
        void saveTodosToStorage(parsed as TodoItem[]);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  const recordFocusSession = useCallback(
    (minutes: number, taskId?: string) => {
      setPreferences((prev) => {
        const next: UserPreferences = {
          ...prev,
          totalFocusMinutes: prev.totalFocusMinutes + minutes,
          completedFocusSessions: prev.completedFocusSessions + 1,
        };
        void savePreferencesToStorage(next);
        return next;
      });

      if (taskId) {
        persistUpdate((prev) =>
          prev.map((todo) =>
            todo.id === taskId
              ? { ...todo, focusMinutes: (todo.focusMinutes ?? 0) + minutes }
              : todo
          )
        );
      }
    },
    [persistUpdate]
  );

  const stats = useMemo(() => {
    const today = getTodayISO();
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const active = total - completed;
    const overdue = todos.filter(
      (t) => !t.completed && t.dueDate && t.dueDate < today
    ).length;
    const dueToday = todos.filter(
      (t) => !t.completed && t.dueDate === today
    ).length;
    const pinned = todos.filter((t) => !t.completed && t.isPinned).length;
    const completedToday = todos.filter(
      (t) =>
        t.completed &&
        ((t.completedAt && t.completedAt.startsWith(today)) ||
          t.dueDate === today)
    ).length;

    const progressPercent =
      total > 0 ? Math.round((completed / total) * 100) : 0;
    const dailyGoalPercent = Math.min(
      100,
      Math.round((completedToday / Math.max(1, preferences.dailyGoal)) * 100)
    );

    return {
      total,
      completed,
      active,
      overdue,
      dueToday,
      pinned,
      completedToday,
      progressPercent,
      dailyGoalPercent,
    };
  }, [todos, preferences.dailyGoal]);

  const value = useMemo(
    () => ({
      todos,
      preferences,
      colors,
      isLoading,
      addTodo,
      toggleTodo,
      togglePinTodo,
      updateTodo,
      deleteTodo,
      addSubtask,
      toggleSubtask,
      deleteSubtask,
      clearCompleted,
      resetSampleData,
      importBackupJson,
      updatePreferences,
      recordFocusSession,
      stats,
    }),
    [
      todos,
      preferences,
      colors,
      isLoading,
      addTodo,
      toggleTodo,
      togglePinTodo,
      updateTodo,
      deleteTodo,
      addSubtask,
      toggleSubtask,
      deleteSubtask,
      clearCompleted,
      resetSampleData,
      importBackupJson,
      updatePreferences,
      recordFocusSession,
      stats,
    ]
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodos(): TodoContextValue {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodos must be used within a TodoProvider');
  }
  return context;
}
