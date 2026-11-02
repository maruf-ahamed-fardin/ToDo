import AsyncStorage from '@react-native-async-storage/async-storage';
import { TodoItem } from '../types/todo';

const STORAGE_KEY = '@taskflow_todos_v1';
const INITIALIZED_KEY = '@taskflow_initialized_v1';

const DEFAULT_TODOS: TodoItem[] = [
  {
    id: 'starter-1',
    title: 'Welcome to TaskFlow! Tap to mark complete',
    notes: 'All your tasks are saved automatically offline on your device.',
    completed: false,
    priority: 'high',
    category: 'personal',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'starter-2',
    title: 'Tap any task card to edit details or notes',
    notes: 'You can update priority, category, or add detailed notes anytime.',
    completed: false,
    priority: 'medium',
    category: 'work',
    createdAt: new Date(Date.now() - 60000).toISOString(),
  },
  {
    id: 'starter-3',
    title: 'Set up React Native with Expo & Offline Storage',
    notes: 'Completed initial project setup with AsyncStorage.',
    completed: true,
    priority: 'low',
    category: 'work',
    createdAt: new Date(Date.now() - 120000).toISOString(),
  },
];

export async function loadTodosFromStorage(): Promise<TodoItem[]> {
  try {
    const initialized = await AsyncStorage.getItem(INITIALIZED_KEY);
    const raw = await AsyncStorage.getItem(STORAGE_KEY);

    if (!initialized && !raw) {
      await AsyncStorage.setItem(INITIALIZED_KEY, 'true');
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_TODOS));
      return DEFAULT_TODOS;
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

