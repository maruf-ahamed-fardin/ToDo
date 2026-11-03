import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  LayoutAnimation,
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

  const handleAddSubtask = () => {
    const trimmed = subtaskInput.trim();
    if (!trimmed) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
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
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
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
    setActivePicker(null);
    onClose();
  };

  const dueLabel =
    dueDate === getTodayISO()
      ? 'Today'
      : dueDate === addDaysISO(1)
      ? 'Tomorrow'
      : dueDate
      ? formatShortDate(dueDate)
      : 'None';

  const catInfo = CATEGORY_CONFIG[category];
  const prioInfo = PRIORITY_CONFIG[priority];
  const recInfo = RECURRENCE_CONFIG[recurrence];

  const elevatedCardBg = colors.isDark ? '#1C1C22' : '#F5F5F8';
  const sheetBg = colors.isDark ? '#131317' : '#FFFFFF';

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
              backgroundColor: sheetBg,
              borderColor: colors.border,
            },
          ]}
        >
          {/* Drag Handle */}
          <View
            style={[styles.handleBar, { backgroundColor: colors.border }]}
          />

          {/* 1. Native Top Navigation Bar */}
          <View style={styles.navBar}>
            <Pressable onPress={onClose} hitSlop={10} style={styles.cancelBtn}>
              <Text
                style={[styles.cancelText, { color: colors.textSecondary }]}
              >
                Cancel
              </Text>
            </Pressable>

            <Text style={[styles.navTitle, { color: colors.textPrimary }]}>
              New Task
            </Text>

            <Pressable
              onPress={() => setIsPinned((prev) => !prev)}
              hitSlop={10}
              style={[
                styles.pinIconBtn,
                {
                  backgroundColor: isPinned
                    ? colors.primarySoft
                    : elevatedCardBg,
                  borderColor: isPinned ? colors.accent : colors.borderSubtle,
                },
              ]}
              accessibilityLabel="Pin task to top"
            >
              <Ionicons
                name={isPinned ? 'star' : 'star-outline'}
                size={16}
                color={isPinned ? '#F59E0B' : colors.textSecondary}
              />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* 2. Grouped Title & Notes Card */}
            <View
              style={[
                styles.inputGroupCard,
                {
                  backgroundColor: elevatedCardBg,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <TextInput
                style={[
                  styles.titleInput,
                  { color: colors.textPrimary },
                  webNoOutline,
                ]}
                placeholder="Task title"
                placeholderTextColor={colors.textMuted}
                value={title}
                onChangeText={setTitle}
                autoFocus
                returnKeyType="next"
              />

              <View
                style={[
                  styles.hairlineDivider,
                  { backgroundColor: colors.borderSubtle },
                ]}
              />

              <TextInput
                style={[
                  styles.notesInput,
                  { color: colors.textSecondary },
                  webNoOutline,
                ]}
                placeholder="Notes or description (optional)"
                placeholderTextColor={colors.textMuted}
                value={notes}
                onChangeText={setNotes}
                multiline
                textAlignVertical="top"
              />
            </View>

            {/* 3. 2x2 Metadata Bento Grid (Zero Clipping, 100% Visible) */}
            <View style={styles.metaGrid}>
              {/* Tile 1: Due Date */}
              <Pressable
                onPress={() => togglePicker('date')}
                style={[
                  styles.metaTile,
                  {
                    backgroundColor:
                      activePicker === 'date'
                        ? colors.primarySoft
                        : elevatedCardBg,
                    borderColor:
                      activePicker === 'date'
                        ? colors.accent
                        : colors.borderSubtle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.tileIconWrap,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={16}
                    color={colors.accent}
                  />
                </View>
                <View style={styles.tileTextCol}>
                  <Text
                    style={[styles.tileLabel, { color: colors.textMuted }]}
                  >
                    Due Date
                  </Text>
                  <Text
                    style={[styles.tileValue, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {dueLabel}
                  </Text>
                </View>
              </Pressable>

              {/* Tile 2: List / Category */}
              <Pressable
                onPress={() => togglePicker('category')}
                style={[
                  styles.metaTile,
                  {
                    backgroundColor:
                      activePicker === 'category'
                        ? colors.primarySoft
                        : elevatedCardBg,
                    borderColor:
                      activePicker === 'category'
                        ? colors.accent
                        : colors.borderSubtle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.tileIconWrap,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  <Ionicons
                    name={catInfo.icon as keyof typeof Ionicons.glyphMap}
                    size={16}
                    color={catInfo.color}
                  />
                </View>
                <View style={styles.tileTextCol}>
                  <Text
                    style={[styles.tileLabel, { color: colors.textMuted }]}
                  >
                    List
                  </Text>
                  <Text
                    style={[styles.tileValue, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {catInfo.label}
                  </Text>
                </View>
              </Pressable>

              {/* Tile 3: Priority */}
              <Pressable
                onPress={() => togglePicker('priority')}
                style={[
                  styles.metaTile,
                  {
                    backgroundColor:
                      activePicker === 'priority'
                        ? colors.primarySoft
                        : elevatedCardBg,
                    borderColor:
                      activePicker === 'priority'
                        ? colors.accent
                        : colors.borderSubtle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.tileIconWrap,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  <Ionicons name="flag" size={15} color={prioInfo.color} />
                </View>
                <View style={styles.tileTextCol}>
                  <Text
                    style={[styles.tileLabel, { color: colors.textMuted }]}
                  >
                    Priority
                  </Text>
                  <Text
                    style={[styles.tileValue, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {prioInfo.label}
                  </Text>
                </View>
              </Pressable>

              {/* Tile 4: Repeat */}
              <Pressable
                onPress={() => togglePicker('recurrence')}
                style={[
                  styles.metaTile,
                  {
                    backgroundColor:
                      activePicker === 'recurrence'
                        ? colors.primarySoft
                        : elevatedCardBg,
                    borderColor:
                      activePicker === 'recurrence'
                        ? colors.accent
                        : colors.borderSubtle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.tileIconWrap,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  <Ionicons
                    name="repeat-outline"
                    size={16}
                    color={
                      recurrence !== 'none'
                        ? colors.accent
                        : colors.textSecondary
                    }
                  />
                </View>
                <View style={styles.tileTextCol}>
                  <Text
                    style={[styles.tileLabel, { color: colors.textMuted }]}
                  >
                    Repeat
                  </Text>
                  <Text
                    style={[styles.tileValue, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {recInfo.label}
                  </Text>
                </View>
              </Pressable>
            </View>

            {/* Contextual Picker Options (Appears smoothly when a tile is tapped) */}
            {activePicker && (
              <View
                style={[
                  styles.pickerBox,
                  {
                    backgroundColor: elevatedCardBg,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                {activePicker === 'date' && (
                  <View style={styles.pickerWrap}>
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
                            styles.pickerChip,
                            {
                              backgroundColor: selected
                                ? colors.accent
                                : colors.surface,
                              borderColor: selected
                                ? colors.accent
                                : colors.borderSubtle,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.pickerChipText,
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
                  </View>
                )}

                {activePicker === 'category' && (
                  <View style={styles.pickerWrap}>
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
                            styles.pickerChip,
                            {
                              backgroundColor: selected
                                ? colors.accent
                                : colors.surface,
                              borderColor: selected
                                ? colors.accent
                                : colors.borderSubtle,
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.dot,
                              {
                                backgroundColor: selected
                                  ? '#FFFFFF'
                                  : info.color,
                              },
                            ]}
                          />
                          <Text
                            style={[
                              styles.pickerChipText,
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

                {activePicker === 'priority' && (
                  <View style={styles.pickerRowEqual}>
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
                            styles.pickerChip,
                            styles.pickerChipFlex,
                            {
                              backgroundColor: selected
                                ? colors.accent
                                : colors.surface,
                              borderColor: selected
                                ? colors.accent
                                : colors.borderSubtle,
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.dot,
                              {
                                backgroundColor: selected
                                  ? '#FFFFFF'
                                  : info.color,
                              },
                            ]}
                          />
                          <Text
                            style={[
                              styles.pickerChipText,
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
                  <View style={styles.pickerRowEqual}>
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
                            styles.pickerChip,
                            styles.pickerChipFlex,
                            {
                              backgroundColor: selected
                                ? colors.accent
                                : colors.surface,
                              borderColor: selected
                                ? colors.accent
                                : colors.borderSubtle,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.pickerChipText,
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
              </View>
            )}

            {/* 4. Subtasks / Checklist Card */}
            <View
              style={[
                styles.subtaskCard,
                {
                  backgroundColor: elevatedCardBg,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              {subtasks.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.subtaskRow,
                    { borderBottomColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons
                    name="ellipse-outline"
                    size={15}
                    color={colors.accent}
                  />
                  <Text
                    style={[
                      styles.subtaskRowText,
                      { color: colors.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Pressable
                    onPress={() => handleRemoveSubtask(item.id)}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="close-circle"
                      size={17}
                      color={colors.textMuted}
                    />
                  </Pressable>
                </View>
              ))}

              <View style={styles.addSubtaskRow}>
                <Ionicons
                  name="add-circle-outline"
                  size={18}
                  color={colors.textSecondary}
                />
                <TextInput
                  style={[
                    styles.subtaskInput,
                    { color: colors.textPrimary },
                    webNoOutline,
                  ]}
                  placeholder="Add subtask or step..."
                  placeholderTextColor={colors.textMuted}
                  value={subtaskInput}
                  onChangeText={setSubtaskInput}
                  onSubmitEditing={handleAddSubtask}
                  returnKeyType="done"
                />
                {subtaskInput.trim().length > 0 && (
                  <Pressable
                    onPress={handleAddSubtask}
                    style={[
                      styles.addStepPill,
                      { backgroundColor: colors.accent },
                    ]}
                  >
                    <Text style={styles.addStepPillText}>Add</Text>
                  </Pressable>
                )}
              </View>
            </View>
          </ScrollView>

          {/* 5. Full-Width Primary CTA Button */}
          <Pressable
            style={[
              styles.createBtn,
              { backgroundColor: colors.accent },
              !title.trim() && styles.createBtnDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!title.trim()}
          >
            <Ionicons name="checkmark-circle" size={19} color="#FFFFFF" />
            <Text style={styles.createBtnText}>Create Task</Text>
          </Pressable>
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
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  sheet: {
    width: '100%',
    maxWidth: 440,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
    maxHeight: '90%',
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  cancelBtn: {
    paddingVertical: 4,
    paddingRight: 8,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '500',
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  pinIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 12,
    gap: 10,
  },
  inputGroupCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  titleInput: {
    fontSize: 16,
    fontWeight: '600',
    paddingVertical: 6,
  },
  hairlineDivider: {
    height: 1,
    marginVertical: 6,
  },
  notesInput: {
    fontSize: 14,
    minHeight: 48,
    paddingVertical: 4,
    lineHeight: 20,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaTile: {
    flex: 1,
    minWidth: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  tileIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTextCol: {
    flex: 1,
  },
  tileLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  tileValue: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 1,
  },
  pickerBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
  },
  pickerWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pickerRowEqual: {
    flexDirection: 'row',
    gap: 6,
  },
  pickerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  pickerChipFlex: {
    flex: 1,
  },
  pickerChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  subtaskCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  subtaskRowText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  addSubtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  subtaskInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 4,
  },
  addStepPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  addStepPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  createBtn: {
    marginTop: 6,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  createBtnDisabled: {
    opacity: 0.38,
  },
  createBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
