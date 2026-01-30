import { Stack } from "expo-router";
import { useEffect } from "react";
import {
  registerForPushNotificationsAsync,
  scheduleDailyReminder,
} from "./utils/notifications";
import { preloadAllAudio } from "./utils/preloadAudio";

export default function RootLayout() {
  useEffect(() => {
    preloadAllAudio();

    // Request notification permission and schedule daily reminder
    registerForPushNotificationsAsync().then((token) => {
      if (token) {
        scheduleDailyReminder(8, 0); // 8:00 AM – change as desired
      }
    });
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
