import React, { useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useAnimatedValue,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useTodos } from '../../context/TodoContext';

interface TimerPreset {
  key: string;
  label: string;
  minutes: number;
}

const PRESETS: TimerPreset[] = [
  { key: 'pomodoro', label: '25m', minutes: 25 },
  { key: 'deep', label: '45m', minutes: 45 },
  { key: 'short', label: '5m Break', minutes: 5 },
  { key: 'long', label: '15m Rest', minutes: 15 },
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

  // Subtle breathing animation when timer is running
  const pulseAnim = useAnimatedValue(1);

  useEffect(() => {
    if (!isRunning) {
      pulseAnim.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.03,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isRunning, pulseAnim]);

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
            `Completed ${selectedPreset.minutes}m focus session`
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
    setBannerMessage(`Saved +${elapsedMinutes}m to focus log`);
  };

  const minutesDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secondsDisplay = String(secondsLeft % 60).padStart(2, '0');

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Clean Native Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Focus
          </Text>
          <View
            style={[
              styles.totalPill,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Ionicons name="flame" size={14} color={colors.accent} />
            <Text
              style={[styles.totalPillText, { color: colors.textPrimary }]}
            >
              {preferences.totalFocusMinutes}m total
            </Text>
          </View>
        </View>

        {bannerMessage && (
          <View
            style={[
              styles.banner,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.primaryBorder,
              },
            ]}
          >
            <Ionicons
              name="checkmark-circle"
              size={17}
              color={colors.accent}
            />
            <Text style={[styles.bannerText, { color: colors.textPrimary }]}>
              {bannerMessage}
            </Text>
          </View>
        )}

        {/* Segmented Mode Presets */}
        <View
          style={[
            styles.segmentedTrack,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          {PRESETS.map((preset) => {
            const active = selectedPreset.key === preset.key;
            return (
              <Pressable
                key={preset.key}
                onPress={() => handleSelectPreset(preset)}
                style={[
                  styles.segmentBtn,
                  active && { backgroundColor: colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.segmentBtnText,
                    {
                      color: active ? '#FFFFFF' : colors.textSecondary,
                      fontWeight: active ? '700' : '600',
                    },
                  ]}
                >
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Timer Card */}
        <View
          style={[
            styles.timerCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.timerRing,
              {
                borderColor: isRunning ? colors.accent : colors.border,
                backgroundColor: colors.background,
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: isRunning ? colors.accent : colors.textMuted },
              ]}
            >
              {isRunning ? 'Running' : 'Ready'}
            </Text>
            <Text style={[styles.timerDigits, { color: colors.textPrimary }]}>
              {minutesDisplay}:{secondsDisplay}
            </Text>
            <Text
              style={[styles.progressSubtext, { color: colors.textSecondary }]}
            >
              {progressPercent}% elapsed
            </Text>
          </Animated.View>

          <View style={styles.controlsRow}>
            <Pressable
              onPress={handleReset}
              style={[
                styles.iconActionBtn,
                {
                  backgroundColor: colors.surfaceMuted,
                },
              ]}
            >
              <Ionicons
                name="refresh-outline"
                size={20}
                color={colors.textPrimary}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                setBannerMessage(null);
                setIsRunning((prev) => !prev);
              }}
              style={[
                styles.primaryControlBtn,
                { backgroundColor: colors.primary },
              ]}
            >
              <Ionicons
                name={isRunning ? 'pause' : 'play'}
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.primaryControlText}>
                {isRunning ? 'Pause' : 'Start Timer'}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleCompleteNow}
              style={[
                styles.iconActionBtn,
                {
                  backgroundColor: colors.surfaceMuted,
                },
              ]}
              accessibilityLabel="Save focus time now"
            >
              <Ionicons
                name="checkmark"
                size={20}
                color={colors.accent}
              />
            </Pressable>
          </View>
        </View>

        {/* Active Task Target */}
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Working on
          </Text>

          {linkedTask ? (
            <View
              style={[
                styles.selectedTaskRow,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <View style={styles.selectedTaskInfo}>
                <Text
                  style={[
                    styles.selectedTaskTitle,
                    { color: colors.textPrimary },
                  ]}
                  numberOfLines={1}
                >
                  {linkedTask.title}
                </Text>
                <Text
                  style={[
                    styles.selectedTaskSub,
                    { color: colors.textSecondary },
                  ]}
                >
                  {linkedTask.focusMinutes ?? 0}m focused so far
                </Text>
              </View>
              {!linkedTask.completed && (
                <Pressable
                  onPress={() => toggleTodo(linkedTask.id)}
                  style={[
                    styles.doneSmallBtn,
                    { backgroundColor: colors.accent },
                  ]}
                >
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                  <Text style={styles.doneSmallText}>Complete</Text>
                </Pressable>
              )}
            </View>
          ) : null}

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
                        : 'transparent',
                    },
                  ]}
                >
                  <Ionicons
                    name={
                      selected ? 'checkmark-circle' : 'ellipse-outline'
                    }
                    size={18}
                    color={selected ? colors.accent : colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.taskOptionTitle,
                      {
                        color: colors.textPrimary,
                        fontWeight: selected ? '700' : '500',
                      },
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
      </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  totalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  totalPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  segmentedTrack: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    marginBottom: 14,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 9,
  },
  segmentBtnText: {
    fontSize: 13,
  },
  timerCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    marginBottom: 14,
  },
  timerRing: {
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  timerDigits: {
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -1,
  },
  progressSubtext: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  primaryControlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 14,
  },
  primaryControlText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  iconActionBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  selectedTaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    gap: 10,
  },
  selectedTaskInfo: {
    flex: 1,
  },
  selectedTaskTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  selectedTaskSub: {
    fontSize: 12,
    marginTop: 2,
  },
  doneSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },
  doneSmallText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  taskSelectList: {
    gap: 4,
  },
  taskOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 10,
  },
  taskOptionTitle: {
    flex: 1,
    fontSize: 14,
  },
  taskOptionTime: {
    fontSize: 12,
    fontWeight: '600',
  },
});
