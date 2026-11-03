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

const GOAL_OPTIONS = [3, 5, 8, 10];
const THEME_OPTIONS: { key: ThemeMode; label: string }[] = [
  { key: 'system', label: 'System' },
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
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
    setStatusMessage('Display name saved');
  };

  const handleOpenBackup = () => {
    setBackupText(JSON.stringify(todos, null, 2));
    setBackupModalVisible(true);
  };

  const handleImportBackup = () => {
    const ok = importBackupJson(backupText);
    if (ok) {
      setBackupModalVisible(false);
      setStatusMessage('Backup restored');
    } else {
      setStatusMessage('Invalid backup JSON');
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Clean Native Header */}
        <View style={styles.header}>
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
              name="checkmark-circle"
              size={17}
              color={colors.accent}
            />
            <Text
              style={[styles.statusBannerText, { color: colors.textPrimary }]}
            >
              {statusMessage}
            </Text>
            <Pressable onPress={() => setStatusMessage(null)} hitSlop={8}>
              <Ionicons name="close" size={16} color={colors.textMuted} />
            </Pressable>
          </View>
        )}

        {/* Section: Appearance */}
        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>
          Appearance
        </Text>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <View
            style={[
              styles.segmentedTrack,
              { backgroundColor: colors.background },
            ]}
          >
            {THEME_OPTIONS.map((opt) => {
              const selected = preferences.themeMode === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => updatePreferences({ themeMode: opt.key })}
                  style={[
                    styles.segmentBtn,
                    selected && { backgroundColor: colors.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentBtnText,
                      {
                        color: selected ? '#FFFFFF' : colors.textSecondary,
                        fontWeight: selected ? '700' : '600',
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Section: Profile & Goals */}
        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>
          Profile & Daily Target
        </Text>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Name
          </Text>
          <View style={styles.nameRow}>
            <TextInput
              style={[
                styles.nameInput,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.borderSubtle,
                  color: colors.textPrimary,
                },
              ]}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Your name"
              placeholderTextColor={colors.textMuted}
            />
            <Pressable
              onPress={handleSaveName}
              style={[styles.saveNameBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.saveNameBtnText}>Save</Text>
            </Pressable>
          </View>

          <Text
            style={[
              styles.fieldLabel,
              { color: colors.textSecondary, marginTop: 14 },
            ]}
          >
            Daily Goal (tasks per day)
          </Text>
          <View
            style={[
              styles.segmentedTrack,
              { backgroundColor: colors.background },
            ]}
          >
            {GOAL_OPTIONS.map((goal) => {
              const selected = preferences.dailyGoal === goal;
              return (
                <Pressable
                  key={goal}
                  onPress={() => updatePreferences({ dailyGoal: goal })}
                  style={[
                    styles.segmentBtn,
                    selected && { backgroundColor: colors.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentBtnText,
                      {
                        color: selected ? '#FFFFFF' : colors.textSecondary,
                        fontWeight: selected ? '700' : '600',
                      },
                    ]}
                  >
                    {goal}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Section: Data */}
        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>
          Storage & Backup
        </Text>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderSubtle,
              paddingVertical: 6,
            },
          ]}
        >
          <Pressable
            onPress={handleOpenBackup}
            style={[
              styles.actionRow,
              { borderBottomColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.actionRowTitle, { color: colors.textPrimary }]}>
              Export or Restore Backup
            </Text>
            <Ionicons
              name="chevron-forward"
              size={17}
              color={colors.textMuted}
            />
          </Pressable>

          <Pressable
            onPress={() => {
              resetSampleData();
              setStatusMessage('Demo tasks restored');
            }}
            style={[
              styles.actionRow,
              { borderBottomColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.actionRowTitle, { color: colors.textPrimary }]}>
              Restore Sample Tasks
            </Text>
            <Ionicons
              name="chevron-forward"
              size={17}
              color={colors.textMuted}
            />
          </Pressable>

          <Pressable
            onPress={() => {
              clearCompleted();
              setStatusMessage('Cleared completed tasks');
            }}
            style={styles.actionRowLast}
          >
            <Text style={[styles.actionRowTitle, { color: colors.danger }]}>
              Clear Completed ({stats.completed})
            </Text>
            <Ionicons
              name="trash-outline"
              size={17}
              color={colors.danger}
            />
          </Pressable>
        </View>

        <Text style={[styles.footerNote, { color: colors.textMuted }]}>
          Version 1.0.0 · Offline storage enabled
        </Text>
      </ScrollView>

      {/* Backup Export/Import Modal */}
      <Modal
        visible={backupModalVisible}
        animationType="fade"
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
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Data Backup (JSON)
              </Text>
              <Pressable onPress={() => setBackupModalVisible(false)}>
                <Ionicons
                  name="close-circle"
                  size={24}
                  color={colors.textMuted}
                />
              </Pressable>
            </View>
            <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
              Copy this JSON to back up your tasks, or paste a backup below to
              restore:
            </Text>
            <TextInput
              style={[
                styles.backupInput,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.borderSubtle,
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
              style={[styles.restoreBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.restoreBtnText}>Restore Backup</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    paddingTop: 10,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 6,
  },
  statusBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 6,
    marginLeft: 4,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  segmentedTrack: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
  },
  segmentBtnText: {
    fontSize: 13,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 8,
  },
  nameInput: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 14,
  },
  saveNameBtn: {
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveNameBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  actionRowLast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
  },
  actionRowTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  footerNote: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(9, 9, 11, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  modalSub: {
    fontSize: 13,
    marginBottom: 12,
  },
  backupInput: {
    height: 200,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 12,
  },
  restoreBtn: {
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  restoreBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
