import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { loadTodosFromStorage, saveTodosToStorage } from '../storage/todoStorage';
import { Category, Priority, TodoItem } from '../types/todo';

interface CreateTodoInput {
  title: string;
  notes?: string;
  priority: Priority;
  category: Category;
}

interface UpdateTodoInput {
  title?: string;
  notes?: string;
  priority?: Priority;
  category?: Category;
  completed?: boolean;
}

interface TodoContextValue {
  todos: TodoItem[];
  isLoading: boolean;
  addTodo: (input: CreateTodoInput) => void;
  toggleTodo: (id: string) => void;
  updateTodo: (id: string, updates: UpdateTodoInput) => void;
  deleteTodo: (id: string) => void;
  clearCompleted: () => void;
  stats: {
    total: number;
    completed: number;
    active: number;
    progressPercent: number;
  };
}

const TodoContext = createContext<TodoContextValue | undefined>(undefined);

export function TodoProvider({ children }: { children: React.ReactNode }) {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    loadTodosFromStorage().then((storedTodos) => {
      if (isMounted) {
        setTodos(storedTodos);
        setIsLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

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
        createdAt: new Date().toISOString(),
      };

      persistUpdate((prev) => [newTodo, ...prev]);
    },
    [persistUpdate]
  );

  const toggleTodo = useCallback(
    (id: string) => {
      persistUpdate((prev) =>
        prev.map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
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

  const clearCompleted = useCallback(() => {
    persistUpdate((prev) => prev.filter((todo) => !todo.completed));
  }, [persistUpdate]);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const active = total - completed;
    const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, active, progressPercent };
  }, [todos]);

  const value = useMemo(
    () => ({
      todos,
      isLoading,
      addTodo,
      toggleTodo,
      updateTodo,
      deleteTodo,
      clearCompleted,
      stats,
    }),
    [todos, isLoading, addTodo, toggleTodo, updateTodo, deleteTodo, clearCompleted, stats]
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

