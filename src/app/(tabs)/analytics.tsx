import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTodos } from '../../context/TodoContext';
import {
  CATEGORY_CONFIG,
  Category,
  PRIORITY_CONFIG,
  Priority,
} from '../../types/todo';

const CATEGORIES: Category[] = [
  'personal',
  'work',
  'shopping',
  'health',
  'finance',
  'study',
];
const PRIORITIES: Priority[] = ['high', 'medium', 'low'];

export default function AnalyticsScreen() {
  const { todos, preferences, colors, stats } = useTodos();

  const categoryBreakdown = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = todos.filter((t) => t.category === cat);
      const completed = items.filter((t) => t.completed).length;
      const total = items.length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        category: cat,
        info: CATEGORY_CONFIG[cat],
        total,
        completed,
        percent,
      };
    });
  }, [todos]);

  const priorityBreakdown = useMemo(() => {
    return PRIORITIES.map((prio) => {
      const items = todos.filter((t) => t.priority === prio);
      const completed = items.filter((t) => t.completed).length;
      const total = items.length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        priority: prio,
        info: PRIORITY_CONFIG[prio],
        total,
        completed,
        percent,
      };
    });
  }, [todos]);

  const subtaskStats = useMemo(() => {
    let total = 0;
    let completed = 0;
    for (const todo of todos) {
      for (const sub of todo.subtasks ?? []) {
        total += 1;
        if (sub.completed) completed += 1;
      }
    }
    return { total, completed };
  }, [todos]);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Clean Native Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Activity
          </Text>
        </View>

        {/* 2x2 Summary Metrics */}
        <View style={styles.kpiGrid}>
          <View
            style={[
              styles.kpiCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
              Completion
            </Text>
            <Text style={[styles.kpiValue, { color: colors.textPrimary }]}>
              {stats.progressPercent}%
            </Text>
            <Text style={[styles.kpiSub, { color: colors.textMuted }]}>
              {stats.completed} of {stats.total} tasks
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
              Daily Goal
            </Text>
            <Text style={[styles.kpiValue, { color: colors.textPrimary }]}>
              {stats.completedToday}/{preferences.dailyGoal}
            </Text>
            <Text style={[styles.kpiSub, { color: colors.textMuted }]}>
              {stats.dailyGoalPercent}% of target
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
              Focus Time
            </Text>
            <Text style={[styles.kpiValue, { color: colors.textPrimary }]}>
              {preferences.totalFocusMinutes}m
            </Text>
            <Text style={[styles.kpiSub, { color: colors.textMuted }]}>
              {preferences.completedFocusSessions} sessions
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
              Subtasks
            </Text>
            <Text style={[styles.kpiValue, { color: colors.textPrimary }]}>
              {subtaskStats.completed}/{subtaskStats.total}
            </Text>
            <Text style={[styles.kpiSub, { color: colors.textMuted }]}>
              steps checked
            </Text>
          </View>
        </View>

        {/* Category Breakdown */}
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.textPrimary, marginBottom: 14 },
            ]}
          >
            By List
          </Text>

          {categoryBreakdown.map((item) => (
            <View key={item.category} style={styles.rowItem}>
              <View style={styles.rowTop}>
                <View style={styles.rowLabelGroup}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: item.info.color },
                    ]}
                  />
                  <Text
                    style={[styles.rowTitle, { color: colors.textPrimary }]}
                  >
                    {item.info.label}
                  </Text>
                </View>
                <Text
                  style={[styles.rowCount, { color: colors.textSecondary }]}
                >
                  {item.completed}/{item.total}
                </Text>
              </View>

              <View
                style={[
                  styles.barTrackSmall,
                  { backgroundColor: colors.surfaceMuted },
                ]}
              >
                <View
                  style={[
                    styles.barFillSmall,
                    {
                      backgroundColor: item.info.color,
                      width: `${item.percent}%`,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        {/* Priority Breakdown */}
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.textPrimary, marginBottom: 14 },
            ]}
          >
            By Priority
          </Text>

          {priorityBreakdown.map((item) => (
            <View key={item.priority} style={styles.rowItem}>
              <View style={styles.rowTop}>
                <View style={styles.rowLabelGroup}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: item.info.color },
                    ]}
                  />
                  <Text
                    style={[styles.rowTitle, { color: colors.textPrimary }]}
                  >
                    {item.info.label}
                  </Text>
                </View>
                <Text
                  style={[styles.rowCount, { color: colors.textSecondary }]}
                >
                  {item.completed}/{item.total}
                </Text>
              </View>

              <View
                style={[
                  styles.barTrackSmall,
                  { backgroundColor: colors.surfaceMuted },
                ]}
              >
                <View
                  style={[
                    styles.barFillSmall,
                    {
                      backgroundColor: item.info.color,
                      width: `${item.percent}%`,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  header: {
    paddingTop: 10,
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  kpiCard: {
    flex: 1,
    minWidth: '46%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  kpiValue: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 4,
    letterSpacing: -0.5,
  },
  kpiSub: {
    fontSize: 12,
    marginTop: 2,
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  rowItem: {
    marginBottom: 13,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  rowLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  rowCount: {
    fontSize: 12,
    fontWeight: '600',
  },
  barTrackSmall: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFillSmall: {
    height: '100%',
    borderRadius: 3,
  },
});
