import React, { useEffect } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  useAnimatedValue,
  View,
} from 'react-native';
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

export const TodoCard = React.memo(function TodoCard({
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
  const subtaskPercent =
    subtasks.length > 0
      ? Math.round((completedSubtasks / subtasks.length) * 100)
      : 0;

  // Smooth tactile animations
  const cardScale = useAnimatedValue(1);
  const checkScale = useAnimatedValue(1);
  const cardOpacity = useAnimatedValue(todo.completed ? 0.62 : 1);

  useEffect(() => {
    Animated.timing(cardOpacity, {
      toValue: todo.completed ? 0.62 : 1,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [todo.completed, cardOpacity]);

  const handlePressIn = () => {
    Animated.spring(cardScale, {
      toValue: 0.982,
      useNativeDriver: true,
      speed: 60,
      bounciness: 2,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(cardScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handleCheckboxPress = () => {
    Animated.sequence([
      Animated.timing(checkScale, {
        toValue: 1.26,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(checkScale, {
        toValue: 1,
        friction: 5,
        tension: 160,
        useNativeDriver: true,
      }),
    ]).start();

    onToggle(todo.id);
  };

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: todo.isPinned
            ? colors.primaryBorder
            : colors.borderSubtle,
          opacity: cardOpacity,
          transform: [{ scale: cardScale }],
        },
      ]}
    >
      {/* Left Accent Glow Bar for Pinned or High Priority */}
      <View
        style={[
          styles.leftAccentBar,
          {
            backgroundColor: todo.completed
              ? colors.border
              : priorityInfo.color,
          },
        ]}
      />

      {/* Animated Checkbox */}
      <Pressable
        onPress={handleCheckboxPress}
        style={styles.checkboxHitbox}
        hitSlop={10}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: todo.completed }}
      >
        <Animated.View
          style={[
            styles.checkbox,
            {
              transform: [{ scale: checkScale }],
              borderColor: todo.completed
                ? colors.accent
                : priorityInfo.color,
              backgroundColor: todo.completed
                ? colors.accent
                : colors.isDark
                ? 'rgba(255,255,255,0.03)'
                : '#FAFAFC',
            },
          ]}
        >
          {todo.completed && (
            <Ionicons name="checkmark-sharp" size={14} color="#FFFFFF" />
          )}
        </Animated.View>
      </Pressable>

      {/* Main Content */}
      <Pressable
        style={styles.contentArea}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => router.push(`/task/${todo.id}`)}
      >
        <View style={styles.titleRow}>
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
        </View>

        {todo.notes ? (
          <Text
            style={[styles.notes, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {todo.notes}
          </Text>
        ) : null}

        {/* Subtask Progress Mini Bar */}
        {subtasks.length > 0 && (
          <View style={styles.subtaskProgressRow}>
            <View
              style={[
                styles.subtaskBarTrack,
                { backgroundColor: colors.surfaceMuted },
              ]}
            >
              <View
                style={[
                  styles.subtaskBarFill,
                  {
                    backgroundColor: colors.accent,
                    width: `${subtaskPercent}%`,
                  },
                ]}
              />
            </View>
            <Text
              style={[styles.subtaskCountText, { color: colors.textSecondary }]}
            >
              {completedSubtasks}/{subtasks.length}
            </Text>
          </View>
        )}

        {/* Designer Tag Row */}
        <View style={styles.metaRow}>
          {/* Soft Category Chip */}
          <View
            style={[
              styles.softBadge,
              {
                backgroundColor: colors.isDark
                  ? categoryInfo.darkBg
                  : categoryInfo.bg,
              },
            ]}
          >
            <Ionicons
              name={categoryInfo.icon as keyof typeof Ionicons.glyphMap}
              size={11}
              color={categoryInfo.color}
            />
            <Text
              style={[styles.softBadgeText, { color: categoryInfo.color }]}
            >
              {categoryInfo.label}
            </Text>
          </View>

          {/* Due Date Pill */}
          {dueStatus && (
            <View
              style={[
                styles.softBadge,
                {
                  backgroundColor: dueStatus.isOverdue
                    ? colors.dangerSoft
                    : dueStatus.isToday
                    ? colors.primarySoft
                    : colors.surfaceMuted,
                },
              ]}
            >
              <Ionicons
                name={
                  dueStatus.isOverdue
                    ? 'alert-circle'
                    : 'calendar-clear-outline'
                }
                size={11}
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
                  styles.softBadgeText,
                  {
                    color: dueStatus.isOverdue
                      ? colors.danger
                      : dueStatus.isToday
                      ? colors.accent
                      : colors.textSecondary,
                  },
                ]}
              >
                {dueStatus.label}
              </Text>
            </View>
          )}

          {/* Focus Time Logged */}
          {(todo.focusMinutes ?? 0) > 0 && (
            <View
              style={[
                styles.softBadge,
                { backgroundColor: colors.warningSoft },
              ]}
            >
              <Ionicons name="flame" size={11} color={colors.warning} />
              <Text style={[styles.softBadgeText, { color: colors.warning }]}>
                {todo.focusMinutes}m
              </Text>
            </View>
          )}
        </View>
      </Pressable>

      {/* Right Actions */}
      <View style={styles.rightActions}>
        <Pressable
          onPress={() => onTogglePin(todo.id)}
          style={[
            styles.pinBtn,
            todo.isPinned && { backgroundColor: colors.warningSoft },
          ]}
          hitSlop={8}
        >
          <Ionicons
            name={todo.isPinned ? 'star' : 'star-outline'}
            size={15}
            color={todo.isPinned ? '#F59E0B' : colors.textMuted}
          />
        </Pressable>
        <Pressable
          onPress={() => onDelete(todo.id)}
          style={styles.deleteBtn}
          hitSlop={8}
        >
          <Ionicons
            name="trash-outline"
            size={15}
            color={colors.textMuted}
          />
        </Pressable>
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 12,
    marginBottom: 10,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  leftAccentBar: {
    position: 'absolute',
    left: 0,
    top: 12,
    bottom: 12,
    width: 3.5,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  checkboxHitbox: {
    paddingRight: 12,
    paddingVertical: 4,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentArea: {
    flex: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
    letterSpacing: -0.2,
    flex: 1,
  },
  notes: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  subtaskProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 7,
  },
  subtaskBarTrack: {
    flex: 1,
    maxWidth: 110,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  subtaskBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  subtaskCountText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 6,
  },
  softBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 8,
  },
  softBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  rightActions: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingLeft: 8,
  },
  pinBtn: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
