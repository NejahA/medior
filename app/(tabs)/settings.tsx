import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { exportAllData, getDataSummary, importData } from '../utils/dataExport';
import { clearMoodEntries } from '../utils/moodtracker';
import { useTheme } from "./contexts/ThemeContext";

const SETTINGS_KEY = '@meditation_settings';

interface Settings {
  notificationsEnabled: boolean;
  reminderTime: string;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  autoPlayNext: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  notificationsEnabled: true,
  reminderTime: '09:00',
  soundEnabled: true,
  vibrationEnabled: true,
  autoPlayNext: false,
};

export default function SettingsScreen() {
  const { colors, theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState({ totalMinutes: 0, streak: 0, sessions: 0 });
  const [dataSummary, setDataSummary] = useState<Awaited<ReturnType<typeof getDataSummary>> | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadSettings();
      loadStats();
      getDataSummary().then(setDataSummary);
    }, [])
  );

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_KEY);
      if (saved) setSettings(JSON.parse(saved));
    } catch (e) { console.error(e); }
  };

  const loadStats = async () => {
    try {
      const [streakStr, totalStr] = await Promise.all([
        AsyncStorage.getItem('@meditation_streak'),
        AsyncStorage.getItem('@total_minutes'),
      ]);
      const allKeys = await AsyncStorage.getAllKeys();
      setStats({
        streak: parseInt(streakStr || '0'),
        totalMinutes: parseInt(totalStr || '0'),
        sessions: allKeys.filter(k => k.startsWith('@session_progress_')).length,
      });
    } catch (e) { console.error(e); }
  };

  const updateSetting = async (key: keyof Settings, value: any) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
  };

  const handleResetProgress = () => {
    Alert.alert(
      'Reset All Progress',
      'This will permanently delete all meditation progress, achievements, and mood entries. Cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset', style: 'destructive',
          handler: async () => {
            const keys = await AsyncStorage.getAllKeys();
            await AsyncStorage.multiRemove(
              keys.filter(k =>
                k.startsWith('@meditation_') || k.startsWith('@session_') ||
                k.startsWith('@total_') || k.startsWith('@last_') ||
                k === '@mood_entries'
              )
            );
            await clearMoodEntries();
            Alert.alert('Done', 'All progress has been reset.');
            loadStats();
          },
        },
      ]
    );
  };

  const handleExport = async () => {
    const uri = await exportAllData();
    if (!uri) Alert.alert('Error', 'Export failed. Please try again.');
  };

  const handleImport = async () => {
    Alert.alert(
      'Import Data',
      'Importing will overwrite your current data with the backup. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Import',
          handler: async () => {
            const ok = await importData();
            if (ok) {
              Alert.alert('Success', 'Data imported successfully!');
              loadStats();
              getDataSummary().then(setDataSummary);
            } else {
              Alert.alert('Error', 'Import failed or was cancelled.');
            }
          },
        },
      ]
    );
  };

  // ── reusable row ─────────────────────────────────────────
  const SettingRow = ({
    icon, label, value, rightElement, onPress, isLast
  }: {
    icon: string; label: string; value?: string;
    rightElement?: React.ReactNode; onPress?: () => void;
    isLast?: boolean;
  }) => (
    <TouchableOpacity
      className={`flex-row items-center justify-between py-4 px-4 ${!isLast ? 'border-b border-gray-100 dark:border-gray-800' : ''}`}
      onPress={onPress}
      disabled={!onPress && !rightElement}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View className="flex-row items-center flex-1">
        <View className="w-8 h-8 rounded-full bg-primary/10 items-center justify-center mr-3">
          <Ionicons name={icon as any} size={18} color={colors.primary} />
        </View>
        <Text className="text-base font-medium text-text-primary dark:text-gray-100">{label}</Text>
      </View>
      {rightElement ?? (
        <View className="flex-row items-center">
          {value && <Text className="text-sm text-text-secondary mr-2">{value}</Text>}
          {onPress && <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />}
        </View>
      )}
    </TouchableOpacity>
  );

  // ── section wrapper ──────────────────────────────────────
  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View className="mb-6">
      <Text className="text-xs font-bold mb-3 px-4 uppercase tracking-wider text-text-secondary">{title}</Text>
      <View className="bg-card-light dark:bg-card-dark rounded-2xl mx-4 shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        {children}
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View className="px-6 py-8">
            <Text className="text-3xl font-bold text-text-primary dark:text-gray-50">Settings</Text>
            <Text className="text-base text-text-secondary mt-1">Manage your preferences</Text>
          </View>

          {/* Stats banner */}
          <View className="px-4 mb-8">
            <View className="bg-primary rounded-3xl p-6 shadow-md shadow-primary/20">
              <View className="flex-row justify-between">
                <View className="items-center flex-1">
                  <Ionicons name="flame" size={24} color="white" style={{ opacity: 0.9, marginBottom: 4 }} />
                  <Text className="text-2xl font-bold text-white">{stats.streak}</Text>
                  <Text className="text-xs text-white/80 font-medium uppercase tracking-wide">Day Streak</Text>
                </View>
                <View className="w-[1px] bg-white/20 h-full mx-2" />
                <View className="items-center flex-1">
                  <Ionicons name="time" size={24} color="white" style={{ opacity: 0.9, marginBottom: 4 }} />
                  <Text className="text-2xl font-bold text-white">{Math.floor(stats.totalMinutes / 60)}</Text>
                  <Text className="text-xs text-white/80 font-medium uppercase tracking-wide">Total Hours</Text>
                </View>
                <View className="w-[1px] bg-white/20 h-full mx-2" />
                <View className="items-center flex-1">
                  <Ionicons name="leaf" size={24} color="white" style={{ opacity: 0.9, marginBottom: 4 }} />
                  <Text className="text-2xl font-bold text-white">{stats.sessions}</Text>
                  <Text className="text-xs text-white/80 font-medium uppercase tracking-wide">Sessions</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Appearance — theme picker */}
          <Section title="Appearance">
            <View className="flex-row p-2 gap-2 bg-gray-50 dark:bg-gray-900/50">
              {(['light', 'dark', 'auto'] as const).map(t => {
                const active = theme === t;
                const label = t === 'auto' ? 'Auto' : t === 'light' ? 'Light' : 'Dark';
                const icon = t === 'auto' ? 'contrast' : t === 'light' ? 'sunny' : 'moon';
                return (
                  <TouchableOpacity
                    key={t}
                    className={`flex-1 rounded-xl py-3 items-center flex-row justify-center gap-2 ${active ? 'bg-white dark:bg-slate-700 shadow-sm' : ''}`}
                    onPress={() => setTheme(t)}
                  >
                    <Ionicons
                      name={icon as any}
                      size={20}
                      color={active ? colors.primary : colors.textSecondary}
                    />
                    <Text className={`text-sm font-medium ${active ? 'text-primary' : 'text-text-secondary'}`}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Section>

          {/* Notifications */}
          <Section title="Notifications">
            <SettingRow
              icon="notifications-outline" label="Daily Reminders"
              rightElement={
                <Switch
                  value={settings.notificationsEnabled}
                  onValueChange={v => updateSetting('notificationsEnabled', v)}
                  trackColor={{ false: colors.border, true: colors.primaryLight }}
                  thumbColor={settings.notificationsEnabled ? colors.primary : '#f4f3f4'}
                />
              }
            />
            {settings.notificationsEnabled && (
              <SettingRow
                icon="time-outline" label="Reminder Time" value={settings.reminderTime}
                onPress={() => Alert.alert('Coming Soon', 'Time picker will be available soon.')}
                isLast
              />
            )}
          </Section>

          {/* Audio */}
          <Section title="Audio & Playback">
            <SettingRow
              icon="volume-high-outline" label="Sound Enabled"
              rightElement={
                <Switch
                  value={settings.soundEnabled}
                  onValueChange={v => updateSetting('soundEnabled', v)}
                  trackColor={{ false: colors.border, true: colors.primaryLight }}
                  thumbColor={settings.soundEnabled ? colors.primary : '#f4f3f4'}
                />
              }
            />
            <SettingRow
              icon="phone-portrait-outline" label="Vibration"
              rightElement={
                <Switch
                  value={settings.vibrationEnabled}
                  onValueChange={v => updateSetting('vibrationEnabled', v)}
                  trackColor={{ false: colors.border, true: colors.primaryLight }}
                  thumbColor={settings.vibrationEnabled ? colors.primary : '#f4f3f4'}
                />
              }
            />
            <SettingRow
              icon="play-skip-forward-outline" label="Auto-play Next"
              isLast
              rightElement={
                <Switch
                  value={settings.autoPlayNext}
                  onValueChange={v => updateSetting('autoPlayNext', v)}
                  trackColor={{ false: colors.border, true: colors.primaryLight }}
                  thumbColor={settings.autoPlayNext ? colors.primary : '#f4f3f4'}
                />
              }
            />
          </Section>

          {/* Data & Backup */}
          {/* <Section title="Data & Backup">
            {dataSummary && (
              <View className="px-4 py-3 bg-blue-50 dark:bg-blue-900/10 border-b border-blue-100 dark:border-blue-900/20">
                <Text className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                  {dataSummary.totalSessions} sessions · {dataSummary.totalMinutes} min · {dataSummary.achievementsUnlocked} achievements
                </Text>
              </View>
            )}
            <SettingRow icon="cloud-upload-outline" label="Export Data" value="Backup" onPress={handleExport} />
            <SettingRow icon="cloud-download-outline" label="Import Data" value="Restore" onPress={handleImport} isLast />
          </Section> */}

          {/* About */}
          <Section title="About">
            <SettingRow icon="information-circle-outline" label="App Version" value="1.0.0" />
            <SettingRow icon="document-text-outline" label="Privacy Policy" onPress={() => Alert.alert('Privacy Policy', 'Opens here.')} />
            <SettingRow icon="shield-checkmark-outline" label="Terms of Service" onPress={() => Alert.alert('Terms', 'Opens here.')} isLast />
          </Section>

          {/* Danger zone */}
          <View className="px-4 pb-6">
            <TouchableOpacity
              className="flex-row items-center justify-center p-4 rounded-2xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20"
              onPress={handleResetProgress}
            >
              <Ionicons name="trash-outline" size={20} color={colors.error} />
              <Text className="ml-2 font-semibold text-red-600 dark:text-red-400">Reset All Progress</Text>
            </TouchableOpacity>
          </View>

          <Text className="text-center text-xs text-text-secondary/50 pb-6">
            Made with 💜 for your mindfulness journey
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
