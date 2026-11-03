import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTodos } from '../../context/TodoContext';
import {
  CATEGORY_CONFIG,
  Category,
  PRIORITY_CONFIG,
  Priority,
} from '../../types/todo';
import { ResponsiveContainer } from '../../components/ResponsiveContainer';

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
      <ResponsiveContainer>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              PERFORMANCE & HABITS
            </Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Productivity Insights
            </Text>
          </View>

          {/* 4-Card KPI Grid */}
          <View style={styles.kpiGrid}>
            <View
              style={[
                styles.kpiCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.kpiIconBox,
                  { backgroundColor: colors.primarySoft },
                ]}
              >
                <Ionicons
                  name="checkmark-done"
                  size={20}
                  color={colors.primary}
                />
              </View>
              <Text style={[styles.kpiValue, { color: colors.textPrimary }]}>
                {stats.progressPercent}%
              </Text>
              <Text
                style={[styles.kpiLabel, { color: colors.textSecondary }]}
              >
                Completion Rate
              </Text>
            </View>

            <View
              style={[
                styles.kpiCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.kpiIconBox,
                  { backgroundColor: colors.successSoft },
                ]}
              >
                <Ionicons name="ribbon" size={20} color={colors.success} />
              </View>
              <Text style={[styles.kpiValue, { color: colors.textPrimary }]}>
                {stats.completedToday}/{preferences.dailyGoal}
              </Text>
              <Text
                style={[styles.kpiLabel, { color: colors.textSecondary }]}
              >
                Daily Goal Today
              </Text>
            </View>

            <View
              style={[
                styles.kpiCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.kpiIconBox,
                  { backgroundColor: colors.warningSoft },
                ]}
              >
                <Ionicons name="flame" size={20} color={colors.warning} />
              </View>
              <Text style={[styles.kpiValue, { color: colors.textPrimary }]}>
                {preferences.totalFocusMinutes}m
              </Text>
              <Text
                style={[styles.kpiLabel, { color: colors.textSecondary }]}
              >
                Focused Time
              </Text>
            </View>

            <View
              style={[
                styles.kpiCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.kpiIconBox,
                  { backgroundColor: colors.dangerSoft },
                ]}
              >
                <Ionicons
                  name="git-branch-outline"
                  size={20}
                  color={colors.danger}
                />
              </View>
              <Text style={[styles.kpiValue, { color: colors.textPrimary }]}>
                {subtaskStats.completed}/{subtaskStats.total}
              </Text>
              <Text
                style={[styles.kpiLabel, { color: colors.textSecondary }]}
              >
                Subtasks Done
              </Text>
            </View>
          </View>

          {/* Daily Goal Banner */}
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.sectionTitleRow}>
              <View>
                <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  Today&apos;s Goal Momentum
                </Text>
                <Text
                  style={[
                    styles.sectionCaption,
                    { color: colors.textSecondary },
                  ]}
                >
                  {stats.dailyGoalPercent >= 100
                    ? 'You crushed your daily goal today!'
                    : `Complete ${Math.max(
                        0,
                        preferences.dailyGoal - stats.completedToday
                      )} more task(s) to hit your daily target.`}
                </Text>
              </View>
              <Text
                style={[styles.goalPercentBig, { color: colors.primary }]}
              >
                {stats.dailyGoalPercent}%
              </Text>
            </View>

            <View
              style={[
                styles.barTrack,
                { backgroundColor: colors.surfaceMuted },
              ]}
            >
              <View
                style={[
                  styles.barFill,
                  {
                    backgroundColor: colors.primary,
                    width: `${stats.dailyGoalPercent}%`,
                  },
                ]}
              />
            </View>
          </View>

          {/* Category Breakdown */}
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.textPrimary, marginBottom: 14 },
              ]}
            >
              Progress by Category
            </Text>

            {categoryBreakdown.map((item) => (
              <View key={item.category} style={styles.rowItem}>
                <View style={styles.rowTop}>
                  <View style={styles.rowLabelGroup}>
                    <View
                      style={[
                        styles.smallBadgeIcon,
                        {
                          backgroundColor: colors.isDark
                            ? item.info.darkBg
                            : item.info.bg,
                        },
                      ]}
                    >
                      <Ionicons
                        name={
                          item.info.icon as keyof typeof Ionicons.glyphMap
                        }
                        size={14}
                        color={item.info.color}
                      />
                    </View>
                    <Text
                      style={[styles.rowTitle, { color: colors.textPrimary }]}
                    >
                      {item.info.label}
                    </Text>
                  </View>
                  <Text
                    style={[styles.rowCount, { color: colors.textSecondary }]}
                  >
                    {item.completed}/{item.total} ({item.percent}%)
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
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.textPrimary, marginBottom: 14 },
              ]}
            >
              Completion by Priority
            </Text>

            {priorityBreakdown.map((item) => (
              <View key={item.priority} style={styles.rowItem}>
                <View style={styles.rowTop}>
                  <View style={styles.rowLabelGroup}>
                    <View
                      style={[
                        styles.priorityDot,
                        { backgroundColor: item.info.color },
                      ]}
                    />
                    <Text
                      style={[styles.rowTitle, { color: colors.textPrimary }]}
                    >
                      {item.info.label} Priority
                    </Text>
                  </View>
                  <Text
                    style={[styles.rowCount, { color: colors.textSecondary }]}
                  >
                    {item.completed}/{item.total} ({item.percent}%)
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
      </ResponsiveContainer>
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
    marginTop: 8,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginTop: 2,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  kpiCard: {
    flex: 1,
    minWidth: '46%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
  },
  kpiIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  sectionCaption: {
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  goalPercentBig: {
    fontSize: 24,
    fontWeight: '800',
  },
  barTrack: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 5,
  },
  rowItem: {
    marginBottom: 14,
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
  smallBadgeIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowCount: {
    fontSize: 12,
    fontWeight: '600',
  },
  barTrackSmall: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFillSmall: {
    height: '100%',
    borderRadius: 4,
  },
  priorityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});

