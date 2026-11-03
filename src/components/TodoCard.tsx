import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  CATEGORY_CONFIG,
  PRIORITY_CONFIG,
  TodoItem,
} from '../types/todo';
import { useTodos } from '../context/TodoContext';
import { getDueStatus } from '../utils/dateUtils';

interface TodoCardProps {
  todo: TodoItem;
  onToggle: (id: string) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TodoCard({
  todo,
  onToggle,
  onTogglePin,
  onDelete,
}: TodoCardProps) {
  const { colors } = useTodos();
  const priorityInfo = PRIORITY_CONFIG[todo.priority];
  const categoryInfo =
    CATEGORY_CONFIG[todo.category] ?? CATEGORY_CONFIG.personal;
  const dueStatus = getDueStatus(todo.dueDate, todo.completed);

  const subtasks = todo.subtasks ?? [];
  const completedSubtasks = subtasks.filter((s) => s.completed).length;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.borderSubtle,
        },
        todo.completed && styles.cardCompleted,
      ]}
    >
      {/* Checkbox */}
      <Pressable
        onPress={() => onToggle(todo.id)}
        style={styles.checkboxHitbox}
        hitSlop={8}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: todo.completed }}
      >
        <View
          style={[
            styles.checkbox,
            {
              borderColor: todo.completed
                ? colors.accent
                : todo.priority === 'high'
                ? priorityInfo.color
                : colors.border,
              backgroundColor: todo.completed ? colors.accent : 'transparent',
            },
          ]}
        >
          {todo.completed && (
            <Ionicons name="checkmark" size={14} color="#FFFFFF" />
          )}
        </View>
      </Pressable>

      {/* Main Content */}
      <Pressable
        style={styles.contentArea}
        onPress={() => router.push(`/task/${todo.id}`)}
      >
        <Text
          style={[
            styles.title,
            { color: colors.textPrimary },
            todo.completed && {
              textDecorationLine: 'line-through',
              color: colors.textMuted,
            },
          ]}
          numberOfLines={2}
        >
          {todo.title}
        </Text>

        {todo.notes ? (
          <Text
            style={[styles.notes, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {todo.notes}
          </Text>
        ) : null}

        {/* Clean Native Inline Metadata Row */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <View
              style={[
                styles.categoryDot,
                { backgroundColor: categoryInfo.color },
              ]}
            />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {categoryInfo.label}
            </Text>
          </View>

          {dueStatus && (
            <>
              <Text style={[styles.metaSeparator, { color: colors.textMuted }]}>
                ·
              </Text>
              <View style={styles.metaItem}>
                <Ionicons
                  name={
                    dueStatus.isOverdue
                      ? 'alert-circle'
                      : 'calendar-clear-outline'
                  }
                  size={12}
                  color={
                    dueStatus.isOverdue
                      ? colors.danger
                      : dueStatus.isToday
                      ? colors.accent
                      : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.metaText,
                    {
                      color: dueStatus.isOverdue
                        ? colors.danger
                        : dueStatus.isToday
                        ? colors.accent
                        : colors.textSecondary,
                      fontWeight:
                        dueStatus.isOverdue || dueStatus.isToday
                          ? '600'
                          : '500',
                    },
                  ]}
                >
                  {dueStatus.label}
                </Text>
              </View>
            </>
          )}

          {subtasks.length > 0 && (
            <>
              <Text style={[styles.metaSeparator, { color: colors.textMuted }]}>
                ·
              </Text>
              <View style={styles.metaItem}>
                <Ionicons
                  name="checkbox-outline"
                  size={12}
                  color={colors.textSecondary}
                />
                <Text
                  style={[styles.metaText, { color: colors.textSecondary }]}
                >
                  {completedSubtasks}/{subtasks.length}
                </Text>
              </View>
            </>
          )}

          {todo.priority === 'high' && !todo.completed && (
            <>
              <Text style={[styles.metaSeparator, { color: colors.textMuted }]}>
                ·
              </Text>
              <Text
                style={[
                  styles.metaText,
                  { color: priorityInfo.color, fontWeight: '600' },
                ]}
              >
                High
              </Text>
            </>
          )}
        </View>
      </Pressable>

      {/* Right Actions */}
      <View style={styles.rightActions}>
        <Pressable
          onPress={() => onTogglePin(todo.id)}
          style={styles.iconBtn}
          hitSlop={8}
        >
          <Ionicons
            name={todo.isPinned ? 'bookmark' : 'bookmark-outline'}
            size={17}
            color={todo.isPinned ? colors.accent : colors.textMuted}
          />
        </Pressable>
        <Pressable
          onPress={() => onDelete(todo.id)}
          style={styles.iconBtn}
          hitSlop={8}
        >
          <Ionicons
            name="close-outline"
            size={19}
            color={colors.textMuted}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 14,
    marginBottom: 8,
    borderWidth: 1,
  },
  cardCompleted: {
    opacity: 0.6,
  },
  checkboxHitbox: {
    paddingRight: 12,
    paddingTop: 1,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentArea: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  notes: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 6,
    gap: 5,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
  },
  metaSeparator: {
    fontSize: 12,
    fontWeight: '700',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 6,
  },
  iconBtn: {
    padding: 4,
  },
});
