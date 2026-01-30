import { View, Text, TouchableOpacity } from "react-native";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { getProgress } from "../utils/progressStorage";

export default function HomeScreen() {
  const [progress, setProgress] = useState({ streak: 0, totalMinutes: 0 });

  useEffect(() => {
    getProgress().then(setProgress);
  }, []);

  return (
    <View className="flex-1 items-center justify-center bg-background px-8">
      <Text className="text-4xl font-bold text-text mb-4 text-center">
        Welcome to Meditation
      </Text>

      <View className="w-full max-w-xs bg-card rounded-2xl p-6 mb-12 shadow-sm">
        <Text className="text-xl font-semibold text-text mb-4 text-center">
          Your Progress
        </Text>

        <View className="flex-row justify-around mb-4">
          <View className="items-center">
            <Text className="text-3xl font-bold text-primary">
              {progress.streak}
            </Text>
            <Text className="text-sm text-text opacity-70">Day Streak</Text>
          </View>

          <View className="items-center">
            <Text className="text-3xl font-bold text-primary">
              {progress.totalMinutes}
            </Text>
            <Text className="text-sm text-text opacity-70">Minutes</Text>
          </View>
        </View>

        <Text className="text-center text-sm text-text opacity-60">
          Keep going — consistency builds calm.
        </Text>
      </View>

      <TouchableOpacity
        className="bg-primary py-5 px-12 rounded-full shadow-lg"
        activeOpacity={0.8}
      >
        <Link href="/sessions" asChild>
          <Text className="text-white text-xl font-semibold">
            Start Meditation
          </Text>
        </Link>
      </TouchableOpacity>
    </View>
  );
}
