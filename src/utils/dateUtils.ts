export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDueStatus(
  dueDate?: string,
  completed?: boolean
): {
  label: string;
  isOverdue: boolean;
  isToday: boolean;
  isTomorrow: boolean;
} | null {
  if (!dueDate) return null;

  const today = getTodayISO();
  const tomorrow = addDaysISO(1);

  if (dueDate === today) {
    return {
      label: 'Today',
      isOverdue: false,
      isToday: true,
      isTomorrow: false,
    };
  }

  if (dueDate === tomorrow) {
    return {
      label: 'Tomorrow',
      isOverdue: false,
      isToday: false,
      isTomorrow: true,
    };
  }

  if (dueDate < today && !completed) {
    return {
      label: `Overdue (${formatShortDate(dueDate)})`,
      isOverdue: true,
      isToday: false,
      isTomorrow: false,
    };
  }

  return {
    label: formatShortDate(dueDate),
    isOverdue: false,
    isToday: false,
    isTomorrow: false,
  };
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const d = new Date(year, month, day);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getGreeting(): { title: string; icon: string } {
  const hour = new Date().getHours();
  if (hour < 12) {
    return { title: 'Good Morning', icon: 'sunny-outline' };
  }
  if (hour < 17) {
    return { title: 'Good Afternoon', icon: 'partly-sunny-outline' };
  }
  return { title: 'Good Evening', icon: 'moon-outline' };
}

