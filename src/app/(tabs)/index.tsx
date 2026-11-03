import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Easing,
  FlatList,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  useAnimatedValue,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTodos } from '../../context/TodoContext';
import {
  CATEGORY_CONFIG,
  Category,
  PRIORITY_CONFIG,
  SmartFilter,
  SortOption,
  TodoItem,
} from '../../types/todo';
import { TodoCard } from '../../components/TodoCard';
import { AddTodoModal } from '../../components/AddTodoModal';
import {
  addDaysISO,
  formatShortDate,
  getGreeting,
  getTodayISO,
} from '../../utils/dateUtils';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const CATEGORIES: Category[] = [
  'personal',
  'work',
  'shopping',
  'health',
  'finance',
  'study',
];

const SORT_OPTIONS: { key: SortOption; label: string; icon: string }[] = [
  { key: 'smart', label: 'Smart', icon: 'sparkles-outline' },
  { key: 'priority', label: 'Priority', icon: 'flag-outline' },
  { key: 'dueDate', label: 'Due Date', icon: 'calendar-outline' },
  { key: 'newest', label: 'Newest', icon: 'time-outline' },
  { key: 'alphabetical', label: 'A–Z', icon: 'text-outline' },
];

interface WeekDayItem {
  iso: string;
  dayName: string;
  dayNumber: string;
  isToday: boolean;
}

function buildWeekDays(): WeekDayItem[] {
  const days: WeekDayItem[] = [];
  const todayISO = getTodayISO();
  for (let offset = -2; offset <= 4; offset++) {
    const iso = addDaysISO(offset);
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNumber = String(d.getDate());
    days.push({
      iso,
      dayName,
      dayNumber,
      isToday: iso === todayISO,
    });
  }
  return days;
}

export default function HomeScreen() {
  const {
    todos,
    preferences,
    colors,
    addTodo,
    toggleTodo,
    togglePinTodo,
    deleteTodo,
    clearCompleted,
    updatePreferences,
    stats,
  } = useTodos();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [smartFilter, setSmartFilter] = useState<SmartFilter>('all');
  const [selectedDateISO, setSelectedDateISO] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>(
    'all'
  );
  const [sortBy, setSortBy] = useState<SortOption>('smart');
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);

  const progressAnim = useAnimatedValue(0);
  const fabScale = useAnimatedValue(1);
  const toastAnim = useAnimatedValue(0);

  const greeting = useMemo(() => getGreeting(), []);
  const weekDays = useMemo(() => buildWeekDays(), []);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: stats.progressPercent,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [stats.progressPercent, progressAnim]);

  const showToast = useCallback(
    (message: string) => {
      setToastText(message);
      toastAnim.setValue(0);
      Animated.sequence([
        Animated.spring(toastAnim, {
          toValue: 1,
          useNativeDriver: true,
          speed: 35,
          bounciness: 5,
        }),
        Animated.delay(1300),
        Animated.timing(toastAnim, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }),
      ]).start(() => setToastText(null));
    },
    [toastAnim]
  );

  const handleAnimatedToggle = useCallback(
    (id: string) => {
      toggleTodo(id);
      showToast('Task status updated');
    },
    [toggleTodo, showToast]
  );

  const handleAnimatedDelete = useCallback(
    (id: string) => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      deleteTodo(id);
      showToast('Task removed');
    },
    [deleteTodo, showToast]
  );

  const handleSelectSegment = useCallback((key: SmartFilter) => {
    setSelectedDateISO(null);
    setSmartFilter(key);
  }, []);

  const renderTodoItem = useCallback(
    ({ item }: { item: TodoItem }) => (
      <TodoCard
        todo={item}
        onToggle={handleAnimatedToggle}
        onTogglePin={togglePinTodo}
        onDelete={handleAnimatedDelete}
      />
    ),
    [handleAnimatedToggle, togglePinTodo, handleAnimatedDelete]
  );

  const primarySegments: { key: SmartFilter; label: string; count: number }[] =
    useMemo(
      () => [
        { key: 'all', label: 'All', count: stats.active },
        { key: 'today', label: 'Today', count: stats.dueToday },
        { key: 'pinned', label: 'Saved', count: stats.pinned },
        { key: 'completed', label: 'Done', count: stats.completed },
      ],
      [stats]
    );

  const filteredAndSortedTodos = useMemo(() => {
    const today = getTodayISO();

    const filtered = todos.filter((todo) => {
      if (selectedDateISO) {
        if (todo.dueDate !== selectedDateISO) return false;
      } else if (smartFilter === 'today') {
        if (todo.completed || todo.dueDate !== today) return false;
      } else if (smartFilter === 'upcoming') {
        if (todo.completed || !todo.dueDate || todo.dueDate <= today)
          return false;
      } else if (smartFilter === 'overdue') {
        if (todo.completed || !todo.dueDate || todo.dueDate >= today)
          return false;
      } else if (smartFilter === 'pinned') {
        if (!todo.isPinned) return false;
      } else if (smartFilter === 'completed') {
        if (!todo.completed) return false;
      }

      if (selectedCategory !== 'all' && todo.category !== selectedCategory) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = todo.title.toLowerCase().includes(q);
        const matchesNotes = todo.notes?.toLowerCase().includes(q) ?? false;
        const matchesSubtasks =
          todo.subtasks?.some((s) => s.title.toLowerCase().includes(q)) ??
          false;
        if (!matchesTitle && !matchesNotes && !matchesSubtasks) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (smartFilter !== 'completed' && a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      if (sortBy === 'smart') {
        if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
          return a.isPinned ? -1 : 1;
        }
        const weightDiff =
          PRIORITY_CONFIG[b.priority].weight -
          PRIORITY_CONFIG[a.priority].weight;
        if (weightDiff !== 0) return weightDiff;
        if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return b.createdAt.localeCompare(a.createdAt);
      }

      if (sortBy === 'priority') {
        return (
          PRIORITY_CONFIG[b.priority].weight -
          PRIORITY_CONFIG[a.priority].weight
        );
      }

      if (sortBy === 'dueDate') {
        if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return 0;
      }

      if (sortBy === 'alphabetical') {
        return a.title.localeCompare(b.title);
      }

      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [
    todos,
    smartFilter,
    selectedDateISO,
    selectedCategory,
    searchQuery,
    sortBy,
  ]);

  const hasActiveFilterOrSort =
    selectedCategory !== 'all' ||
    sortBy !== 'smart' ||
    smartFilter === 'overdue' ||
    smartFilter === 'upcoming' ||
    selectedDateISO !== null;

  const toggleQuickTheme = () => {
    updatePreferences({
      themeMode: colors.isDark ? 'light' : 'dark',
    });
  };

  const animatedWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  const userInitial = (preferences.userName.trim()[0] ?? 'A').toUpperCase();

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <View style={styles.screenWrapper}>
        <FlatList
          style={styles.flatList}
          data={filteredAndSortedTodos}
          keyExtractor={(item) => item.id}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.headerContainer}>
              {/* 1. Designer Top Bar with User Monogram Avatar & Action Buttons */}
              <View style={styles.topBar}>
                <View style={styles.userProfileRow}>
                  <View
                    style={[
                      styles.avatarSquircle,
                      {
                        backgroundColor: colors.primary,
                      },
                    ]}
                  >
                    <Text style={styles.avatarLetter}>{userInitial}</Text>
                    <View
                      style={[
                        styles.onlineDot,
                        {
                          backgroundColor: colors.accent,
                          borderColor: colors.background,
                        },
                      ]}
                    />
                  </View>

                  <View>
                    <Text
                      style={[
                        styles.greetingLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {greeting.title}, {preferences.userName}
                    </Text>
                    <Text
                      style={[
                        styles.screenTitle,
                        { color: colors.textPrimary },
                      ]}
                    >
                      Workspace
                    </Text>
                  </View>
                </View>

                <View style={styles.topBarActions}>
                  <Pressable
                    onPress={() => {
                      LayoutAnimation.configureNext(
                        LayoutAnimation.Presets.easeInEaseOut
                      );
                      if (isSearchOpen) setSearchQuery('');
                      setIsSearchOpen((prev) => !prev);
                    }}
                    style={[
                      styles.iconBtn,
                      {
                        backgroundColor: isSearchOpen
                          ? colors.primarySoft
                          : colors.surface,
                        borderColor: isSearchOpen
                          ? colors.accent
                          : colors.borderSubtle,
                      },
                    ]}
                    hitSlop={6}
                  >
                    <Ionicons
                      name={isSearchOpen ? 'close' : 'search-outline'}
                      size={18}
                      color={isSearchOpen ? colors.accent : colors.textPrimary}
                    />
                  </Pressable>

                  <Pressable
                    onPress={() => setIsFilterSheetOpen(true)}
                    style={[
                      styles.iconBtn,
                      {
                        backgroundColor: hasActiveFilterOrSort
                          ? colors.primarySoft
                          : colors.surface,
                        borderColor: hasActiveFilterOrSort
                          ? colors.accent
                          : colors.borderSubtle,
                      },
                    ]}
                    hitSlop={6}
                  >
                    <Ionicons
                      name="funnel-outline"
                      size={17}
                      color={
                        hasActiveFilterOrSort
                          ? colors.accent
                          : colors.textPrimary
                      }
                    />
                    {hasActiveFilterOrSort && (
                      <View
                        style={[
                          styles.activeFilterDot,
                          { backgroundColor: colors.accent },
                        ]}
                      />
                    )}
                  </Pressable>

                  <Pressable
                    onPress={toggleQuickTheme}
                    style={[
                      styles.iconBtn,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                    hitSlop={6}
                  >
                    <Ionicons
                      name={colors.isDark ? 'sunny-outline' : 'moon-outline'}
                      size={18}
                      color={colors.textPrimary}
                    />
                  </Pressable>
                </View>
              </View>

              {/* Expandable Search Input */}
              {isSearchOpen && (
                <View
                  style={[
                    styles.searchBar,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="search-outline"
                    size={17}
                    color={colors.textMuted}
                  />
                  <TextInput
                    style={[styles.searchInput, { color: colors.textPrimary }]}
                    placeholder="Search tasks, notes, or subtasks..."
                    placeholderTextColor={colors.textMuted}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    autoFocus
                  />
                  {searchQuery.length > 0 && (
                    <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                      <Ionicons
                        name="close-circle"
                        size={17}
                        color={colors.textMuted}
                      />
                    </Pressable>
                  )}
                </View>
              )}

              {/* 2. Interactive 7-Day Calendar Timeline Strip */}
              <View style={styles.weekStripContainer}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.weekStripScroll}
                >
                  {weekDays.map((day) => {
                    const isSelected = selectedDateISO === day.iso;
                    const highlight =
                      isSelected || (!selectedDateISO && day.isToday);
                    const hasTasksOnDay = todos.some(
                      (t) => !t.completed && t.dueDate === day.iso
                    );

                    return (
                      <Pressable
                        key={day.iso}
                        onPress={() => {
                          setSelectedDateISO((prev) =>
                            prev === day.iso ? null : day.iso
                          );
                        }}
                        style={[
                          styles.dayCapsule,
                          {
                            backgroundColor: highlight
                              ? colors.accent
                              : colors.surface,
                            borderColor: highlight
                              ? colors.accent
                              : colors.borderSubtle,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayNameText,
                            {
                              color: highlight
                                ? 'rgba(255,255,255,0.82)'
                                : colors.textMuted,
                            },
                          ]}
                        >
                          {day.dayName}
                        </Text>
                        <Text
                          style={[
                            styles.dayNumberText,
                            {
                              color: highlight ? '#FFFFFF' : colors.textPrimary,
                            },
                          ]}
                        >
                          {day.dayNumber}
                        </Text>
                        <View
                          style={[
                            styles.dayTaskDot,
                            {
                              backgroundColor: hasTasksOnDay
                                ? highlight
                                  ? '#FFFFFF'
                                  : colors.accent
                                : 'transparent',
                            },
                          ]}
                        />
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {/* 3. Bento Hero Card + 3 Quick Metric Tiles */}
              <View style={styles.bentoSection}>
                {/* Main Hero Bento Card */}
                <View
                  style={[
                    styles.heroBentoCard,
                    {
                      backgroundColor: colors.isDark ? '#141B24' : '#111827',
                      borderColor: colors.isDark ? '#1E293B' : '#1F2937',
                    },
                  ]}
                >
                  <View style={styles.heroTopRow}>
                    <View style={styles.heroLeftCol}>
                      <View style={styles.heroTagPill}>
                        <Ionicons
                          name="sparkles"
                          size={11}
                          color="#2DD4BF"
                        />
                        <Text style={styles.heroTagText}>DAILY MOMENTUM</Text>
                      </View>

                      <Text style={styles.heroHeadline}>
                        {stats.active === 0
                          ? 'All tasks complete!'
                          : `${stats.completedToday} of ${preferences.dailyGoal} daily goal`}
                      </Text>
                      <Text style={styles.heroSubtext}>
                        {stats.active} active · {stats.completed} finished
                      </Text>
                    </View>

                    {/* Circular Percentage Ring */}
                    <View style={styles.progressOrb}>
                      <View style={styles.progressOrbInner}>
                        <Text style={styles.progressOrbValue}>
                          {stats.progressPercent}%
                        </Text>
                        <Text style={styles.progressOrbLabel}>DONE</Text>
                      </View>
                    </View>
                  </View>

                  {/* Animated Progress Track */}
                  <View style={styles.heroProgressTrack}>
                    <Animated.View
                      style={[
                        styles.heroProgressFill,
                        {
                          width: animatedWidth,
                        },
                      ]}
                    />
                  </View>

                  {/* Hero Bottom Footer Row */}
                  <View style={styles.heroFooterRow}>
                    <View style={styles.heroFocusStat}>
                      <Ionicons name="flame" size={14} color="#FBBF24" />
                      <Text style={styles.heroFocusStatText}>
                        {preferences.totalFocusMinutes}m focused
                      </Text>
                    </View>

                    <Pressable
                      onPress={() => router.push('/(tabs)/focus')}
                      style={styles.heroFocusLaunchBtn}
                    >
                      <Text style={styles.heroFocusLaunchText}>
                        Focus Studio
                      </Text>
                      <Ionicons
                        name="arrow-forward"
                        size={13}
                        color="#0F172A"
                      />
                    </Pressable>
                  </View>
                </View>

                {/* 3 Mini Bento Quick-Filter Tiles */}
                <View style={styles.miniBentoRow}>
                  <Pressable
                    onPress={() =>
                      handleSelectSegment(
                        smartFilter === 'today' ? 'all' : 'today'
                      )
                    }
                    style={[
                      styles.miniBentoTile,
                      {
                        backgroundColor: colors.surface,
                        borderColor:
                          smartFilter === 'today'
                            ? colors.accent
                            : colors.borderSubtle,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.miniIconBadge,
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Ionicons
                        name="today-outline"
                        size={15}
                        color={colors.accent}
                      />
                    </View>
                    <Text
                      style={[
                        styles.miniBentoCount,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {stats.dueToday}
                    </Text>
                    <Text
                      style={[
                        styles.miniBentoLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Due Today
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      handleSelectSegment(
                        smartFilter === 'pinned' ? 'all' : 'pinned'
                      )
                    }
                    style={[
                      styles.miniBentoTile,
                      {
                        backgroundColor: colors.surface,
                        borderColor:
                          smartFilter === 'pinned'
                            ? '#F59E0B'
                            : colors.borderSubtle,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.miniIconBadge,
                        { backgroundColor: colors.warningSoft },
                      ]}
                    >
                      <Ionicons name="star" size={15} color="#F59E0B" />
                    </View>
                    <Text
                      style={[
                        styles.miniBentoCount,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {stats.pinned}
                    </Text>
                    <Text
                      style={[
                        styles.miniBentoLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Starred
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      handleSelectSegment(
                        smartFilter === 'completed' ? 'all' : 'completed'
                      )
                    }
                    style={[
                      styles.miniBentoTile,
                      {
                        backgroundColor: colors.surface,
                        borderColor:
                          smartFilter === 'completed'
                            ? colors.success
                            : colors.borderSubtle,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.miniIconBadge,
                        { backgroundColor: colors.successSoft },
                      ]}
                    >
                      <Ionicons
                        name="checkmark-done"
                        size={15}
                        color={colors.success}
                      />
                    </View>
                    <Text
                      style={[
                        styles.miniBentoCount,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {stats.completed}
                    </Text>
                    <Text
                      style={[
                        styles.miniBentoLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Completed
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* 4. Single Unified 4-Segment Control */}
              <View
                style={[
                  styles.segmentedTrack,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                {primarySegments.map((seg) => {
                  const active = !selectedDateISO && smartFilter === seg.key;
                  return (
                    <Pressable
                      key={seg.key}
                      onPress={() => handleSelectSegment(seg.key)}
                      style={[
                        styles.segmentItem,
                        active && {
                          backgroundColor: colors.primary,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.segmentLabel,
                          {
                            color: active ? '#FFFFFF' : colors.textSecondary,
                            fontWeight: active ? '700' : '600',
                          },
                        ]}
                      >
                        {seg.label}
                      </Text>
                      {seg.count > 0 && (
                        <Text
                          style={[
                            styles.segmentCount,
                            {
                              color: active
                                ? 'rgba(255,255,255,0.75)'
                                : colors.textMuted,
                            },
                          ]}
                        >
                          {seg.count}
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>

              {/* Active Filter Chips / Section Header */}
              <View style={styles.sectionHeaderRow}>
                <View style={styles.activeChipsWrap}>
                  {selectedDateISO ? (
                    <Pressable
                      onPress={() => setSelectedDateISO(null)}
                      style={[
                        styles.activeFilterChip,
                        {
                          backgroundColor: colors.primarySoft,
                          borderColor: colors.accent,
                        },
                      ]}
                    >
                      <Ionicons
                        name="calendar"
                        size={12}
                        color={colors.accent}
                      />
                      <Text
                        style={[
                          styles.activeFilterChipText,
                          { color: colors.accent },
                        ]}
                      >
                        {formatShortDate(selectedDateISO)}
                      </Text>
                      <Ionicons name="close" size={13} color={colors.accent} />
                    </Pressable>
                  ) : (
                    <Text
                      style={[
                        styles.listSectionTitle,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {smartFilter === 'completed'
                        ? 'Finished Tasks'
                        : smartFilter === 'pinned'
                        ? 'Starred Priority'
                        : smartFilter === 'today'
                        ? "Today's Schedule"
                        : 'Task Queue'}
                    </Text>
                  )}

                  {selectedCategory !== 'all' && (
                    <Pressable
                      onPress={() => setSelectedCategory('all')}
                      style={[
                        styles.activeFilterChip,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.catDot,
                          {
                            backgroundColor:
                              CATEGORY_CONFIG[selectedCategory].color,
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.activeFilterChipText,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {CATEGORY_CONFIG[selectedCategory].label}
                      </Text>
                      <Ionicons
                        name="close"
                        size={13}
                        color={colors.textMuted}
                      />
                    </Pressable>
                  )}
                </View>

                {stats.completed > 0 && smartFilter === 'completed' ? (
                  <Pressable
                    onPress={() => {
                      LayoutAnimation.configureNext(
                        LayoutAnimation.Presets.easeInEaseOut
                      );
                      clearCompleted();
                      showToast('Cleared completed tasks');
                    }}
                  >
                    <Text
                      style={[styles.clearDoneText, { color: colors.danger }]}
                    >
                      Clear all
                    </Text>
                  </Pressable>
                ) : (
                  <Pressable onPress={() => setIsFilterSheetOpen(true)}>
                    <Text
                      style={[
                        styles.sortIndicatorText,
                        { color: colors.textMuted },
                      ]}
                    >
                      {SORT_OPTIONS.find((s) => s.key === sortBy)?.label} ↓
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
          }
          renderItem={renderTodoItem}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View
                style={[
                  styles.emptyOrb,
                  { backgroundColor: colors.primarySoft },
                ]}
              >
                <Ionicons
                  name="sparkles-outline"
                  size={28}
                  color={colors.accent}
                />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                Nothing scheduled here
              </Text>
              <Text
                style={[styles.emptySubtitle, { color: colors.textSecondary }]}
              >
                {searchQuery ||
                smartFilter !== 'all' ||
                selectedCategory !== 'all' ||
                selectedDateISO
                  ? 'Tap a different day or reset your active filter.'
                  : 'Tap "+ New Task" below to plan your next milestone.'}
              </Text>
            </View>
          }
        />

        {/* Animated Feedback Toast */}
        {toastText && (
          <Animated.View
            style={[
              styles.toastPill,
              {
                backgroundColor: colors.textPrimary,
                opacity: toastAnim,
                transform: [
                  {
                    translateY: toastAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={colors.accent}
            />
            <Text style={[styles.toastText, { color: colors.background }]}>
              {toastText}
            </Text>
          </Animated.View>
        )}

        {/* Designer Pill Floating Action Button */}
        <Animated.View
          style={[
            styles.fabWrapper,
            {
              transform: [{ scale: fabScale }],
            },
          ]}
        >
          <Pressable
            style={[
              styles.fabPill,
              {
                backgroundColor: colors.accent,
              },
            ]}
            onPressIn={() => {
              Animated.spring(fabScale, {
                toValue: 0.92,
                useNativeDriver: true,
                speed: 45,
              }).start();
            }}
            onPressOut={() => {
              Animated.spring(fabScale, {
                toValue: 1,
                useNativeDriver: true,
                speed: 35,
                bounciness: 8,
              }).start();
            }}
            onPress={() => setIsAddModalVisible(true)}
            accessibilityLabel="Add new task"
          >
            <Ionicons name="add" size={22} color="#FFFFFF" />
            <Text style={styles.fabPillText}>New Task</Text>
          </Pressable>
        </Animated.View>

        {/* Add Task Modal */}
        <AddTodoModal
          visible={isAddModalVisible}
          onClose={() => setIsAddModalVisible(false)}
          onAdd={(input) => {
            LayoutAnimation.configureNext(
              LayoutAnimation.Presets.easeInEaseOut
            );
            addTodo(input);
            showToast('Task created');
          }}
        />

        {/* Filter & Sort Bottom Sheet Modal */}
        <Modal
          visible={isFilterSheetOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setIsFilterSheetOpen(false)}
        >
          <View style={styles.sheetOverlay}>
            <Pressable
              style={styles.sheetBackdrop}
              onPress={() => setIsFilterSheetOpen(false)}
            />
            <View
              style={[
                styles.filterSheet,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.sheetHandle,
                  { backgroundColor: colors.border },
                ]}
              />
              <View style={styles.sheetHeader}>
                <Text
                  style={[styles.sheetTitle, { color: colors.textPrimary }]}
                >
                  Filter & Sort
                </Text>
                <Pressable
                  onPress={() => {
                    setSelectedCategory('all');
                    setSortBy('smart');
                    setSmartFilter('all');
                    setSelectedDateISO(null);
                    setIsFilterSheetOpen(false);
                  }}
                >
                  <Text style={[styles.resetText, { color: colors.accent }]}>
                    Reset all
                  </Text>
                </Pressable>
              </View>

              <Text
                style={[
                  styles.sheetSectionLabel,
                  { color: colors.textSecondary },
                ]}
              >
                Filter by List
              </Text>
              <View style={styles.sheetGrid}>
                <Pressable
                  onPress={() => setSelectedCategory('all')}
                  style={[
                    styles.sheetChip,
                    {
                      backgroundColor:
                        selectedCategory === 'all'
                          ? colors.primary
                          : colors.surfaceMuted,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.sheetChipText,
                      {
                        color:
                          selectedCategory === 'all'
                            ? '#FFFFFF'
                            : colors.textPrimary,
                      },
                    ]}
                  >
                    All Lists
                  </Text>
                </Pressable>

                {CATEGORIES.map((cat) => {
                  const info = CATEGORY_CONFIG[cat];
                  const active = selectedCategory === cat;
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setSelectedCategory(cat)}
                      style={[
                        styles.sheetChip,
                        {
                          backgroundColor: active
                            ? colors.primary
                            : colors.surfaceMuted,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.catDot,
                          { backgroundColor: info.color },
                        ]}
                      />
                      <Text
                        style={[
                          styles.sheetChipText,
                          {
                            color: active ? '#FFFFFF' : colors.textPrimary,
                          },
                        ]}
                      >
                        {info.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text
                style={[
                  styles.sheetSectionLabel,
                  { color: colors.textSecondary },
                ]}
              >
                Sort Tasks By
              </Text>
              <View style={styles.sortList}>
                {SORT_OPTIONS.map((opt) => {
                  const active = sortBy === opt.key;
                  return (
                    <Pressable
                      key={opt.key}
                      onPress={() => setSortBy(opt.key)}
                      style={[
                        styles.sortOptionRow,
                        {
                          backgroundColor: active
                            ? colors.primarySoft
                            : 'transparent',
                        },
                      ]}
                    >
                      <View style={styles.sortOptionLeft}>
                        <Ionicons
                          name={opt.icon as keyof typeof Ionicons.glyphMap}
                          size={17}
                          color={
                            active ? colors.accent : colors.textSecondary
                          }
                        />
                        <Text
                          style={[
                            styles.sortOptionLabel,
                            {
                              color: active
                                ? colors.textPrimary
                                : colors.textSecondary,
                              fontWeight: active ? '700' : '500',
                            },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </View>
                      {active && (
                        <Ionicons
                          name="checkmark"
                          size={18}
                          color={colors.accent}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                onPress={() => setIsFilterSheetOpen(false)}
                style={[styles.applyBtn, { backgroundColor: colors.accent }]}
              >
                <Text style={styles.applyBtnText}>Apply</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  screenWrapper: {
    flex: 1,
    minHeight: 0,
  },
  flatList: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 105,
  },
  headerContainer: {
    paddingTop: 10,
    marginBottom: 6,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  userProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  avatarSquircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  onlineDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
  },
  greetingLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeFilterDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 42,
    borderWidth: 1,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  weekStripContainer: {
    marginBottom: 14,
  },
  weekStripScroll: {
    gap: 8,
  },
  dayCapsule: {
    width: 50,
    paddingVertical: 9,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dayNameText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dayNumberText: {
    fontSize: 15,
    fontWeight: '800',
  },
  dayTaskDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 2,
  },
  bentoSection: {
    gap: 10,
    marginBottom: 14,
  },
  heroBentoCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 5,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heroLeftCol: {
    flex: 1,
    paddingRight: 12,
  },
  heroTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: 'rgba(45, 212, 191, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
    marginBottom: 8,
  },
  heroTagText: {
    color: '#2DD4BF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  heroHeadline: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroSubtext: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 3,
  },
  progressOrb: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 3,
    borderColor: '#14B8A6',
    backgroundColor: 'rgba(20, 184, 166, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressOrbInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressOrbValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  progressOrbLabel: {
    color: '#2DD4BF',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  heroProgressTrack: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 14,
  },
  heroProgressFill: {
    height: '100%',
    backgroundColor: '#14B8A6',
    borderRadius: 3,
  },
  heroFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroFocusStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  heroFocusStatText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  heroFocusLaunchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#2DD4BF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  heroFocusLaunchText: {
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '800',
  },
  miniBentoRow: {
    flexDirection: 'row',
    gap: 8,
  },
  miniBentoTile: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: 11,
    alignItems: 'flex-start',
  },
  miniIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  miniBentoCount: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  miniBentoLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  segmentedTrack: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    marginBottom: 12,
  },
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 10,
  },
  segmentLabel: {
    fontSize: 13,
  },
  segmentCount: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  listSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  sortIndicatorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  activeChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  activeFilterChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  catDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  clearDoneText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 44,
    paddingHorizontal: 24,
    gap: 6,
  },
  emptyOrb: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  toastPill: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '600',
  },
  fabWrapper: {
    position: 'absolute',
    bottom: 18,
    right: 16,
  },
  fabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    height: 50,
    borderRadius: 25,
    shadowColor: '#0D9488',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  fabPillText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheetBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(9, 9, 11, 0.5)',
  },
  filterSheet: {
    width: '100%',
    maxWidth: 440,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 28,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  resetText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sheetSectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 8,
  },
  sheetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 8,
  },
  sheetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  sheetChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sortList: {
    gap: 4,
    marginBottom: 16,
  },
  sortOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  sortOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sortOptionLabel: {
    fontSize: 14,
  },
  applyBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
