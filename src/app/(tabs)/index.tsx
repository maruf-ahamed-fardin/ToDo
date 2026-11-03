import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTodos } from '../../context/TodoContext';
import {
  CATEGORY_CONFIG,
  Category,
  PRIORITY_CONFIG,
  SmartFilter,
  SortOption,
} from '../../types/todo';
import { TodoCard } from '../../components/TodoCard';
import { AddTodoModal } from '../../components/AddTodoModal';
import { ResponsiveContainer } from '../../components/ResponsiveContainer';
import { getTodayISO } from '../../utils/dateUtils';

const CATEGORIES: Category[] = [
  'personal',
  'work',
  'shopping',
  'health',
  'finance',
  'study',
];

const SORT_OPTIONS: { key: SortOption; label: string; icon: string }[] = [
  { key: 'smart', label: 'Smart (Recommended)', icon: 'sparkles-outline' },
  { key: 'priority', label: 'Highest Priority', icon: 'flag-outline' },
  { key: 'dueDate', label: 'Due Date', icon: 'calendar-outline' },
  { key: 'newest', label: 'Newest First', icon: 'time-outline' },
  { key: 'alphabetical', label: 'Alphabetical (A–Z)', icon: 'text-outline' },
];

export default function HomeScreen() {
  const {
    todos,
    preferences,
    colors,
    isLoading,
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
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>(
    'all'
  );
  const [sortBy, setSortBy] = useState<SortOption>('smart');
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);

  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  }, []);

  // Clean 4-item segmented control (no horizontal overflow or cut-off pills)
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
      if (smartFilter === 'today') {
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
  }, [todos, smartFilter, selectedCategory, searchQuery, sortBy]);

  const hasActiveFilterOrSort =
    selectedCategory !== 'all' ||
    sortBy !== 'smart' ||
    smartFilter === 'overdue' ||
    smartFilter === 'upcoming';

  const toggleQuickTheme = () => {
    updatePreferences({
      themeMode: colors.isDark ? 'light' : 'dark',
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView
        style={[
          styles.loadingContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <ResponsiveContainer>
        <View style={styles.screenWrapper}>
          <FlatList
            style={styles.flatList}
            data={filteredAndSortedTodos}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <View style={styles.headerContainer}>
                {/* 1. Clean Top Bar with Search, Filter/Sort, and Theme Icons */}
                <View style={styles.topBar}>
                  <View>
                    <Text
                      style={[
                        styles.dateLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {formattedDate}
                    </Text>
                    <Text
                      style={[
                        styles.screenTitle,
                        { color: colors.textPrimary },
                      ]}
                    >
                      Tasks
                    </Text>
                  </View>

                  <View style={styles.topBarActions}>
                    {/* Search Toggle Button */}
                    <Pressable
                      onPress={() => {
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
                        color={
                          isSearchOpen ? colors.accent : colors.textPrimary
                        }
                      />
                    </Pressable>

                    {/* Filter & Sort Sheet Button */}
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
                        name="options-outline"
                        size={18}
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

                    {/* Theme Toggle Button */}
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

                {/* Collapsible Search Bar (Only visible when user taps Search icon) */}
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
                      style={[
                        styles.searchInput,
                        { color: colors.textPrimary },
                      ]}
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

                {/* 2. Compact Daily Progress Card */}
                <View
                  style={[
                    styles.overviewCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <View style={styles.overviewRow}>
                    <View style={styles.overviewTextCol}>
                      <Text
                        style={[
                          styles.overviewTitle,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {stats.active === 0
                          ? 'All caught up'
                          : `${stats.active} ${
                              stats.active === 1 ? 'task' : 'tasks'
                            } remaining`}
                      </Text>
                      <Text
                        style={[
                          styles.overviewSub,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {stats.completedToday} of {preferences.dailyGoal} daily
                        goal · {stats.completed}/{stats.total} completed
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.progressBadge,
                        { backgroundColor: colors.surfaceMuted },
                      ]}
                    >
                      <Text
                        style={[
                          styles.progressBadgeText,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {stats.progressPercent}%
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.progressTrack,
                      { backgroundColor: colors.surfaceMuted },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        {
                          backgroundColor: colors.accent,
                          width: `${stats.progressPercent}%`,
                        },
                      ]}
                    />
                  </View>
                </View>

                {/* 3. Single Unified 4-Segment Control (No Cluttered Multi-Row Scrolling!) */}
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
                    const active = smartFilter === seg.key;
                    return (
                      <Pressable
                        key={seg.key}
                        onPress={() => setSmartFilter(seg.key)}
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

                {/* Active Filter / Sort Summary Pill Row (Only appears when filtered!) */}
                {(hasActiveFilterOrSort ||
                  (stats.completed > 0 && smartFilter === 'completed')) && (
                  <View style={styles.activeFiltersRow}>
                    <View style={styles.activeChipsWrap}>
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

                      {(smartFilter === 'overdue' ||
                        smartFilter === 'upcoming') && (
                        <Pressable
                          onPress={() => setSmartFilter('all')}
                          style={[
                            styles.activeFilterChip,
                            {
                              backgroundColor: colors.surface,
                              borderColor: colors.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.activeFilterChipText,
                              { color: colors.textPrimary },
                            ]}
                          >
                            {smartFilter === 'overdue'
                              ? 'Overdue only'
                              : 'Upcoming only'}
                          </Text>
                          <Ionicons
                            name="close"
                            size={13}
                            color={colors.textMuted}
                          />
                        </Pressable>
                      )}

                      {sortBy !== 'smart' && (
                        <Pressable
                          onPress={() => setSortBy('smart')}
                          style={[
                            styles.activeFilterChip,
                            {
                              backgroundColor: colors.surface,
                              borderColor: colors.border,
                            },
                          ]}
                        >
                          <Ionicons
                            name="swap-vertical-outline"
                            size={12}
                            color={colors.accent}
                          />
                          <Text
                            style={[
                              styles.activeFilterChipText,
                              { color: colors.textPrimary },
                            ]}
                          >
                            {
                              SORT_OPTIONS.find((s) => s.key === sortBy)
                                ?.label
                            }
                          </Text>
                          <Ionicons
                            name="close"
                            size={13}
                            color={colors.textMuted}
                          />
                        </Pressable>
                      )}
                    </View>

                    {stats.completed > 0 && smartFilter === 'completed' && (
                      <Pressable
                        onPress={clearCompleted}
                        style={styles.clearDoneBtn}
                      >
                        <Text
                          style={[
                            styles.clearDoneText,
                            { color: colors.danger },
                          ]}
                        >
                          Clear done
                        </Text>
                      </Pressable>
                    )}
                  </View>
                )}
              </View>
            }
            renderItem={({ item }) => (
              <TodoCard
                todo={item}
                onToggle={toggleTodo}
                onTogglePin={togglePinTodo}
                onDelete={deleteTodo}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={40}
                  color={colors.textMuted}
                />
                <Text
                  style={[styles.emptyTitle, { color: colors.textPrimary }]}
                >
                  No tasks here
                </Text>
                <Text
                  style={[
                    styles.emptySubtitle,
                    { color: colors.textSecondary },
                  ]}
                >
                  {searchQuery ||
                  smartFilter !== 'all' ||
                  selectedCategory !== 'all'
                    ? 'Try switching tabs or resetting your filter.'
                    : 'Tap the + button below to add a new task.'}
                </Text>
              </View>
            }
          />

          {/* Floating Action Button */}
          <Pressable
            style={[
              styles.fab,
              {
                backgroundColor: colors.primary,
              },
            ]}
            onPress={() => setIsAddModalVisible(true)}
            accessibilityLabel="Add new task"
          >
            <Ionicons name="add" size={26} color="#FFFFFF" />
          </Pressable>

          {/* Add Task Modal */}
          <AddTodoModal
            visible={isAddModalVisible}
            onClose={() => setIsAddModalVisible(false)}
            onAdd={addTodo}
          />

          {/* Clean Filter & Sort Bottom Sheet Modal */}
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
                      setIsFilterSheetOpen(false);
                    }}
                  >
                    <Text
                      style={[styles.resetText, { color: colors.accent }]}
                    >
                      Reset all
                    </Text>
                  </Pressable>
                </View>

                {/* Category Section */}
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

                {/* Due Status Quick Filters */}
                <Text
                  style={[
                    styles.sheetSectionLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  Schedule View
                </Text>
                <View style={styles.sheetGrid}>
                  {(
                    [
                      { key: 'all', label: 'All Active' },
                      { key: 'today', label: `Due Today (${stats.dueToday})` },
                      { key: 'upcoming', label: 'Upcoming' },
                      { key: 'overdue', label: `Overdue (${stats.overdue})` },
                    ] as { key: SmartFilter; label: string }[]
                  ).map((item) => {
                    const active = smartFilter === item.key;
                    return (
                      <Pressable
                        key={item.key}
                        onPress={() => setSmartFilter(item.key)}
                        style={[
                          styles.sheetChip,
                          {
                            backgroundColor: active
                              ? colors.primary
                              : colors.surfaceMuted,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.sheetChipText,
                            {
                              color: active ? '#FFFFFF' : colors.textPrimary,
                            },
                          ]}
                        >
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Sort Section */}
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
                  style={[
                    styles.applyBtn,
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <Text style={styles.applyBtnText}>Done</Text>
                </Pressable>
              </View>
            </View>
          </Modal>
        </View>
      </ResponsiveContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingBottom: 100,
  },
  headerContainer: {
    paddingTop: 10,
    marginBottom: 10,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: 1,
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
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
    borderRadius: 12,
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
  overviewCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    marginBottom: 12,
  },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  overviewTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  overviewTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  overviewSub: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  progressBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  progressBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  segmentedTrack: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
  },
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 9,
  },
  segmentLabel: {
    fontSize: 13,
  },
  segmentCount: {
    fontSize: 11,
    fontWeight: '700',
  },
  activeFiltersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  activeChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  activeFilterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  catDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  clearDoneBtn: {
    paddingLeft: 10,
    paddingVertical: 4,
  },
  clearDoneText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 56,
    paddingHorizontal: 24,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 18,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 6,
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
