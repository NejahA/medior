import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export async function registerForPushNotificationsAsync() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#4F46E5",
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== "granted") {
      console.log("Failed to get push token for push notification!");
      return;
    }

    const projectId = Constants?.expoConfig?.extra?.eas?.projectId;
    if (!projectId) {
      console.log("Project ID not found");
      return;
    }

    const token = (await Notifications.getExpoPushTokenAsync({ projectId }))
      .data;
    console.log("Push token:", token);
    return token;
  } else {
    console.log("Must use physical device for push notifications");
  }
}

export async function scheduleDailyReminder(
  hour: number = 8,
  minute: number = 0,
) {
  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Time for your daily meditation",
      body: "Build your streak — 5 minutes can make a difference.",
      sound: "default",
      priority: Notifications.AndroidNotificationPriority.HIGH,
      data: { screen: "sessions" },
    },
    trigger: {
      hour,
      minute,
      repeats: true,
    },
  });

  console.log(
    `Daily reminder scheduled for ${hour}:${minute.toString().padStart(2, "0")}`,
  );
}
