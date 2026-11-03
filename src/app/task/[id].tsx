import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  LayoutAnimation,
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

type ActivePicker = 'date' | 'category' | 'priority' | 'recurrence' | null;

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

const webNoOutline =
  Platform.OS === 'web'
    ? ({ outlineStyle: 'none' } as unknown as Record<string, unknown>)
    : {};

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
              size={44}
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
  const [activePicker, setActivePicker] = useState<ActivePicker>(null);

  const duePresets = [
    { label: 'Today', value: getTodayISO() },
    { label: 'Tomorrow', value: addDaysISO(1) },
    { label: 'In 3 Days', value: addDaysISO(3) },
    { label: 'Next Week', value: addDaysISO(7) },
    { label: 'No Date', value: undefined },
  ];

  const togglePicker = (picker: ActivePicker) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setActivePicker((prev) => (prev === picker ? null : picker));
  };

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
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    addSubtask(todo.id, newSubtaskTitle);
    setNewSubtaskTitle('');
  };

  const subtasks = todo.subtasks ?? [];
  const completedSubtasks = subtasks.filter((s) => s.completed).length;

  const dueLabel =
    dueDate === getTodayISO()
      ? 'Today'
      : dueDate === addDaysISO(1)
      ? 'Tomorrow'
      : dueDate
      ? formatShortDate(dueDate)
      : 'No Date';

  const catInfo = CATEGORY_CONFIG[category];
  const prioInfo = PRIORITY_CONFIG[priority];
  const recInfo = RECURRENCE_CONFIG[recurrence];

  const createdDate = new Date(todo.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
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
          {/* Minimal Top Navigation Bar */}
          <View style={styles.topBar}>
            <Pressable
              onPress={() => router.back()}
              style={[
                styles.iconButton,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderSubtle,
                },
              ]}
              hitSlop={8}
            >
              <Ionicons
                name="arrow-back"
                size={19}
                color={colors.textPrimary}
              />
            </Pressable>

            <View style={styles.topBarRight}>
              <Pressable
                onPress={() =>
                  router.push(`/(tabs)/focus?taskId=${todo.id}`)
                }
                style={[
                  styles.focusChip,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Ionicons name="flame" size={14} color={colors.accent} />
                <Text
                  style={[styles.focusChipText, { color: colors.textPrimary }]}
                >
                  Focus ({todo.focusMinutes ?? 0}m)
                </Text>
              </Pressable>

              <Pressable
                onPress={() => togglePinTodo(todo.id)}
                style={[
                  styles.iconButton,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.borderSubtle,
                  },
                ]}
                hitSlop={8}
              >
                <Ionicons
                  name={todo.isPinned ? 'bookmark' : 'bookmark-outline'}
                  size={18}
                  color={todo.isPinned ? colors.accent : colors.textSecondary}
                />
              </Pressable>

              <Pressable
                onPress={handleDelete}
                style={[
                  styles.iconButton,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.borderSubtle,
                  },
                ]}
                hitSlop={8}
              >
                <Ionicons
                  name="trash-outline"
                  size={18}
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
            {/* Main Editor Surface */}
            <View
              style={[
                styles.editorCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              {/* Completion Checkbox + Title Row */}
              <View style={styles.titleCheckRow}>
                <Pressable
                  onPress={() => toggleTodo(todo.id)}
                  style={[
                    styles.checkbox,
                    {
                      borderColor: todo.completed
                        ? colors.accent
                        : prioInfo.color,
                      backgroundColor: todo.completed
                        ? colors.accent
                        : 'transparent',
                    },
                  ]}
                  hitSlop={8}
                >
                  {todo.completed && (
                    <Ionicons name="checkmark" size={15} color="#FFFFFF" />
                  )}
                </Pressable>

                <TextInput
                  style={[
                    styles.titleInput,
                    { color: colors.textPrimary },
                    todo.completed && {
                      textDecorationLine: 'line-through',
                      color: colors.textMuted,
                    },
                    webNoOutline,
                  ]}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Task title"
                  placeholderTextColor={colors.textMuted}
                  multiline
                />
              </View>

              {/* Borderless Notes */}
              <TextInput
                style={[
                  styles.notesInput,
                  { color: colors.textSecondary },
                  webNoOutline,
                ]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Add notes, links, or details..."
                placeholderTextColor={colors.textMuted}
                multiline
                textAlignVertical="top"
              />

              {/* 2x2 Property Grid (Zero Horizontal Clipping) */}
              <View style={styles.pillsGrid}>
                <Pressable
                  onPress={() => togglePicker('date')}
                  style={[
                    styles.metaPill,
                    {
                      backgroundColor:
                        activePicker === 'date'
                          ? colors.primarySoft
                          : colors.background,
                      borderColor:
                        activePicker === 'date'
                          ? colors.accent
                          : colors.borderSubtle,
                    },
                  ]}
                >
                  <Ionicons
                    name="calendar-clear-outline"
                    size={14}
                    color={dueDate ? colors.accent : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.metaPillText,
                      { color: colors.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {dueLabel}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => togglePicker('category')}
                  style={[
                    styles.metaPill,
                    {
                      backgroundColor:
                        activePicker === 'category'
                          ? colors.primarySoft
                          : colors.background,
                      borderColor:
                        activePicker === 'category'
                          ? colors.accent
                          : colors.borderSubtle,
                    },
                  ]}
                >
                  <View
                    style={[styles.dot, { backgroundColor: catInfo.color }]}
                  />
                  <Text
                    style={[
                      styles.metaPillText,
                      { color: colors.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {catInfo.label}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => togglePicker('priority')}
                  style={[
                    styles.metaPill,
                    {
                      backgroundColor:
                        activePicker === 'priority'
                          ? colors.primarySoft
                          : colors.background,
                      borderColor:
                        activePicker === 'priority'
                          ? colors.accent
                          : colors.borderSubtle,
                    },
                  ]}
                >
                  <Ionicons name="flag" size={13} color={prioInfo.color} />
                  <Text
                    style={[
                      styles.metaPillText,
                      { color: colors.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {prioInfo.label}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => togglePicker('recurrence')}
                  style={[
                    styles.metaPill,
                    {
                      backgroundColor:
                        activePicker === 'recurrence'
                          ? colors.primarySoft
                          : colors.background,
                      borderColor:
                        activePicker === 'recurrence'
                          ? colors.accent
                          : colors.borderSubtle,
                    },
                  ]}
                >
                  <Ionicons
                    name="repeat-outline"
                    size={14}
                    color={
                      recurrence !== 'none'
                        ? colors.accent
                        : colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.metaPillText,
                      { color: colors.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {recInfo.label}
                  </Text>
                </Pressable>
              </View>

              {/* Contextual Option Tray */}
              {activePicker && (
                <View
                  style={[
                    styles.pickerTray,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  {activePicker === 'date' && (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.trayScroll}
                    >
                      {duePresets.map((preset) => {
                        const selected = dueDate === preset.value;
                        return (
                          <Pressable
                            key={preset.label}
                            onPress={() => {
                              setDueDate(preset.value);
                              setActivePicker(null);
                            }}
                            style={[
                              styles.trayOption,
                              {
                                backgroundColor: selected
                                  ? colors.primary
                                  : colors.surface,
                                borderColor: selected
                                  ? colors.primary
                                  : colors.borderSubtle,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.trayOptionText,
                                {
                                  color: selected
                                    ? '#FFFFFF'
                                    : colors.textPrimary,
                                },
                              ]}
                            >
                              {preset.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  )}

                  {activePicker === 'category' && (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.trayScroll}
                    >
                      {CATEGORIES.map((cat) => {
                        const info = CATEGORY_CONFIG[cat];
                        const selected = category === cat;
                        return (
                          <Pressable
                            key={cat}
                            onPress={() => {
                              setCategory(cat);
                              setActivePicker(null);
                            }}
                            style={[
                              styles.trayOption,
                              {
                                backgroundColor: selected
                                  ? colors.primary
                                  : colors.surface,
                                borderColor: selected
                                  ? colors.primary
                                  : colors.borderSubtle,
                              },
                            ]}
                          >
                            <View
                              style={[
                                styles.dot,
                                { backgroundColor: info.color },
                              ]}
                            />
                            <Text
                              style={[
                                styles.trayOptionText,
                                {
                                  color: selected
                                    ? '#FFFFFF'
                                    : colors.textPrimary,
                                },
                              ]}
                            >
                              {info.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  )}

                  {activePicker === 'priority' && (
                    <View style={styles.trayRow}>
                      {PRIORITIES.map((prio) => {
                        const info = PRIORITY_CONFIG[prio];
                        const selected = priority === prio;
                        return (
                          <Pressable
                            key={prio}
                            onPress={() => {
                              setPriority(prio);
                              setActivePicker(null);
                            }}
                            style={[
                              styles.trayOption,
                              styles.trayOptionFlex,
                              {
                                backgroundColor: selected
                                  ? colors.primary
                                  : colors.surface,
                                borderColor: selected
                                  ? colors.primary
                                  : colors.borderSubtle,
                              },
                            ]}
                          >
                            <View
                              style={[
                                styles.dot,
                                { backgroundColor: info.color },
                              ]}
                            />
                            <Text
                              style={[
                                styles.trayOptionText,
                                {
                                  color: selected
                                    ? '#FFFFFF'
                                    : colors.textPrimary,
                                },
                              ]}
                            >
                              {info.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}

                  {activePicker === 'recurrence' && (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.trayScroll}
                    >
                      {RECURRENCES.map((rec) => {
                        const info = RECURRENCE_CONFIG[rec];
                        const selected = recurrence === rec;
                        return (
                          <Pressable
                            key={rec}
                            onPress={() => {
                              setRecurrence(rec);
                              setActivePicker(null);
                            }}
                            style={[
                              styles.trayOption,
                              {
                                backgroundColor: selected
                                  ? colors.primary
                                  : colors.surface,
                                borderColor: selected
                                  ? colors.primary
                                  : colors.borderSubtle,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.trayOptionText,
                                {
                                  color: selected
                                    ? '#FFFFFF'
                                    : colors.textPrimary,
                                },
                              ]}
                            >
                              {info.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  )}
                </View>
              )}
            </View>

            {/* Subtasks / Checklist Card */}
            <View
              style={[
                styles.subtasksCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <View style={styles.subtaskHeaderRow}>
                <Text
                  style={[
                    styles.subtaskHeaderTitle,
                    { color: colors.textPrimary },
                  ]}
                >
                  Subtasks
                </Text>
                {subtasks.length > 0 && (
                  <Text
                    style={[
                      styles.subtaskCountBadge,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {completedSubtasks}/{subtasks.length}
                  </Text>
                )}
              </View>

              {subtasks.map((sub) => (
                <View
                  key={sub.id}
                  style={[
                    styles.subtaskItemRow,
                    { borderBottomColor: colors.borderSubtle },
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
                      size={19}
                      color={
                        sub.completed ? colors.accent : colors.textMuted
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
                      name="close"
                      size={17}
                      color={colors.textMuted}
                    />
                  </Pressable>
                </View>
              ))}

              <View style={styles.addSubtaskInlineRow}>
                <Ionicons
                  name="add-outline"
                  size={18}
                  color={colors.textMuted}
                />
                <TextInput
                  style={[
                    styles.subtaskInlineInput,
                    { color: colors.textPrimary },
                  ]}
                  placeholder="Add a step..."
                  placeholderTextColor={colors.textMuted}
                  value={newSubtaskTitle}
                  onChangeText={setNewSubtaskTitle}
                  onSubmitEditing={handleAddSubtask}
                  returnKeyType="done"
                />
                {newSubtaskTitle.trim().length > 0 && (
                  <Pressable
                    onPress={handleAddSubtask}
                    style={[
                      styles.inlineAddBtn,
                      { backgroundColor: colors.primarySoft },
                    ]}
                  >
                    <Text
                      style={[
                        styles.inlineAddBtnText,
                        { color: colors.accent },
                      ]}
                    >
                      Add
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>

            <Text style={[styles.createdMeta, { color: colors.textMuted }]}>
              Created {createdDate}
            </Text>
          </ScrollView>

          {/* Sticky Save Button */}
          <View
            style={[
              styles.footer,
              {
                backgroundColor: colors.background,
                borderTopColor: colors.borderSubtle,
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
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  focusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
  },
  focusChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  editorCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginTop: 6,
    marginBottom: 14,
  },
  titleCheckRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 3,
  },
  titleInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
    paddingVertical: 0,
    letterSpacing: -0.3,
  },
  notesInput: {
    fontSize: 14,
    minHeight: 72,
    marginTop: 12,
    paddingVertical: 4,
    lineHeight: 20,
  },
  pillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  metaPill: {
    flex: 1,
    minWidth: '46%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1,
  },
  metaPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pickerTray: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 8,
    marginTop: 10,
  },
  trayScroll: {
    gap: 6,
  },
  trayRow: {
    flexDirection: 'row',
    gap: 6,
  },
  trayOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
  },
  trayOptionFlex: {
    flex: 1,
  },
  trayOptionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  subtasksCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  subtaskHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  subtaskHeaderTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  subtaskCountBadge: {
    fontSize: 12,
    fontWeight: '600',
  },
  subtaskItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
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
  addSubtaskInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
  },
  subtaskInlineInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 4,
  },
  inlineAddBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  inlineAddBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  createdMeta: {
    marginTop: 20,
    fontSize: 12,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  saveButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.4,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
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
    fontSize: 17,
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
