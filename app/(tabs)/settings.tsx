import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useTheme } from "../(tabs)/contexts/ThemeContext";
import { clearMoodEntries } from "../utils/moodtracker";
import {
  registerForLocalNotificationsAsync,
  syncNotificationsWithSettings,
} from "../utils/notifications"; // ← updated import

const SETTINGS_KEY = "@meditation_settings";

interface Settings {
  notificationsEnabled: boolean;
  reminderTime: string; // "HH:mm"
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  autoPlayNext: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  notificationsEnabled: true,
  reminderTime: "09:00",
  soundEnabled: true,
  vibrationEnabled: true,
  autoPlayNext: false,
};

export default function SettingsScreen() {
  const router = useRouter();
  const { theme, setTheme, colors } = useTheme();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState({
    totalMinutes: 0,
    streak: 0,
    sessions: 0,
  });

  useFocusEffect(
    useCallback(() => {
      loadSettings();
      loadStats();
      setupNotifications();
    }, []),
  );

  const setupNotifications = async () => {
    const granted = await registerForLocalNotificationsAsync();
    if (!granted) {
      // Optional: show one-time alert explaining limited functionality
      return;
    }

    // Sync current settings → schedule / cancel reminder as needed
    syncNotificationsWithSettings(
      settings.notificationsEnabled,
      settings.reminderTime,
    );
  };

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setSettings(parsed);

        // Immediately sync notifications when settings are loaded
        await syncNotificationsWithSettings(
          parsed.notificationsEnabled,
          parsed.reminderTime,
        );
      } else {
        // First time → apply default
        await syncNotificationsWithSettings(
          DEFAULT_SETTINGS.notificationsEnabled,
          DEFAULT_SETTINGS.reminderTime,
        );
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    }
  };

  const loadStats = async () => {
    try {
      const [streakStr, totalStr] = await Promise.all([
        AsyncStorage.getItem("@meditation_streak"),
        AsyncStorage.getItem("@total_minutes"),
      ]);

      setStats({
        streak: streakStr ? parseInt(streakStr, 10) : 0,
        totalMinutes: totalStr ? parseInt(totalStr, 10) : 0,
        sessions: 0, // calculate from session history if needed
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const updateSetting = async <K extends keyof Settings>(
    key: K,
    value: Settings[K],
  ) => {
    try {
      const updated = { ...settings, [key]: value };
      setSettings(updated);
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));

      // Handle notification changes
      if (key === "notificationsEnabled" || key === "reminderTime") {
        await syncNotificationsWithSettings(
          updated.notificationsEnabled,
          updated.reminderTime,
        );
      }
    } catch (error) {
      console.error("Error updating setting:", error);
    }
  };

  const handleResetProgress = () => {
    Alert.alert(
      "Reset All Progress",
      "Are you sure you want to reset all your meditation progress? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            try {
              await Promise.all([
                AsyncStorage.removeItem("@meditation_streak"),
                AsyncStorage.removeItem("@last_meditation_date"),
                AsyncStorage.removeItem("@total_minutes"),
                AsyncStorage.removeItem("@meditation_achievements"),
                clearMoodEntries(),
              ]);

              Alert.alert("Success", "All progress has been reset.");
              loadStats();
            } catch (error) {
              Alert.alert("Error", "Failed to reset progress.");
            }
          },
        },
      ],
    );
  };

  const SettingRow = ({
    icon,
    label,
    value,
    onPress,
    rightElement,
  }: {
    icon: string;
    label: string;
    value?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
  }) => (
    <TouchableOpacity
      className="flex-row items-center justify-between py-4 border-b border-gray-100"
      onPress={onPress}
      disabled={!onPress}
    >
      <View className="flex-row items-center flex-1">
        <Ionicons name={icon as any} size={24} color="#4F46E5" />
        <Text className="text-text text-base ml-3 flex-1">{label}</Text>
      </View>
      {rightElement ||
        (value && (
          <View className="flex-row items-center">
            <Text className="text-text opacity-50 mr-2">{value}</Text>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </View>
        ))}
    </TouchableOpacity>
  );

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      {/* Header */}
      <View
        style={{ backgroundColor: colors.primary }}
        className="pt-16 pb-8 px-6"
      >
        <View className="flex-row items-center mb-2">
          <TouchableOpacity className="mr-4" onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={28} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-3xl font-bold">Settings</Text>
        </View>
      </View>

      {/* Stats */}
      <View className="bg-white px-6 py-6 mb-4">
        <Text className="text-lg font-bold text-text mb-4">Your Stats</Text>
        <View className="flex-row justify-between">
          <View className="items-center flex-1">
            <Text className="text-3xl font-bold text-primary mb-1">
              {stats.streak}
            </Text>
            <Text className="text-sm text-text opacity-70">Day Streak</Text>
          </View>
          <View className="items-center flex-1 border-l border-r border-gray-200">
            <Text className="text-3xl font-bold text-primary mb-1">
              {Math.floor(stats.totalMinutes / 60)}h
            </Text>
            <Text className="text-sm text-text opacity-70">Total Time</Text>
          </View>
          <View className="items-center flex-1">
            <Text className="text-3xl font-bold text-primary mb-1">
              {stats.sessions}
            </Text>
            <Text className="text-sm text-text opacity-70">Sessions</Text>
          </View>
        </View>
      </View>

      {/* Notifications */}
      <View className="bg-white px-6 py-4 mb-4">
        <Text className="text-lg font-bold text-text mb-2">Notifications</Text>

        <SettingRow
          icon="notifications-outline"
          label="Daily Reminders"
          rightElement={
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={(value) =>
                updateSetting("notificationsEnabled", value)
              }
              trackColor={{ false: "#D1D5DB", true: "#A5B4FC" }}
              thumbColor={settings.notificationsEnabled ? "#4F46E5" : "#F3F4F6"}
            />
          }
        />

        {settings.notificationsEnabled && (
          <SettingRow
            icon="time-outline"
            label="Reminder Time"
            value={settings.reminderTime}
            onPress={() => {
              Alert.alert(
                "Feature Coming Soon",
                "Time picker will be available in the next update.",
              );
              // When you implement time picker:
              // updateSetting("reminderTime", newTimeString); // "HH:mm"
            }}
          />
        )}
      </View>

      {/* Audio & Playback */}
      <View className="bg-white px-6 py-4 mb-4">
        <Text className="text-lg font-bold text-text mb-2">
          Audio & Playback
        </Text>

        <SettingRow
          icon="volume-high-outline"
          label="Sound Enabled"
          rightElement={
            <Switch
              value={settings.soundEnabled}
              onValueChange={(v) => updateSetting("soundEnabled", v)}
              trackColor={{ false: "#D1D5DB", true: "#A5B4FC" }}
              thumbColor={settings.soundEnabled ? "#4F46E5" : "#F3F4F6"}
            />
          }
        />

        <SettingRow
          icon="phone-portrait-outline"
          label="Vibration"
          rightElement={
            <Switch
              value={settings.vibrationEnabled}
              onValueChange={(v) => updateSetting("vibrationEnabled", v)}
              trackColor={{ false: "#D1D5DB", true: "#A5B4FC" }}
              thumbColor={settings.vibrationEnabled ? "#4F46E5" : "#F3F4F6"}
            />
          }
        />

        <SettingRow
          icon="play-skip-forward-outline"
          label="Auto-play Next"
          rightElement={
            <Switch
              value={settings.autoPlayNext}
              onValueChange={(v) => updateSetting("autoPlayNext", v)}
              trackColor={{ false: "#D1D5DB", true: "#A5B4FC" }}
              thumbColor={settings.autoPlayNext ? "#4F46E5" : "#F3F4F6"}
            />
          }
        />
      </View>

      {/* Appearance */}
      <View style={{ backgroundColor: colors.card }} className="px-6 py-4 mb-4">
        <Text className="text-lg font-bold mb-2" style={{ color: colors.text }}>
          Appearance
        </Text>

        <View className="py-4">
          <Text className="text-base mb-3" style={{ color: colors.text }}>
            Theme
          </Text>
          <View className="flex-row gap-3">
            {(["light", "dark", "auto"] as const).map((t) => (
              <TouchableOpacity
                key={t}
                className="flex-1 py-3 rounded-xl border-2"
                style={{
                  borderColor: theme === t ? colors.primary : colors.border,
                  backgroundColor:
                    theme === t ? `${colors.primary}10` : colors.surface,
                }}
                onPress={() => setTheme(t)}
              >
                <Text
                  className="text-center font-medium"
                  style={{ color: colors.text }}
                >
                  {t === "light"
                    ? "☀️ Light"
                    : t === "dark"
                      ? "🌙 Dark"
                      : "⚙️ Auto"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* About */}
      <View className="bg-white px-6 py-4 mb-4">
        <Text className="text-lg font-bold text-text mb-2">About</Text>
        <SettingRow
          icon="information-circle-outline"
          label="App Version"
          value="1.0.0"
        />
        <SettingRow
          icon="document-text-outline"
          label="Privacy Policy"
          onPress={() =>
            Alert.alert("Privacy Policy", "Content would open here.")
          }
        />
        <SettingRow
          icon="shield-checkmark-outline"
          label="Terms of Service"
          onPress={() =>
            Alert.alert("Terms of Service", "Content would open here.")
          }
        />
      </View>

      {/* Data */}
      <View className="bg-white px-6 py-4 mb-4">
        <Text className="text-lg font-bold text-text mb-2">Data</Text>
        <TouchableOpacity
          className="flex-row items-center justify-between py-4"
          onPress={handleResetProgress}
        >
          <View className="flex-row items-center flex-1">
            <Ionicons name="trash-outline" size={24} color="#EF4444" />
            <Text className="text-red-600 text-base ml-3">
              Reset All Progress
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View className="px-6 py-8">
        <Text className="text-center text-text opacity-50 text-sm">
          Made with 💜 for your mindfulness journey
        </Text>
      </View>
    </ScrollView>
  );
}
