import { View, Text, TouchableOpacity } from "react-native";
import { usePathname, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  const tabs = [
    { name: "Home", path: "/home", icon: "home" },
    { name: "Sessions", path: "/sessions", icon: "musical-notes" },
    { name: "Mood", path: "/mood-tracker", icon: "happy" },
    { name: "Achievements", path: "/achievements", icon: "trophy" },
  ];

  // Don't show nav on player screen
  if (pathname === "/player") {
    return null;
  }

  return (
    <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex-row justify-around py-2 pb-6">
      {tabs.map((tab) => {
        const isActive = pathname === tab.path;

        return (
          <TouchableOpacity
            key={tab.path}
            className="items-center justify-center flex-1 py-2"
            onPress={() => router.push(tab.path as any)}
          >
            <Ionicons
              name={isActive ? tab.icon : `${tab.icon}-outline`}
              size={24}
              color={isActive ? "#4F46E5" : "#9CA3AF"}
            />
            <Text
              className={`text-xs mt-1 ${
                isActive ? "text-primary font-semibold" : "text-gray-400"
              }`}
            >
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
