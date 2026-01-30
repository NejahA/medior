import { View, Text, ScrollView, Dimensions } from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getProgress, getAllSessionProgress } from "../utils/progressStorage";
// import { getMoodStats } from "../utils/moodTracker";
// import { getAchievementStats } from "../utils/achievements";
import { getMoodStats } from "../utils/moodtracker";


const SCREEN_WIDTH = Dimensions.get("window").width;

export default function StatsScreen() {
  const [stats, setStats] = useState({
    streak: 0,
    totalMinutes: 0,
    totalHours: 0,
    completedSessions: 0,
    averageSessionLength: 0,
    longestStreak: 0,
    daysActive: 0,
  });

  const [moodStats, setMoodStats] = useState({
    totalEntries: 0,
    averageMood: 0,
    recentTrend: null as "improving" | "declining" | "stable" | null,
  });

  const [achievementStats, setAchievementStats] = useState({
    unlocked: 0,
    total: 0,
    percentage: 0,
  });

  const [weeklyData, setWeeklyData] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);

  useFocusEffect(
    useCallback(() => {
      loadAllStats();
    }, []),
  );

  const loadAllStats = async () => {
    // Load meditation stats
    const progress = await getProgress();
    const sessions = await getAllSessionProgress();

    const completed = sessions.filter(
      (s) => s.duration > 0 && s.position / s.duration >= 0.9,
    ).length;

    const totalMinutes = progress.totalMinutes;
    const averageLength = completed > 0 ? totalMinutes / completed : 0;

    // Calculate days active (unique dates from sessions)
    const uniqueDates = new Set(
      sessions.map((s) => new Date(s.lastPlayed).toISOString().split("T")[0]),
    );

    setStats({
      streak: progress.streak,
      totalMinutes,
      totalHours: Math.floor(totalMinutes / 60),
      completedSessions: completed,
      averageSessionLength: averageLength,
      longestStreak: progress.streak, // Would need to track this separately
      daysActive: uniqueDates.size,
    });

    // Load weekly data (last 7 days)
    const today = new Date();
    const weekly = new Array(7).fill(0);

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - (6 - i));
      const dateStr = date.toISOString().split("T")[0];

      const dayMinutes = sessions
        .filter((s) => s.lastPlayed.split("T")[0] === dateStr)
        .reduce((sum, s) => sum + s.position / 60, 0);

      weekly[i] = Math.floor(dayMinutes);
    }
    setWeeklyData(weekly);

    // Load mood stats
    const mood = await getMoodStats();
    setMoodStats({
      totalEntries: mood.totalEntries,
      averageMood: mood.averageMood || 0,
      recentTrend: mood.recentTrend,
    });

    // Load achievement stats
    const achievements = await getAchievementStats();
    setAchievementStats(achievements);
  };

  const getDayLabel = (index: number) => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const today = new Date();
    const date = new Date(today);
    date.setDate(date.getDate() - (6 - index));
    return days[date.getDay()];
  };

  const maxWeeklyMinutes = Math.max(...weeklyData, 1);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      {/* Header */}
      <View className="bg-primary pt-16 pb-8 px-6">
        <Text className="text-white text-3xl font-bold mb-2">Your Journey</Text>
        <Text className="text-white text-base opacity-90">
          Track your meditation progress
        </Text>
      </View>

      {/* Main Stats Cards */}
      <View className="px-6 py-6">
        <View className="flex-row flex-wrap justify-between">
          {/* Total Time */}
          <View className="bg-white rounded-2xl p-5 mb-4 w-[48%] shadow-sm">
            <Ionicons name="time" size={32} color="#8B5CF6" />
            <Text className="text-4xl font-bold text-text mt-3">
              {stats.totalHours}h
            </Text>
            <Text className="text-sm text-text opacity-70 mt-1">
              Total Time
            </Text>
            <Text className="text-xs text-text opacity-50 mt-1">
              {stats.totalMinutes} minutes
            </Text>
          </View>

          {/* Current Streak */}
          <View className="bg-white rounded-2xl p-5 mb-4 w-[48%] shadow-sm">
            <Ionicons name="flame" size={32} color="#F59E0B" />
            <Text className="text-4xl font-bold text-text mt-3">
              {stats.streak}
            </Text>
            <Text className="text-sm text-text opacity-70 mt-1">
              Day Streak
            </Text>
            <Text className="text-xs text-text opacity-50 mt-1">
              Keep it going! 🔥
            </Text>
          </View>

          {/* Sessions Completed */}
          <View className="bg-white rounded-2xl p-5 mb-4 w-[48%] shadow-sm">
            <Ionicons name="checkmark-circle" size={32} color="#10B981" />
            <Text className="text-4xl font-bold text-text mt-3">
              {stats.completedSessions}
            </Text>
            <Text className="text-sm text-text opacity-70 mt-1">Sessions</Text>
            <Text className="text-xs text-text opacity-50 mt-1">Completed</Text>
          </View>

          {/* Days Active */}
          <View className="bg-white rounded-2xl p-5 mb-4 w-[48%] shadow-sm">
            <Ionicons name="calendar" size={32} color="#06B6D4" />
            <Text className="text-4xl font-bold text-text mt-3">
              {stats.daysActive}
            </Text>
            <Text className="text-sm text-text opacity-70 mt-1">
              Days Active
            </Text>
            <Text className="text-xs text-text opacity-50 mt-1">
              Unique days
            </Text>
          </View>
        </View>
      </View>

      {/* Weekly Activity Chart */}
      <View className="px-6 pb-6">
        <View className="bg-white rounded-2xl p-5 shadow-sm">
          <Text className="text-lg font-bold text-text mb-4">Last 7 Days</Text>

          <View className="flex-row items-end justify-between h-40">
            {weeklyData.map((minutes, index) => {
              const height = (minutes / maxWeeklyMinutes) * 100 || 5;
              const isToday = index === 6;

              return (
                <View key={index} className="items-center flex-1">
                  <View className="w-full items-center mb-2">
                    {minutes > 0 && (
                      <Text className="text-xs text-text opacity-70 mb-1">
                        {minutes}m
                      </Text>
                    )}
                    <View
                      className="w-8 rounded-t-lg"
                      style={{
                        height: `${height}%`,
                        backgroundColor: isToday ? "#4F46E5" : "#A5B4FC",
                        minHeight: 8,
                      }}
                    />
                  </View>
                  <Text
                    className={`text-xs mt-2 ${
                      isToday
                        ? "text-primary font-bold"
                        : "text-text opacity-50"
                    }`}
                  >
                    {getDayLabel(index)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* Additional Stats */}
      <View className="px-6 pb-6">
        <Text className="text-xl font-bold text-text mb-4">Insights</Text>

        {/* Average Session */}
        <View className="bg-white rounded-2xl p-5 mb-3 shadow-sm">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <View className="w-12 h-12 bg-purple-100 rounded-full items-center justify-center">
                <Ionicons name="trending-up" size={24} color="#8B5CF6" />
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-base font-semibold text-text">
                  Average Session
                </Text>
                <Text className="text-sm text-text opacity-70">
                  {Math.floor(stats.averageSessionLength)} minutes per session
                </Text>
              </View>
            </View>
            <Text className="text-2xl font-bold text-primary">
              {Math.floor(stats.averageSessionLength)}m
            </Text>
          </View>
        </View>

        {/* Achievement Progress */}
        <View className="bg-white rounded-2xl p-5 mb-3 shadow-sm">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center flex-1">
              <View className="w-12 h-12 bg-yellow-100 rounded-full items-center justify-center">
                <Ionicons name="trophy" size={24} color="#F59E0B" />
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-base font-semibold text-text">
                  Achievements
                </Text>
                <Text className="text-sm text-text opacity-70">
                  {achievementStats.unlocked} of {achievementStats.total}{" "}
                  unlocked
                </Text>
              </View>
            </View>
            <Text className="text-2xl font-bold text-primary">
              {achievementStats.percentage}%
            </Text>
          </View>

          {/* Progress bar */}
          <View className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <View
              className="h-full bg-yellow-400 rounded-full"
              style={{ width: `${achievementStats.percentage}%` }}
            />
          </View>
        </View>

        {/* Mood Trend */}
        {moodStats.totalEntries > 0 && (
          <View className="bg-white rounded-2xl p-5 shadow-sm">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View className="w-12 h-12 bg-pink-100 rounded-full items-center justify-center">
                  <Ionicons name="happy" size={24} color="#EC4899" />
                </View>
                <View className="ml-4 flex-1">
                  <Text className="text-base font-semibold text-text">
                    Mood Trend
                  </Text>
                  <Text className="text-sm text-text opacity-70">
                    {moodStats.totalEntries} entries logged
                  </Text>
                </View>
              </View>
              {moodStats.recentTrend && (
                <View className="flex-row items-center">
                  <Ionicons
                    name={
                      moodStats.recentTrend === "improving"
                        ? "trending-up"
                        : moodStats.recentTrend === "declining"
                          ? "trending-down"
                          : "remove"
                    }
                    size={20}
                    color={
                      moodStats.recentTrend === "improving"
                        ? "#10B981"
                        : moodStats.recentTrend === "declining"
                          ? "#EF4444"
                          : "#6B7280"
                    }
                  />
                  <Text
                    className="ml-1 text-sm font-medium"
                    style={{
                      color:
                        moodStats.recentTrend === "improving"
                          ? "#10B981"
                          : moodStats.recentTrend === "declining"
                            ? "#EF4444"
                            : "#6B7280",
                    }}
                  >
                    {moodStats.recentTrend === "improving"
                      ? "Improving"
                      : moodStats.recentTrend === "declining"
                        ? "Declining"
                        : "Stable"}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}
      </View>

      {/* Milestone Message */}
      <View className="px-6 pb-6">
        <View className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-2xl p-5 border border-purple-200">
          <View className="flex-row items-start">
            <Ionicons
              name="star"
              size={24}
              color="#8B5CF6"
              style={{ marginTop: 2 }}
            />
            <View className="ml-3 flex-1">
              <Text className="text-text font-semibold text-base mb-1">
                Keep Going! 🌟
              </Text>
              <Text className="text-text opacity-80 text-sm leading-relaxed">
                {stats.streak > 0
                  ? `You're on a ${stats.streak}-day streak! Don't break the chain.`
                  : "Start your meditation journey today and build a lasting habit."}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
