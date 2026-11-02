import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { CATEGORY_CONFIG, PRIORITY_CONFIG, TodoItem } from '../types/todo';

interface TodoCardProps {
  todo: TodoItem;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TodoCard({ todo, onToggle, onDelete }: TodoCardProps) {
  const priorityInfo = PRIORITY_CONFIG[todo.priority];
  const categoryInfo = CATEGORY_CONFIG[todo.category];

  return (
    <View style={[styles.card, todo.completed && styles.cardCompleted]}>
      <Pressable
        onPress={() => onToggle(todo.id)}
        style={styles.checkboxHitbox}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: todo.completed }}
        accessibilityLabel={`Mark ${todo.title} as ${
          todo.completed ? 'incomplete' : 'complete'
        }`}
      >
        <View
          style={[
            styles.checkbox,
            todo.completed && styles.checkboxChecked,
            !todo.completed && { borderColor: priorityInfo.color },
          ]}
        >
          {todo.completed && (
            <Ionicons name="checkmark" size={16} color="#FFFFFF" />
          )}
        </View>
      </Pressable>

      <Pressable
        style={styles.contentArea}
        onPress={() => router.push(`/task/${todo.id}`)}
      >
        <Text
          style={[styles.title, todo.completed && styles.titleCompleted]}
          numberOfLines={2}
        >
          {todo.title}
        </Text>

        {todo.notes ? (
          <Text
            style={[styles.notes, todo.completed && styles.notesCompleted]}
            numberOfLines={1}
          >
            {todo.notes}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          <View
            style={[styles.badge, { backgroundColor: categoryInfo.bg }]}
          >
            <Ionicons
              name={categoryInfo.icon as keyof typeof Ionicons.glyphMap}
              size={12}
              color={categoryInfo.color}
            />
            <Text style={[styles.badgeText, { color: categoryInfo.color }]}>
              {categoryInfo.label}
            </Text>
          </View>

          <View
            style={[styles.badge, { backgroundColor: priorityInfo.bg }]}
          >
            <View
              style={[
                styles.priorityDot,
                { backgroundColor: priorityInfo.color },
              ]}
            />
            <Text style={[styles.badgeText, { color: priorityInfo.color }]}>
              {priorityInfo.label}
            </Text>
          </View>
        </View>
      </Pressable>

      <Pressable
        onPress={() => onDelete(todo.id)}
        style={styles.deleteButton}
        hitSlop={8}
        accessibilityLabel={`Delete ${todo.title}`}
      >
        <Ionicons name="trash-outline" size={18} color="#94A3B8" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardCompleted: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    opacity: 0.85,
  },
  checkboxHitbox: {
    paddingRight: 12,
    paddingVertical: 4,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxChecked: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  contentArea: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    lineHeight: 22,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: '#64748B',
  },
  notes: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 3,
  },
  notesCompleted: {
    color: '#94A3B8',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  deleteButton: {
    paddingLeft: 10,
    paddingVertical: 6,
  },
});

