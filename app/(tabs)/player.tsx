import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { Audio } from "expo-av";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, AppState, Text, TouchableOpacity, View } from "react-native";
import {
  checkAndUnlockAchievements,
  unlockSpecialAchievement,
} from "../utils/achievements";
import { getSessionProgress, updateProgress } from "../utils/progressStorage";

// Static requires
const sereneForestMp3 = require("../../assets/audio/Whispers of the Serene Forest.mp3");
const moonlightMp3 = require("../../assets/audio/Whispers Beneath the Moonlight.mp3");

const audioMap = {
  sereneForest: sereneForestMp3,
  moonlight: moonlightMp3,
};

export default function PlayerScreen() {
  const {
    title = "Meditation",
    audioKey = "",
    description = "",
  } = useLocalSearchParams<{
    title: string;
    audioKey: string;
    description: string;
  }>();

  const router = useRouter();

  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [status, setStatus] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1.0);
  const [isLoading, setIsLoading] = useState(true);

  const appState = useRef(AppState.currentState);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Animation (scale only – reliable on Android)
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  const startBreathing = () => {
    console.log("Breathing animation STARTED");
    const inhale = Animated.timing(scaleAnim, {
      toValue: 1.6,
      duration: 4000,
      useNativeDriver: false,
    });

    const exhale = Animated.timing(scaleAnim, {
      toValue: 1.0,
      duration: 4000,
      useNativeDriver: false,
    });

    animationRef.current = Animated.loop(Animated.sequence([inhale, exhale]));
    animationRef.current.start();
  };

  const stopBreathing = () => {
    console.log("Breathing animation STOPPED");
    if (animationRef.current) {
      animationRef.current.stop();
      animationRef.current = null;
    }
    scaleAnim.setValue(1);
  };

  useEffect(() => {
    if (isPlaying) {
      startBreathing();
    } else {
      stopBreathing();
    }
    return stopBreathing;
  }, [isPlaying]);

  // ────────────────────────────────────────────────────────────────
  // MAIN FIX: Clean up old sound BEFORE loading new one
  // ────────────────────────────────────────────────────────────────

  useEffect(() => {
    let mounted = true;

    const switchSession = async () => {
      setIsLoading(true);

      // Step 1: Cleanup previous sound if exists
      if (sound) {
        console.log(
          `[Cleanup] Switching to new session "${audioKey}" – unloading old sound`,
        );
        try {
          await sound.stopAsync();
          await sound.unloadAsync();
        } catch (e) {
          console.log("[Cleanup] Error during unload:", e);
        }

        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }

        setSound(null);
        setIsPlaying(false);
        setStatus(null);
      }

      // Step 2: Load new sound (only if still mounted and key exists)
      if (mounted && audioKey) {
        await loadAndPlaySound();
      } else {
        setIsLoading(false);
      }
    };

    switchSession();

    return () => {
      mounted = false;
      if (sound) {
        sound.unloadAsync().catch(() => {});
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [audioKey]);

  async function loadAndPlaySound() {
    if (!audioKey) {
      setIsLoading(false);
      return;
    }

    console.log(`[Load] Loading new sound for session: ${audioKey}`);

    try {
      const source = audioMap[audioKey as keyof typeof audioMap];
      if (!source) {
        console.warn("No audio source mapped for key:", audioKey);
        setIsLoading(false);
        return;
      }

      // Optional: resume from saved progress
      const saved = await getSessionProgress(audioKey);
      const startPos = saved?.position || 0;
      console.log(`[Load] Resuming from ${startPos}s`);

      const { sound: newSound } = await Audio.Sound.createAsync(source, {
        shouldPlay: true,
        volume,
        positionMillis: Math.floor(startPos * 1000),
      });

      console.log("[Load] Sound loaded successfully");

      setSound(newSound);
      setIsPlaying(true);
      setIsLoading(false);

      // Poll status every 500ms (fixes Android update lag)
      intervalRef.current = setInterval(async () => {
        if (newSound) {
          const current = await newSound.getStatusAsync();
          setStatus(current);
        }
      }, 500);

      newSound.setOnPlaybackStatusUpdate((playbackStatus) => {
        setStatus(playbackStatus);
        if (playbackStatus.didJustFinish) {
          setIsPlaying(false);
          if (playbackStatus.durationMillis) {
            updateProgress(audioKey, playbackStatus.durationMillis / 1000);
            checkAndUnlockAchievements();
            const hour = new Date().getHours();
            if (hour < 7) unlockSpecialAchievement("early_bird");
            if (hour >= 22) unlockSpecialAchievement("night_owl");
          }
        }
      });
    } catch (error) {
      console.error("[Load] Error:", error);
      setIsLoading(false);
    }
  }

  async function togglePlayPause() {
    if (!sound) return;
    if (isPlaying) {
      await sound.pauseAsync();
      const s = await sound.getStatusAsync();
      if (s.isLoaded && s.positionMillis > 0) {
        await updateProgress(audioKey, s.positionMillis / 1000);
      }
    } else {
      await sound.playAsync();
    }
    setIsPlaying(!isPlaying);
  }

  async function stopAndReset() {
    if (!sound) return;

    const s = await sound.getStatusAsync();
    if (s.isLoaded && s.positionMillis > 0) {
      await updateProgress(audioKey, s.positionMillis / 1000);
    }

    await sound.stopAsync();
    await sound.unloadAsync();
    setSound(null);
    setIsPlaying(false);
    setStatus(null);
    setIsLoading(false);
  }

  async function seekTo(value: number) {
    if (!sound) return;
    await sound.setPositionAsync(Math.floor(value * 1000));
    const s = await sound.getStatusAsync();
    if (s.isLoaded) {
      await updateProgress(audioKey, value);
    }
  }

  async function handleVolumeChange(value: number) {
    setVolume(value);
    if (sound) await sound.setVolumeAsync(value);
  }

  useEffect(() => {
    const sub = AppState.addEventListener("change", (next) => {
      if (
        appState.current === "active" &&
        next.match(/inactive|background/) &&
        isPlaying &&
        sound
      ) {
        sound.pauseAsync();
        setIsPlaying(false);
        sound.getStatusAsync().then((s) => {
          if (s.isLoaded && s.positionMillis > 0) {
            updateProgress(audioKey, s.positionMillis / 1000);
          }
        });
      }
      appState.current = next;
    });

    return () => sub.remove();
  }, [sound, isPlaying, audioKey]);

  const positionSeconds = status?.positionMillis
    ? status.positionMillis / 1000
    : 0;
  const durationSeconds = status?.durationMillis
    ? status.durationMillis / 1000
    : 0;

  const formatTime = (sec: number) =>
    `${Math.floor(sec / 60)}:${Math.floor(sec % 60)
      .toString()
      .padStart(2, "0")}`;

  return (
    <View className="flex-1 bg-background px-8 pt-12">
      <TouchableOpacity
        className="absolute top-12 left-8 z-10"
        onPress={async () => {
          if (sound) {
            const s = await sound.getStatusAsync();
            if (s.isLoaded && s.positionMillis > 0) {
              await updateProgress(audioKey, s.positionMillis / 1000);
            }
            await sound.stopAsync();
            await sound.unloadAsync();
          }
          router.back();
        }}
      >
        <Ionicons name="arrow-back" size={32} color="#4F46E5" />
      </TouchableOpacity>

      <View className="flex-1 items-center justify-center">
        <Text className="text-3xl font-bold text-text mb-4 text-center">
          {title}
        </Text>

        {description && (
          <Text className="text-base text-text opacity-70 mb-6 text-center">
            {description}
          </Text>
        )}

        {/* Breathing animation */}
        <View className="relative w-64 h-64 mb-12 items-center justify-center">
          <Animated.View
            className="absolute w-64 h-64 rounded-full bg-primary opacity-20"
            style={{ transform: [{ scale: scaleAnim }] }}
          />
          <Animated.View
            className="absolute w-48 h-48 rounded-full bg-primary opacity-30"
            style={{ transform: [{ scale: scaleAnim }] }}
          />
          <Text className="text-2xl font-medium text-white z-10">
            {isLoading ? "Loading..." : "Breathe"}
          </Text>
        </View>

        <View className="w-full mb-10">
          <View className="flex-row justify-between mb-2">
            <Text className="text-sm text-text opacity-70">
              {formatTime(positionSeconds)}
            </Text>
            <Text className="text-sm text-text opacity-70">
              {formatTime(durationSeconds)}
            </Text>
          </View>

          <Slider
            style={{ width: "100%", height: 40 }}
            minimumValue={0}
            maximumValue={durationSeconds || 1}
            value={positionSeconds}
            minimumTrackTintColor="#4F46E5"
            maximumTrackTintColor="#D1D5DB"
            thumbTintColor="#4F46E5"
            onSlidingComplete={seekTo}
            disabled={isLoading || !status?.isLoaded || durationSeconds === 0}
          />
        </View>

        <View className="flex-row items-center justify-center space-x-12 mb-10">
          <TouchableOpacity
            className="bg-gray-200 w-16 h-16 rounded-full items-center justify-center"
            onPress={stopAndReset}
            disabled={isLoading}
          >
            <Ionicons name="stop" size={32} color="#4B5563" />
          </TouchableOpacity>

          <TouchableOpacity
            className="bg-primary w-24 h-24 rounded-full items-center justify-center shadow-lg"
            onPress={togglePlayPause}
            disabled={isLoading}
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={48}
              color="white"
            />
          </TouchableOpacity>
        </View>

        <View className="w-full mb-6">
          <Text className="text-center text-base text-text mb-2">Volume</Text>
          <Slider
            style={{ width: "100%", height: 40 }}
            minimumValue={0}
            maximumValue={1}
            value={volume}
            minimumTrackTintColor="#4F46E5"
            maximumTrackTintColor="#D1D5DB"
            thumbTintColor="#4F46E5"
            onValueChange={handleVolumeChange}
          />
        </View>

        <Text className="text-lg text-text opacity-70">
          {isLoading ? "Loading..." : isPlaying ? "Playing" : "Paused"}
        </Text>
      </View>
    </View>
  );
}
