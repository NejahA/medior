import { Stack } from "expo-router";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "../global.css";
import { ThemeProvider } from "./(tabs)/contexts/ThemeContext";
import { preloadAllAudio } from "./utils/preloadAudio";

/*************  ✨ Windsurf Command ⭐  *************/
/**
 * The root layout component that sets up the app's stack and
 * preloads all audio files. It also requests notification permission
 * and schedules a daily reminder at 8:00 AM.
 */
/*******  3a75cbe7-0460-4da1-b90b-54f84a2a1d0d  *******/ export default function RootLayout() {
  useEffect(() => {
    preloadAllAudio();
    // NavigationBar calls removed because edgeToEdgeEnabled is true in app.json
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
