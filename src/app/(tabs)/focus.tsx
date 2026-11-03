import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useTodos } from '../../context/TodoContext';
import { ResponsiveContainer } from '../../components/ResponsiveContainer';

interface TimerPreset {
  key: string;
  label: string;
  minutes: number;
  icon: string;
  accent: string;
}

const PRESETS: TimerPreset[] = [
  {
    key: 'pomodoro',
    label: '25 min',
    minutes: 25,
    icon: 'timer-outline',
    accent: '#0D9488',
  },
  {
    key: 'deep',
    label: '45 min',
    minutes: 45,
    icon: 'flash-outline',
    accent: '#2563EB',
  },
  {
    key: 'short',
    label: '5m Break',
    minutes: 5,
    icon: 'cafe-outline',
    accent: '#059669',
  },
  {
    key: 'long',
    label: '15m Rest',
    minutes: 15,
    icon: 'leaf-outline',
    accent: '#D97706',
  },
];

export default function FocusScreen() {
  const { taskId } = useLocalSearchParams<{ taskId?: string }>();
  const { todos, preferences, colors, recordFocusSession, toggleTodo } =
    useTodos();

  const activeTodos = useMemo(
    () => todos.filter((t) => !t.completed),
    [todos]
  );

  const [selectedPreset, setSelectedPreset] = useState<TimerPreset>(PRESETS[0]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>(
    taskId
  );
  const [secondsLeft, setSecondsLeft] = useState(PRESETS[0].minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const effectiveTaskId = taskId ?? selectedTaskId;
  const linkedTask = todos.find((t) => t.id === effectiveTaskId);

  const totalSeconds = selectedPreset.minutes * 60;
  const progressPercent = Math.round(
    ((totalSeconds - secondsLeft) / totalSeconds) * 100
  );

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          recordFocusSession(selectedPreset.minutes, effectiveTaskId);
          setBannerMessage(
            `Awesome! Logged ${selectedPreset.minutes} mins of focus.`
          );
          return selectedPreset.minutes * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, selectedPreset, effectiveTaskId, recordFocusSession]);

  const handleSelectPreset = (preset: TimerPreset) => {
    setIsRunning(false);
    setSelectedPreset(preset);
    setSecondsLeft(preset.minutes * 60);
    setBannerMessage(null);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(selectedPreset.minutes * 60);
    setBannerMessage(null);
  };

  const handleCompleteNow = () => {
    setIsRunning(false);
    const elapsedMinutes = Math.max(
      1,
      Math.round((totalSeconds - secondsLeft) / 60) || selectedPreset.minutes
    );
    recordFocusSession(elapsedMinutes, effectiveTaskId);
    setSecondsLeft(selectedPreset.minutes * 60);
    setBannerMessage(
      `Session saved! +${elapsedMinutes} min added to your focus stats.`
    );
  };

  const minutesDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secondsDisplay = String(secondsLeft % 60).padStart(2, '0');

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
              POMODORO & DEEP WORK
            </Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Focus Studio
            </Text>
          </View>

          {bannerMessage && (
            <View
              style={[
                styles.banner,
                {
                  backgroundColor: colors.successSoft,
                  borderColor: colors.success,
                },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={colors.success}
              />
              <Text style={[styles.bannerText, { color: colors.success }]}>
                {bannerMessage}
              </Text>
            </View>
          )}

          {/* Mode Presets */}
          <View style={styles.presetsGrid}>
            {PRESETS.map((preset) => {
              const active = selectedPreset.key === preset.key;
              return (
                <Pressable
                  key={preset.key}
                  onPress={() => handleSelectPreset(preset)}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: active ? preset.accent : colors.surface,
                      borderColor: active ? preset.accent : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={preset.icon as keyof typeof Ionicons.glyphMap}
                    size={15}
                    color={active ? '#FFFFFF' : preset.accent}
                  />
                  <Text
                    style={[
                      styles.presetChipText,
                      { color: active ? '#FFFFFF' : colors.textPrimary },
                    ]}
                  >
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Timer Display Card */}
          <View
            style={[
              styles.timerCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.timerRing,
                {
                  borderColor: isRunning
                    ? selectedPreset.accent
                    : colors.border,
                  backgroundColor: colors.surfaceMuted,
                },
              ]}
            >
              <Text
                style={[styles.modeBadgeText, { color: selectedPreset.accent }]}
              >
                {isRunning ? 'FOCUSING NOW' : selectedPreset.label.toUpperCase()}
              </Text>
              <Text
                style={[styles.timerDigits, { color: colors.textPrimary }]}
              >
                {minutesDisplay}:{secondsDisplay}
              </Text>
              <Text
                style={[styles.progressSubtext, { color: colors.textMuted }]}
              >
                {progressPercent}% completed
              </Text>
            </View>

            {/* Controls */}
            <View style={styles.controlsRow}>
              <Pressable
                onPress={handleReset}
                style={[
                  styles.secondaryControlBtn,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="refresh-outline"
                  size={20}
                  color={colors.textPrimary}
                />
                <Text
                  style={[
                    styles.secondaryControlText,
                    { color: colors.textPrimary },
                  ]}
                >
                  Reset
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setBannerMessage(null);
                  setIsRunning((prev) => !prev);
                }}
                style={[
                  styles.primaryControlBtn,
                  { backgroundColor: selectedPreset.accent },
                ]}
              >
                <Ionicons
                  name={isRunning ? 'pause' : 'play'}
                  size={22}
                  color="#FFFFFF"
                />
                <Text style={styles.primaryControlText}>
                  {isRunning ? 'Pause' : 'Start Focus'}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleCompleteNow}
                style={[
                  styles.secondaryControlBtn,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="checkmark-done-outline"
                  size={20}
                  color={colors.success}
                />
                <Text
                  style={[
                    styles.secondaryControlText,
                    { color: colors.success },
                  ]}
                >
                  Log
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Linked Task Selector */}
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <Ionicons
                name="link-outline"
                size={18}
                color={colors.primary}
              />
              <Text
                style={[styles.sectionTitle, { color: colors.textPrimary }]}
              >
                Focus Target Task
              </Text>
            </View>

            {linkedTask ? (
              <View
                style={[
                  styles.selectedTaskBanner,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primaryBorder,
                  },
                ]}
              >
                <View style={styles.selectedTaskInfo}>
                  <Text
                    style={[
                      styles.selectedTaskLabel,
                      { color: colors.primary },
                    ]}
                  >
                    ACTIVE TARGET ({linkedTask.focusMinutes ?? 0}m logged)
                  </Text>
                  <Text
                    style={[
                      styles.selectedTaskTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {linkedTask.title}
                  </Text>
                </View>
                {!linkedTask.completed && (
                  <Pressable
                    onPress={() => toggleTodo(linkedTask.id)}
                    style={[
                      styles.markDoneSmallBtn,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                    <Text style={styles.markDoneSmallText}>Done</Text>
                  </Pressable>
                )}
              </View>
            ) : (
              <Text
                style={[styles.helperText, { color: colors.textSecondary }]}
              >
                Select an active task below to track time spent on it:
              </Text>
            )}

            <View style={styles.taskSelectList}>
              {activeTodos.slice(0, 5).map((item) => {
                const selected = item.id === effectiveTaskId;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setSelectedTaskId(item.id)}
                    style={[
                      styles.taskOptionRow,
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
                      name={
                        selected ? 'radio-button-on' : 'radio-button-off'
                      }
                      size={18}
                      color={selected ? colors.primary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.taskOptionTitle,
                        { color: colors.textPrimary },
                      ]}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    {(item.focusMinutes ?? 0) > 0 && (
                      <Text
                        style={[
                          styles.taskOptionTime,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {item.focusMinutes}m
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Lifetime Focus Stats */}
          <View style={styles.statsRow}>
            <View
              style={[
                styles.statBox,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons name="flame" size={22} color="#F59E0B" />
              <Text
                style={[styles.statNumber, { color: colors.textPrimary }]}
              >
                {preferences.totalFocusMinutes}m
              </Text>
              <Text
                style={[styles.statCaption, { color: colors.textSecondary }]}
              >
                Total Focus Time
              </Text>
            </View>

            <View
              style={[
                styles.statBox,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons name="trophy" size={22} color={colors.primary} />
              <Text
                style={[styles.statNumber, { color: colors.textPrimary }]}
              >
                {preferences.completedFocusSessions}
              </Text>
              <Text
                style={[styles.statCaption, { color: colors.textSecondary }]}
              >
                Sessions Completed
              </Text>
            </View>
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
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  presetChip: {
    flex: 1,
    minWidth: '46%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  presetChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  timerCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  timerRing: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  modeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 6,
  },
  timerDigits: {
    fontSize: 52,
    fontWeight: '800',
    letterSpacing: 1,
  },
  progressSubtext: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  primaryControlBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
  },
  primaryControlText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryControlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  secondaryControlText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  selectedTaskBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    gap: 10,
  },
  selectedTaskInfo: {
    flex: 1,
  },
  selectedTaskLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  selectedTaskTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  markDoneSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  markDoneSmallText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  helperText: {
    fontSize: 13,
    marginBottom: 10,
  },
  taskSelectList: {
    gap: 8,
  },
  taskOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  taskOptionTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  taskOptionTime: {
    fontSize: 12,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 4,
  },
  statCaption: {
    fontSize: 12,
    fontWeight: '600',
  },
});

