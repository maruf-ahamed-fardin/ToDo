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
  RECURRENCE_CONFIG,
  Recurrence,
  TodoItem,
} from '../../types/todo';
import { ResponsiveContainer } from '../../components/ResponsiveContainer';
import { addDaysISO, formatShortDate, getTodayISO } from '../../utils/dateUtils';

const CATEGORIES: Category[] = [
  'personal',
  'work',
  'shopping',
  'health',
  'finance',
  'study',
];
const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
const RECURRENCES: Recurrence[] = ['none', 'daily', 'weekly', 'monthly'];

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { todos, colors } = useTodos();

  const todo = todos.find((t) => t.id === id);

  if (!todo) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <ResponsiveContainer>
          <View style={styles.notFoundContainer}>
            <Ionicons
              name="alert-circle-outline"
              size={48}
              color={colors.textMuted}
            />
            <Text
              style={[styles.notFoundText, { color: colors.textSecondary }]}
            >
              Task not found
            </Text>
            <Pressable
              style={[styles.backBtnLarge, { backgroundColor: colors.primary }]}
              onPress={() => router.back()}
            >
              <Text style={styles.backBtnLargeText}>Go Back</Text>
            </Pressable>
          </View>
        </ResponsiveContainer>
      </SafeAreaView>
    );
  }

  return <TaskDetailForm key={todo.id} todo={todo} />;
}

function TaskDetailForm({ todo }: { todo: TodoItem }) {
  const {
    colors,
    updateTodo,
    deleteTodo,
    toggleTodo,
    togglePinTodo,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
  } = useTodos();

  const [title, setTitle] = useState(todo.title);
  const [notes, setNotes] = useState(todo.notes ?? '');
  const [category, setCategory] = useState<Category>(todo.category);
  const [priority, setPriority] = useState<Priority>(todo.priority);
  const [dueDate, setDueDate] = useState<string | undefined>(todo.dueDate);
  const [recurrence, setRecurrence] = useState<Recurrence>(
    todo.recurrence ?? 'none'
  );
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const duePresets = [
    { label: 'Today', value: getTodayISO() },
    { label: 'Tomorrow', value: addDaysISO(1) },
    { label: 'In 3 Days', value: addDaysISO(3) },
    { label: 'Next Week', value: addDaysISO(7) },
    { label: 'No Date', value: undefined },
  ];

  const handleSave = () => {
    if (!title.trim()) return;
    updateTodo(todo.id, {
      title: title.trim(),
      notes: notes.trim() || undefined,
      category,
      priority,
      dueDate,
      recurrence,
    });
    router.back();
  };

  const handleDelete = () => {
    deleteTodo(todo.id);
    router.back();
  };

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    addSubtask(todo.id, newSubtaskTitle);
    setNewSubtaskTitle('');
  };

  const subtasks = todo.subtasks ?? [];
  const completedSubtasks = subtasks.filter((s) => s.completed).length;

  const createdDate = new Date(todo.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ResponsiveContainer>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Top Bar */}
          <View style={styles.topBar}>
            <Pressable
              onPress={() => router.back()}
              style={[
                styles.iconButton,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              hitSlop={8}
            >
              <Ionicons
                name="arrow-back"
                size={20}
                color={colors.textPrimary}
              />
            </Pressable>

            <Text style={[styles.topBarTitle, { color: colors.textPrimary }]}>
              Task Details
            </Text>

            <View style={styles.topBarRight}>
              <Pressable
                onPress={() => togglePinTodo(todo.id)}
                style={[
                  styles.iconButton,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                hitSlop={8}
              >
                <Ionicons
                  name={todo.isPinned ? 'star' : 'star-outline'}
                  size={19}
                  color={todo.isPinned ? '#F59E0B' : colors.textSecondary}
                />
              </Pressable>

              <Pressable
                onPress={handleDelete}
                style={[
                  styles.iconButton,
                  {
                    backgroundColor: colors.dangerSoft,
                    borderColor: colors.danger,
                  },
                ]}
                hitSlop={8}
              >
                <Ionicons
                  name="trash-outline"
                  size={19}
                  color={colors.danger}
                />
              </Pressable>
            </View>
          </View>

          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Status & Focus Action Row */}
            <View style={styles.statusAndFocusRow}>
              <Pressable
                onPress={() => toggleTodo(todo.id)}
                style={[
                  styles.statusCard,
                  {
                    backgroundColor: todo.completed
                      ? colors.primarySoft
                      : colors.surface,
                    borderColor: todo.completed
                      ? colors.primaryBorder
                      : colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.statusCircle,
                    {
                      borderColor: todo.completed
                        ? colors.primary
                        : colors.textMuted,
                      backgroundColor: todo.completed
                        ? colors.primary
                        : 'transparent',
                    },
                  ]}
                >
                  {todo.completed && (
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  )}
                </View>
                <View style={styles.statusTextWrapper}>
                  <Text
                    style={[styles.statusTitle, { color: colors.textPrimary }]}
                  >
                    {todo.completed ? 'Completed' : 'In Progress'}
                  </Text>
                  <Text
                    style={[
                      styles.statusSubtitle,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Tap to toggle
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() =>
                  router.push(`/(tabs)/focus?taskId=${todo.id}`)
                }
                style={[
                  styles.focusLaunchCard,
                  {
                    backgroundColor: colors.warningSoft,
                    borderColor: colors.warning,
                  },
                ]}
              >
                <Ionicons name="timer" size={22} color={colors.warning} />
                <View>
                  <Text
                    style={[styles.focusLaunchTitle, { color: colors.warning }]}
                  >
                    Focus Timer
                  </Text>
                  <Text
                    style={[
                      styles.focusLaunchSub,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {todo.focusMinutes ?? 0}m logged
                  </Text>
                </View>
              </Pressable>
            </View>

            {/* Title Field */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Task Title
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              value={title}
              onChangeText={setTitle}
              placeholder="Task title"
              placeholderTextColor={colors.textMuted}
            />

            {/* Notes Field */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Notes & Description
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.notesInput,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add detailed notes, links, or context..."
              placeholderTextColor={colors.textMuted}
              multiline
              textAlignVertical="top"
            />

            {/* Interactive Subtasks Section */}
            <View
              style={[
                styles.subtasksContainer,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.subtaskHeaderRow}>
                <View style={styles.subtaskHeaderLeft}>
                  <Ionicons
                    name="git-branch-outline"
                    size={17}
                    color={colors.primary}
                  />
                  <Text
                    style={[
                      styles.subtaskHeaderTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Subtasks / Checklist
                  </Text>
                </View>
                <Text
                  style={[
                    styles.subtaskCountBadge,
                    { color: colors.textSecondary },
                  ]}
                >
                  {completedSubtasks}/{subtasks.length} done
                </Text>
              </View>

              <View style={styles.subtaskAddRow}>
                <TextInput
                  style={[
                    styles.subtaskAddInput,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                  placeholder="Add a checklist item..."
                  placeholderTextColor={colors.textMuted}
                  value={newSubtaskTitle}
                  onChangeText={setNewSubtaskTitle}
                  onSubmitEditing={handleAddSubtask}
                  returnKeyType="done"
                />
                <Pressable
                  onPress={handleAddSubtask}
                  style={[
                    styles.subtaskAddBtn,
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                </Pressable>
              </View>

              {subtasks.map((sub) => (
                <View
                  key={sub.id}
                  style={[
                    styles.subtaskItemRow,
                    { borderTopColor: colors.borderSubtle },
                  ]}
                >
                  <Pressable
                    onPress={() => toggleSubtask(todo.id, sub.id)}
                    style={styles.subtaskToggleArea}
                  >
                    <Ionicons
                      name={
                        sub.completed ? 'checkbox' : 'square-outline'
                      }
                      size={20}
                      color={
                        sub.completed ? colors.primary : colors.textMuted
                      }
                    />
                    <Text
                      style={[
                        styles.subtaskItemText,
                        { color: colors.textPrimary },
                        sub.completed && {
                          textDecorationLine: 'line-through',
                          color: colors.textMuted,
                        },
                      ]}
                    >
                      {sub.title}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => deleteSubtask(todo.id, sub.id)}
                    hitSlop={6}
                  >
                    <Ionicons
                      name="close-circle-outline"
                      size={18}
                      color={colors.textMuted}
                    />
                  </Pressable>
                </View>
              ))}
            </View>

            {/* Due Date Picker */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Due Date{' '}
              {dueDate ? `(${formatShortDate(dueDate)})` : '(No Due Date)'}
            </Text>
            <View style={styles.selectorRow}>
              {duePresets.map((preset) => {
                const selected = dueDate === preset.value;
                return (
                  <Pressable
                    key={preset.label}
                    onPress={() => setDueDate(preset.value)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected
                          ? colors.primarySoft
                          : colors.surface,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={14}
                      color={selected ? colors.primary : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: selected
                            ? colors.primary
                            : colors.textSecondary,
                        },
                        selected && styles.chipTextBold,
                      ]}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Category Picker */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Category
            </Text>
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
                      {
                        backgroundColor: selected
                          ? colors.isDark
                            ? info.darkBg
                            : info.bg
                          : colors.surface,
                        borderColor: selected ? info.color : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={info.icon as keyof typeof Ionicons.glyphMap}
                      size={14}
                      color={selected ? info.color : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: selected ? info.color : colors.textSecondary,
                        },
                        selected && styles.chipTextBold,
                      ]}
                    >
                      {info.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Priority Picker */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Priority
            </Text>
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
                      {
                        backgroundColor: selected
                          ? colors.isDark
                            ? info.darkBg
                            : info.bg
                          : colors.surface,
                        borderColor: selected ? info.color : colors.border,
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
                        {
                          color: selected ? info.color : colors.textSecondary,
                        },
                        selected && styles.chipTextBold,
                      ]}
                    >
                      {info.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Recurrence Picker */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Repeat Schedule
            </Text>
            <View style={styles.selectorRow}>
              {RECURRENCES.map((rec) => {
                const info = RECURRENCE_CONFIG[rec];
                const selected = recurrence === rec;
                return (
                  <Pressable
                    key={rec}
                    onPress={() => setRecurrence(rec)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected
                          ? colors.primarySoft
                          : colors.surface,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={info.icon as keyof typeof Ionicons.glyphMap}
                      size={14}
                      color={selected ? colors.primary : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: selected
                            ? colors.primary
                            : colors.textSecondary,
                        },
                        selected && styles.chipTextBold,
                      ]}
                    >
                      {info.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.createdMeta, { color: colors.textMuted }]}>
              Created {createdDate}
            </Text>
          </ScrollView>

          {/* Bottom Save Button */}
          <View
            style={[
              styles.footer,
              {
                backgroundColor: colors.background,
                borderTopColor: colors.border,
              },
            ]}
          >
            <Pressable
              style={[
                styles.saveButton,
                { backgroundColor: colors.primary },
                !title.trim() && styles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              disabled={!title.trim()}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </ResponsiveContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  topBarTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 32,
  },
  statusAndFocusRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
    marginBottom: 4,
  },
  statusCard: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  statusCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusTextWrapper: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  statusSubtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  focusLaunchCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  focusLaunchTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  focusLaunchSub: {
    fontSize: 11,
    marginTop: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  notesInput: {
    minHeight: 96,
  },
  subtasksContainer: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginTop: 18,
  },
  subtaskHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  subtaskHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subtaskHeaderTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  subtaskCountBadge: {
    fontSize: 12,
    fontWeight: '700',
  },
  subtaskAddRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  subtaskAddInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  subtaskAddBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtaskItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  subtaskToggleArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  subtaskItemText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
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
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  priorityChip: {
    flex: 1,
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  chipTextBold: {
    fontWeight: '700',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  createdMeta: {
    marginTop: 24,
    fontSize: 12,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  saveButton: {
    borderRadius: 16,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveButtonDisabled: {
    opacity: 0.45,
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
  },
  backBtnLarge: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  backBtnLargeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
