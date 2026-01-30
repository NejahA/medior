import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { clearMoodEntries } from "../utils/moodtracker";

const SETTINGS_KEY = "@meditation_settings";

interface Settings {
  notificationsEnabled: boolean;
  reminderTime: string;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  darkModeEnabled: boolean;
  autoPlayNext: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  notificationsEnabled: true,
  reminderTime: "09:00",
  soundEnabled: true,
  vibrationEnabled: true,
  darkModeEnabled: false,
  autoPlayNext: false,
};

export default function SettingsScreen() {
  const router = useRouter();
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
    }, []),
  );

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem(SETTINGS_KEY);
      if (saved) {
        setSettings(JSON.parse(saved));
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
        sessions: 0, // You'd calculate this from session progress
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const updateSetting = async (key: keyof Settings, value: any) => {
    try {
      const updated = { ...settings, [key]: value };
      setSettings(updated);
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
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
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      {/* Header */}
      <View className="bg-primary pt-16 pb-8 px-6">
        <View className="flex-row items-center mb-2">
          <TouchableOpacity className="mr-4" onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={28} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-3xl font-bold">Settings</Text>
        </View>
      </View>

      {/* Account Stats */}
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

      {/* Notifications Section */}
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
              // Would open time picker
              Alert.alert(
                "Feature Coming Soon",
                "Time picker will be available in the next update.",
              );
            }}
          />
        )}
      </View>

      {/* Audio Section */}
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
              onValueChange={(value) => updateSetting("soundEnabled", value)}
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
              onValueChange={(value) =>
                updateSetting("vibrationEnabled", value)
              }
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
              onValueChange={(value) => updateSetting("autoPlayNext", value)}
              trackColor={{ false: "#D1D5DB", true: "#A5B4FC" }}
              thumbColor={settings.autoPlayNext ? "#4F46E5" : "#F3F4F6"}
            />
          }
        />
      </View>

      {/* Appearance Section */}
      <View className="bg-white px-6 py-4 mb-4">
        <Text className="text-lg font-bold text-text mb-2">Appearance</Text>

        <SettingRow
          icon="moon-outline"
          label="Dark Mode"
          rightElement={
            <Switch
              value={settings.darkModeEnabled}
              onValueChange={(value) => updateSetting("darkModeEnabled", value)}
              trackColor={{ false: "#D1D5DB", true: "#A5B4FC" }}
              thumbColor={settings.darkModeEnabled ? "#4F46E5" : "#F3F4F6"}
            />
          }
        />
      </View>

      {/* About Section */}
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
            Alert.alert("Privacy Policy", "Privacy policy would open here.")
          }
        />

        <SettingRow
          icon="shield-checkmark-outline"
          label="Terms of Service"
          onPress={() =>
            Alert.alert("Terms of Service", "Terms would open here.")
          }
        />
      </View>

      {/* Data Section */}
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
