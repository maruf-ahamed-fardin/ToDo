export type Priority = 'low' | 'medium' | 'high';

export type Category = 'personal' | 'work' | 'shopping' | 'health';

export type FilterStatus = 'all' | 'active' | 'completed';

export interface TodoItem {
  id: string;
  title: string;
  notes?: string;
  completed: boolean;
  priority: Priority;
  category: Category;
  createdAt: string;
}

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; bg: string }
> = {
  low: { label: 'Low', color: '#0284C7', bg: '#E0F2FE' },
  medium: { label: 'Medium', color: '#D97706', bg: '#FEF3C7' },
  high: { label: 'High', color: '#DC2626', bg: '#FEE2E2' },
};

export const CATEGORY_CONFIG: Record<
  Category,
  { label: string; icon: string; color: string; bg: string }
> = {
  personal: {
    label: 'Personal',
    icon: 'person-outline',
    color: '#6366F1',
    bg: '#EEF2FF',
  },
  work: {
    label: 'Work',
    icon: 'briefcase-outline',
    color: '#0D9488',
    bg: '#CCFBF1',
  },
  shopping: {
    label: 'Shopping',
    icon: 'cart-outline',
    color: '#EC4899',
    bg: '#FCE7F3',
  },
  health: {
    label: 'Health',
    icon: 'fitness-outline',
    color: '#16A34A',
    bg: '#DCFCE7',
  },
};

