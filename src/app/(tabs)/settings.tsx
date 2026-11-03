import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTodos } from '../../context/TodoContext';
import { ThemeMode } from '../../types/todo';
import { ResponsiveContainer } from '../../components/ResponsiveContainer';

const GOAL_OPTIONS = [3, 5, 8, 10];
const THEME_OPTIONS: { key: ThemeMode; label: string; icon: string }[] = [
  { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { key: 'light', label: 'Light', icon: 'sunny-outline' },
  { key: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export default function SettingsScreen() {
  const {
    todos,
    preferences,
    colors,
    updatePreferences,
    clearCompleted,
    resetSampleData,
    importBackupJson,
    stats,
  } = useTodos();

  const [nameInput, setNameInput] = useState(preferences.userName);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [backupModalVisible, setBackupModalVisible] = useState(false);
  const [backupText, setBackupText] = useState('');

  const handleSaveName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    updatePreferences({ userName: trimmed });
    setStatusMessage('Profile name updated!');
  };

  const handleOpenBackup = () => {
    setBackupText(JSON.stringify(todos, null, 2));
    setBackupModalVisible(true);
  };

  const handleImportBackup = () => {
    const ok = importBackupJson(backupText);
    if (ok) {
      setBackupModalVisible(false);
      setStatusMessage('Backup restored successfully!');
    } else {
      setStatusMessage('Invalid backup JSON format.');
    }
  };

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
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              PREFERENCES & DATA
            </Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Settings
            </Text>
          </View>

          {statusMessage && (
            <View
              style={[
                styles.statusBanner,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.primaryBorder,
                },
              ]}
            >
              <Ionicons
                name="information-circle"
                size={18}
                color={colors.primary}
              />
              <Text
                style={[styles.statusBannerText, { color: colors.primary }]}
              >
                {statusMessage}
              </Text>
              <Pressable onPress={() => setStatusMessage(null)} hitSlop={8}>
                <Ionicons name="close" size={16} color={colors.primary} />
              </Pressable>
            </View>
          )}

          {/* Appearance / Theme */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <Ionicons
                name="color-palette-outline"
                size={19}
                color={colors.primary}
              />
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                Appearance & Theme
              </Text>
            </View>

            <View style={styles.themeRow}>
              {THEME_OPTIONS.map((opt) => {
                const selected = preferences.themeMode === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => updatePreferences({ themeMode: opt.key })}
                    style={[
                      styles.themeChip,
                      {
                        backgroundColor: selected
                          ? colors.primary
                          : colors.surfaceMuted,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={opt.icon as keyof typeof Ionicons.glyphMap}
                      size={16}
                      color={selected ? '#FFFFFF' : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.themeChipText,
                        { color: selected ? '#FFFFFF' : colors.textPrimary },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Profile & Daily Goal */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <Ionicons
                name="person-circle-outline"
                size={20}
                color={colors.primary}
              />
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                Profile & Daily Goal
              </Text>
            </View>

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Your Display Name
            </Text>
            <View style={styles.nameRow}>
              <TextInput
                style={[
                  styles.nameInput,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                value={nameInput}
                onChangeText={setNameInput}
                placeholder="Enter your name"
                placeholderTextColor={colors.textMuted}
              />
              <Pressable
                onPress={handleSaveName}
                style={[
                  styles.saveNameBtn,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Text style={styles.saveNameBtnText}>Save</Text>
              </Pressable>
            </View>

            <Text
              style={[
                styles.fieldLabel,
                { color: colors.textSecondary, marginTop: 16 },
              ]}
            >
              Daily Task Target (Tasks per day)
            </Text>
            <View style={styles.goalRow}>
              {GOAL_OPTIONS.map((goal) => {
                const selected = preferences.dailyGoal === goal;
                return (
                  <Pressable
                    key={goal}
                    onPress={() => updatePreferences({ dailyGoal: goal })}
                    style={[
                      styles.goalPill,
                      {
                        backgroundColor: selected
                          ? colors.primary
                          : colors.surfaceMuted,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.goalPillText,
                        { color: selected ? '#FFFFFF' : colors.textPrimary },
                      ]}
                    >
                      {goal} Tasks
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Data & Backup Management */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <Ionicons
                name="server-outline"
                size={19}
                color={colors.primary}
              />
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                Data & Offline Storage
              </Text>
            </View>

            <Pressable
              onPress={handleOpenBackup}
              style={[
                styles.actionRow,
                { borderBottomColor: colors.borderSubtle },
              ]}
            >
              <View style={styles.actionRowLeft}>
                <Ionicons
                  name="code-working-outline"
                  size={20}
                  color={colors.primary}
                />
                <View>
                  <Text
                    style={[
                      styles.actionRowTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Export / Restore JSON Backup
                  </Text>
                  <Text
                    style={[
                      styles.actionRowSub,
                      { color: colors.textSecondary },
                    ]}
                  >
                    View or import your raw task data ({todos.length} tasks)
                  </Text>
                </View>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                resetSampleData();
                setStatusMessage('Sample tasks restored!');
              }}
              style={[
                styles.actionRow,
                { borderBottomColor: colors.borderSubtle },
              ]}
            >
              <View style={styles.actionRowLeft}>
                <Ionicons
                  name="refresh-circle-outline"
                  size={20}
                  color={colors.warning}
                />
                <View>
                  <Text
                    style={[
                      styles.actionRowTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Reset to Starter Demo Tasks
                  </Text>
                  <Text
                    style={[
                      styles.actionRowSub,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Reload sample tasks with subtasks & due dates
                  </Text>
                </View>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                clearCompleted();
                setStatusMessage('Cleared all completed tasks.');
              }}
              style={styles.actionRowLast}
            >
              <View style={styles.actionRowLeft}>
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color={colors.danger}
                />
                <View>
                  <Text
                    style={[styles.actionRowTitle, { color: colors.danger }]}
                  >
                    Clear Completed Tasks ({stats.completed})
                  </Text>
                  <Text
                    style={[
                      styles.actionRowSub,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Remove finished tasks from device storage
                  </Text>
                </View>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </Pressable>
          </View>

          {/* Google Play & Privacy Info Card */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <Ionicons
                name="shield-checkmark-outline"
                size={19}
                color={colors.success}
              />
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                About & Privacy Guarantee
              </Text>
            </View>
            <Text style={[styles.aboutText, { color: colors.textSecondary }]}>
              TaskFlow Pro is an offline-first mobile productivity application.
              100% of your tasks, notes, subtasks, and focus sessions are stored
              privately on your device with zero third-party analytics or data
              collection.
            </Text>
            <View
              style={[
                styles.metaFooter,
                { borderTopColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.metaLabel, { color: colors.textMuted }]}>
                Version 1.0.0 (Play Store Ready)
              </Text>
              <Text style={[styles.metaLabel, { color: colors.textMuted }]}>
                com.taskflow.todoapp
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Backup Export/Import Modal */}
        <Modal
          visible={backupModalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setBackupModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalSheet,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text
                  style={[styles.modalTitle, { color: colors.textPrimary }]}
                >
                  Task Data Backup (JSON)
                </Text>
                <Pressable onPress={() => setBackupModalVisible(false)}>
                  <Ionicons
                    name="close-circle"
                    size={26}
                    color={colors.textMuted}
                  />
                </Pressable>
              </View>
              <Text
                style={[styles.modalSub, { color: colors.textSecondary }]}
              >
                Copy the JSON below to back up your tasks, or paste backup JSON
                and tap Restore:
              </Text>
              <TextInput
                style={[
                  styles.backupInput,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                value={backupText}
                onChangeText={setBackupText}
                multiline
                textAlignVertical="top"
              />
              <Pressable
                onPress={handleImportBackup}
                style={[
                  styles.restoreBtn,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Ionicons
                  name="cloud-upload-outline"
                  size={18}
                  color="#FFFFFF"
                />
                <Text style={styles.restoreBtnText}>Restore from JSON</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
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
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  statusBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  themeChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 8,
  },
  nameInput: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  saveNameBtn: {
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveNameBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  goalRow: {
    flexDirection: 'row',
    gap: 8,
  },
  goalPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  goalPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  actionRowLast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
  },
  actionRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  actionRowTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  actionRowSub: {
    fontSize: 12,
    marginTop: 2,
  },
  aboutText: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 14,
  },
  metaFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  metaLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 560,
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  modalSub: {
    fontSize: 13,
    marginBottom: 12,
  },
  backupInput: {
    height: 220,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 14,
  },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  restoreBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

