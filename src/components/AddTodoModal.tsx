import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  CATEGORY_CONFIG,
  Category,
  PRIORITY_CONFIG,
  Priority,
  RECURRENCE_CONFIG,
  Recurrence,
  Subtask,
} from '../types/todo';
import { CreateTodoInput, useTodos } from '../context/TodoContext';
import { addDaysISO, formatShortDate, getTodayISO } from '../utils/dateUtils';

interface AddTodoModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (input: CreateTodoInput) => void;
}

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

export function AddTodoModal({ visible, onClose, onAdd }: AddTodoModalProps) {
  const { colors } = useTodos();
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<Category>('personal');
  const [dueDate, setDueDate] = useState<string | undefined>(getTodayISO());
  const [recurrence, setRecurrence] = useState<Recurrence>('none');
  const [isPinned, setIsPinned] = useState(false);
  const [subtaskInput, setSubtaskInput] = useState('');
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);

  const duePresets = [
    { label: 'Today', value: getTodayISO() },
    { label: 'Tomorrow', value: addDaysISO(1) },
    { label: 'In 3 Days', value: addDaysISO(3) },
    { label: 'Next Week', value: addDaysISO(7) },
    { label: 'No Date', value: undefined },
  ];

  const handleAddSubtask = () => {
    const trimmed = subtaskInput.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [
      ...prev,
      {
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: trimmed,
        completed: false,
      },
    ]);
    setSubtaskInput('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSubmit = () => {
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      notes: notes.trim() || undefined,
      priority,
      category,
      dueDate,
      recurrence,
      isPinned,
      subtasks,
    });
    setTitle('');
    setNotes('');
    setPriority('medium');
    setCategory('personal');
    setDueDate(getTodayISO());
    setRecurrence('none');
    setIsPinned(false);
    setSubtasks([]);
    setSubtaskInput('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[styles.handleBar, { backgroundColor: colors.border }]}
          />
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                Create New Task
              </Text>
              <Pressable
                onPress={() => setIsPinned(!isPinned)}
                style={[
                  styles.pinToggle,
                  {
                    backgroundColor: isPinned
                      ? colors.warningSoft
                      : colors.surfaceMuted,
                  },
                ]}
              >
                <Ionicons
                  name={isPinned ? 'star' : 'star-outline'}
                  size={15}
                  color={isPinned ? '#F59E0B' : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.pinToggleText,
                    {
                      color: isPinned ? '#D97706' : colors.textSecondary,
                    },
                  ]}
                >
                  {isPinned ? 'Pinned' : 'Pin'}
                </Text>
              </Pressable>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons
                name="close-circle"
                size={28}
                color={colors.textMuted}
              />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Title */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Task Title *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="What do you want to accomplish?"
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={setTitle}
              returnKeyType="done"
            />

            {/* Notes */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Description & Notes
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.notesInput,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="Add notes, links, or context..."
              placeholderTextColor={colors.textMuted}
              value={notes}
              onChangeText={setNotes}
              multiline
              textAlignVertical="top"
            />

            {/* Checklist / Subtasks */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Subtasks / Checklist ({subtasks.length})
            </Text>
            <View style={styles.subtaskInputRow}>
              <TextInput
                style={[
                  styles.input,
                  styles.subtaskTextInput,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                placeholder="Add a step and tap +"
                placeholderTextColor={colors.textMuted}
                value={subtaskInput}
                onChangeText={setSubtaskInput}
                onSubmitEditing={handleAddSubtask}
                returnKeyType="done"
              />
              <Pressable
                style={[
                  styles.addSubtaskBtn,
                  { backgroundColor: colors.primary },
                ]}
                onPress={handleAddSubtask}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
            {subtasks.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.subtaskChip,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="ellipse-outline"
                  size={14}
                  color={colors.primary}
                />
                <Text
                  style={[styles.subtaskChipText, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <Pressable
                  onPress={() => handleRemoveSubtask(item.id)}
                  hitSlop={6}
                >
                  <Ionicons
                    name="close-circle"
                    size={18}
                    color={colors.textMuted}
                  />
                </Pressable>
              </View>
            ))}

            {/* Due Date Presets */}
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
                          : colors.surfaceMuted,
                        borderColor: selected
                          ? colors.primary
                          : colors.border,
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

            {/* Category */}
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
                          : colors.surfaceMuted,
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

            {/* Priority */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Priority Level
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
                          : colors.surfaceMuted,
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

            {/* Repeat / Recurrence */}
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
                          : colors.surfaceMuted,
                        borderColor: selected
                          ? colors.primary
                          : colors.border,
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

            <Pressable
              style={[
                styles.submitButton,
                { backgroundColor: colors.accent },
                !title.trim() && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!title.trim()}
            >
              <Ionicons name="checkmark" size={20} color="#FFFFFF" />
              <Text style={styles.submitButtonText}>Save Task</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(9, 9, 11, 0.5)',
  },
  sheet: {
    width: '100%',
    maxWidth: 440,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    maxHeight: '88%',
  },
  handleBar: {
    width: 42,
    height: 5,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  pinToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  pinToggleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 14,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  notesInput: {
    minHeight: 74,
  },
  subtaskInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subtaskTextInput: {
    flex: 1,
  },
  addSubtaskBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtaskChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 6,
  },
  subtaskChipText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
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
  submitButton: {
    marginTop: 22,
    marginBottom: 8,
    borderRadius: 16,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitButtonDisabled: {
    opacity: 0.45,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
