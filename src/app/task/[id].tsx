import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTodos } from '../../context/TodoContext';
import {
  CATEGORY_CONFIG,
  Category,
  PRIORITY_CONFIG,
  Priority,
  TodoItem,
} from '../../types/todo';

const CATEGORIES: Category[] = ['personal', 'work', 'shopping', 'health'];
const PRIORITIES: Priority[] = ['low', 'medium', 'high'];

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { todos } = useTodos();

  const todo = todos.find((t) => t.id === id);

  if (!todo) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.notFoundContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#94A3B8" />
          <Text style={styles.notFoundText}>Task not found</Text>
          <Pressable style={styles.backBtnLarge} onPress={() => router.back()}>
            <Text style={styles.backBtnLargeText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return <TaskDetailForm key={todo.id} todo={todo} />;
}

function TaskDetailForm({ todo }: { todo: TodoItem }) {
  const { updateTodo, deleteTodo, toggleTodo } = useTodos();

  const [title, setTitle] = useState(todo.title);
  const [notes, setNotes] = useState(todo.notes ?? '');
  const [category, setCategory] = useState<Category>(todo.category);
  const [priority, setPriority] = useState<Priority>(todo.priority);

  const handleSave = () => {
    if (!title.trim()) return;
    updateTodo(todo.id, {
      title: title.trim(),
      notes: notes.trim() || undefined,
      category,
      priority,
    });
    router.back();
  };

  const handleDelete = () => {
    deleteTodo(todo.id);
    router.back();
  };

  const createdDate = new Date(todo.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.iconButton}
            hitSlop={8}
          >
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </Pressable>
          <Text style={styles.topBarTitle}>Edit Task</Text>
          <Pressable
            onPress={handleDelete}
            style={[styles.iconButton, styles.deleteIconButton]}
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </Pressable>
        </View>

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Status Toggle Banner */}
          <Pressable
            onPress={() => toggleTodo(todo.id)}
            style={[
              styles.statusCard,
              todo.completed && styles.statusCardCompleted,
            ]}
          >
            <View
              style={[
                styles.statusCircle,
                todo.completed && styles.statusCircleCompleted,
              ]}
            >
              {todo.completed && (
                <Ionicons name="checkmark" size={18} color="#FFFFFF" />
              )}
            </View>
            <View style={styles.statusTextWrapper}>
              <Text style={styles.statusTitle}>
                {todo.completed ? 'Completed' : 'In Progress'}
              </Text>
              <Text style={styles.statusSubtitle}>
                Tap to mark as {todo.completed ? 'active' : 'completed'}
              </Text>
            </View>
          </Pressable>

          {/* Title Field */}
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Task title"
            placeholderTextColor="#94A3B8"
          />

          {/* Notes Field */}
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Add extra notes, checklist items, or details..."
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
          />

          {/* Category Picker */}
          <Text style={styles.label}>Category</Text>
          <View style={styles.selectorRow}>
            {CATEGORIES.map((cat) => {
              const info = CATEGORY_CONFIG[cat];
              const selected = category === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.chip,
                    selected && {
                      backgroundColor: info.bg,
                      borderColor: info.color,
                    },
                  ]}
                >
                  <Ionicons
                    name={info.icon as keyof typeof Ionicons.glyphMap}
                    size={15}
                    color={selected ? info.color : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.chipText,
                      selected && { color: info.color, fontWeight: '700' },
                    ]}
                  >
                    {info.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Priority Picker */}
          <Text style={styles.label}>Priority</Text>
          <View style={styles.selectorRow}>
            {PRIORITIES.map((prio) => {
              const info = PRIORITY_CONFIG[prio];
              const selected = priority === prio;
              return (
                <Pressable
                  key={prio}
                  onPress={() => setPriority(prio)}
                  style={[
                    styles.chip,
                    styles.priorityChip,
                    selected && {
                      backgroundColor: info.bg,
                      borderColor: info.color,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.priorityDot,
                      { backgroundColor: info.color },
                    ]}
                  />
                  <Text
                    style={[
                      styles.chipText,
                      selected && { color: info.color, fontWeight: '700' },
                    ]}
                  >
                    {info.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.createdMeta}>Created {createdDate}</Text>
        </ScrollView>

        {/* Bottom Save Button */}
        <View style={styles.footer}>
          <Pressable
            style={[
              styles.saveButton,
              !title.trim() && styles.saveButtonDisabled,
            ]}
            onPress={handleSave}
            disabled={!title.trim()}
          >
            <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  deleteIconButton: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 8,
    marginBottom: 8,
    gap: 14,
  },
  statusCardCompleted: {
    backgroundColor: '#EEF2FF',
    borderColor: '#C7D2FE',
  },
  statusCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  statusCircleCompleted: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  statusTextWrapper: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  statusSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#0F172A',
  },
  notesInput: {
    minHeight: 110,
  },
  selectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  priorityChip: {
    flex: 1,
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#475569',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  createdMeta: {
    marginTop: 24,
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  saveButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 16,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#94A3B8',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  notFoundText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#64748B',
  },
  backBtnLarge: {
    marginTop: 8,
    backgroundColor: '#4F46E5',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  backBtnLargeText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

