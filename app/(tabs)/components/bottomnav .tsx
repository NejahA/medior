// import { Ionicons } from "@expo/vector-icons";
// import { Link, useFocusEffect } from "expo-router";
// import { useCallback, useState } from "react";
// import { ScrollView, Text, TouchableOpacity, View } from "react-native";
// import { getAchievements } from "../../utils/achievements";
// import { MEDITATION_SESSIONS } from "../../utils/categories ";
// import { getRecentSessions } from "../../utils/favorites";
// import {
//   getAllSessionProgress,
//   getProgress,
// } from "../../utils/progressStorage";
// import { useTheme } from "../contexts/ThemeContext";

// // build a title + description map from the single source of truth
// const sessionMap: Record<string, { title: string; description: string }> = {};
// MEDITATION_SESSIONS.forEach((s) => {
//   sessionMap[s.audioKey] = { title: s.title, description: s.description };
// });

// const QUOTES = [
//   "The mind is everything. What you think you become. — Buddha",
//   "Meditation is not evasion; it is a serene encounter with reality. — Thích Nhất Hạnh",
//   "In the midst of movement and chaos, keep stillness inside of you. — Deepak Chopra",
//   "The thing about meditation is you become more and more you. — David Lynch",
//   "Quiet the mind and the soul will speak. — Ma Jaya Sati Bhagavati",
//   "Meditation is the tongue of the soul and the language of our spirit. — Jeremy Taylor",
//   "Your calm mind is the ultimate weapon against your challenges. — Bryant McGill",
//   "Peace comes from within. Do not seek it without. — Buddha",
//   "Feelings come and go like clouds in a windy sky. Conscious breathing is my anchor. — Thích Nhất Hạnh",
//   "The best way to capture moments is to pay attention. — Jon Kabat-Zinn",
// ];

// function getDailyQuote(): string {
//   const today = new Date().toISOString().split("T")[0];
//   const seed = today.split("-").reduce((a, v) => a + parseInt(v, 10), 0);
//   return QUOTES[seed % QUOTES.length];
// }

// export default function HomeScreen() {
//   const { colors } = useTheme();

//   const [stats, setStats] = useState({
//     streak: 0,
//     totalMinutes: 0,
//     sessionsCompleted: 0,
//   });
//   const [lastSession, setLastSession] = useState<{
//     audioKey: string;
//     title: string;
//     description: string;
//   } | null>(null);
//   const [recentBadges, setRecentBadges] = useState<any[]>([]);

//   useFocusEffect(
//     useCallback(() => {
//       loadStats();
//       loadLastSession();
//       loadRecentBadges();
//     }, []),
//   );

//   const loadStats = async () => {
//     const progress = await getProgress();
//     const sessions = await getAllSessionProgress();
//     const completed = sessions.filter(
//       (s) => s.duration > 0 && s.position / s.duration >= 0.9,
//     ).length;
//     setStats({
//       streak: progress.streak,
//       totalMinutes: progress.totalMinutes,
//       sessionsCompleted: completed,
//     });
//   };

//   const loadLastSession = async () => {
//     // 1. recent-sessions list (written by player when playback starts)
//     const recent = await getRecentSessions(1);
//     if (recent.length > 0) {
//       setLastSession({
//         audioKey: recent[0].audioKey,
//         title: recent[0].title,
//         description: recent[0].description,
//       });
//       return;
//     }
//     // 2. fall back: progress records sorted by lastPlayed timestamp
//     const sessions = await getAllSessionProgress();
//     if (sessions.length === 0) {
//       setLastSession(null);
//       return;
//     }
//     const most = sessions.sort(
//       (a, b) =>
//         new Date(b.lastPlayed).getTime() - new Date(a.lastPlayed).getTime(),
//     )[0];
//     const info = sessionMap[most.sessionKey];
//     setLastSession({
//       audioKey: most.sessionKey,
//       title: info?.title ?? "Session",
//       description: info?.description ?? "Pick up where you left off",
//     });
//   };

//   const loadRecentBadges = async () => {
//     const all = await getAchievements();
//     setRecentBadges(
//       all
//         .filter((a) => a.unlocked)
//         .sort(
//           (a, b) =>
//             new Date(b.unlockedAt!).getTime() -
//             new Date(a.unlockedAt!).getTime(),
//         )
//         .slice(0, 3),
//     );
//   };

//   return (
//     <ScrollView
//       className="flex-1"
//       style={{ backgroundColor: colors.background }}
//       contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
//     >
//       {/* header */}
//       <View className="flex-row justify-between items-center mb-8">
//         <View>
//           <Text className="text-3xl font-bold" style={{ color: colors.text }}>
//             Welcome Back
//           </Text>
//           <Text
//             className="text-base mt-1"
//             style={{ color: colors.textSecondary }}
//           >
//             {new Date().toLocaleDateString("en-US", {
//               weekday: "long",
//               month: "long",
//               day: "numeric",
//             })}
//           </Text>
//         </View>
//         <Link href="/settings" asChild>
//           <TouchableOpacity
//             className="p-3 rounded-full"
//             style={{ backgroundColor: colors.card }}
//           >
//             <Ionicons
//               name="settings-outline"
//               size={24}
//               color={colors.primary}
//             />
//           </TouchableOpacity>
//         </Link>
//       </View>

//       {/* daily quote */}
//       <View
//         className="rounded-2xl p-6 mb-6"
//         style={{ backgroundColor: colors.primary }}
//       >
//         <Ionicons
//           name="sparkles"
//           size={22}
//           color="white"
//           style={{ marginBottom: 10 }}
//         />
//         <Text className="text-white text-lg font-medium leading-relaxed">
//           {getDailyQuote()}
//         </Text>
//       </View>

//       {/* stats grid */}
//       <Text className="text-xl font-bold mb-4" style={{ color: colors.text }}>
//         Your Progress
//       </Text>
//       <View className="flex-row flex-wrap justify-between mb-6">
//         {[
//           {
//             icon: "flame",
//             color: "#F59E0B",
//             value: stats.streak,
//             label: "Day Streak",
//           },
//           {
//             icon: "time-outline",
//             color: "#8B5CF6",
//             value: stats.totalMinutes,
//             label: "Minutes Total",
//           },
//           {
//             icon: "checkmark-circle",
//             color: "#10B981",
//             value: stats.sessionsCompleted,
//             label: "Completed",
//           },
//           {
//             icon: "calendar-outline",
//             color: "#06B6D4",
//             value: Math.min(stats.streak, 7),
//             label: "Days This Week",
//           },
//         ].map((s) => (
//           <View
//             key={s.label}
//             className="rounded-2xl p-5 mb-4"
//             style={{
//               width: "48%",
//               backgroundColor: colors.card,
//               borderWidth: 1,
//               borderColor: colors.border,
//             }}
//           >
//             <View className="flex-row items-center mb-2">
//               <Ionicons name={s.icon as any} size={26} color={s.color} />
//               <Text
//                 className="text-3xl font-bold ml-2"
//                 style={{ color: colors.text }}
//               >
//                 {s.value}
//               </Text>
//             </View>
//             <Text className="text-sm" style={{ color: colors.textSecondary }}>
//               {s.label}
//             </Text>
//           </View>
//         ))}
//       </View>

//       {/* recent achievements */}
//       {recentBadges.length > 0 && (
//         <View className="mb-6">
//           <View className="flex-row justify-between items-center mb-4">
//             <Text className="text-xl font-bold" style={{ color: colors.text }}>
//               Recent Achievements
//             </Text>
//             <Link href="/achievements" asChild>
//               <TouchableOpacity>
//                 <Text className="font-medium" style={{ color: colors.primary }}>
//                   View All
//                 </Text>
//               </TouchableOpacity>
//             </Link>
//           </View>
//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             {recentBadges.map((badge, i) => (
//               <View
//                 key={i}
//                 className="rounded-2xl p-4 mr-3 items-center"
//                 style={{
//                   width: 120,
//                   backgroundColor: colors.card,
//                   borderWidth: 1,
//                   borderColor: colors.border,
//                 }}
//               >
//                 <Text className="text-4xl mb-2">{badge.icon}</Text>
//                 <Text
//                   className="text-sm font-semibold text-center"
//                   style={{ color: colors.text }}
//                 >
//                   {badge.title}
//                 </Text>
//               </View>
//             ))}
//           </ScrollView>
//         </View>
//       )}

//       {/* quick actions */}
//       <Text className="text-xl font-bold mb-4" style={{ color: colors.text }}>
//         Quick Actions
//       </Text>

//       {lastSession && (
//         <Link
//           href={{
//             pathname: "/player",
//             params: {
//               title: lastSession.title,
//               audioKey: lastSession.audioKey,
//               description: lastSession.description,
//             },
//           }}
//           asChild
//         >
//           <TouchableOpacity
//             className="rounded-2xl p-5 mb-3 flex-row items-center justify-between"
//             style={{ backgroundColor: colors.primary }}
//           >
//             <View className="flex-row items-center flex-1">
//               <Ionicons name="play-circle" size={32} color="white" />
//               <View className="ml-4 flex-1">
//                 <Text className="text-white font-semibold text-lg">
//                   Continue Session
//                 </Text>
//                 <Text className="text-white text-sm" style={{ opacity: 0.8 }}>
//                   {lastSession.title}
//                 </Text>
//               </View>
//             </View>
//             <Ionicons name="chevron-forward" size={24} color="white" />
//           </TouchableOpacity>
//         </Link>
//       )}

//       <Link href="/timer" asChild>
//         <TouchableOpacity
//           className="rounded-2xl p-5 mb-3 flex-row items-center justify-between"
//           style={{
//             backgroundColor: colors.card,
//             borderWidth: 1,
//             borderColor: colors.border,
//           }}
//         >
//           <View className="flex-row items-center flex-1">
//             <Ionicons name="timer-outline" size={32} color={colors.primary} />
//             <View className="ml-4">
//               <Text
//                 className="font-semibold text-lg"
//                 style={{ color: colors.text }}
//               >
//                 Custom Timer
//               </Text>
//               <Text className="text-sm" style={{ color: colors.textSecondary }}>
//                 Set your own duration
//               </Text>
//             </View>
//           </View>
//           <Ionicons name="chevron-forward" size={24} color={colors.primary} />
//         </TouchableOpacity>
//       </Link>

//       <Link href="/sessions" asChild>
//         <TouchableOpacity
//           className="rounded-2xl p-5 mb-3 flex-row items-center justify-between"
//           style={{
//             backgroundColor: colors.card,
//             borderWidth: 1,
//             borderColor: colors.border,
//           }}
//         >
//           <View className="flex-row items-center flex-1">
//             <Ionicons name="list" size={32} color={colors.primary} />
//             <View className="ml-4">
//               <Text
//                 className="font-semibold text-lg"
//                 style={{ color: colors.text }}
//               >
//                 Browse Sessions
//               </Text>
//               <Text className="text-sm" style={{ color: colors.textSecondary }}>
//                 Explore all meditations
//               </Text>
//             </View>
//           </View>
//           <Ionicons name="chevron-forward" size={24} color={colors.primary} />
//         </TouchableOpacity>
//       </Link>

//       <Link href="/mood-tracker" asChild>
//         <TouchableOpacity
//           className="rounded-2xl p-5 mb-6 flex-row items-center justify-between"
//           style={{
//             backgroundColor: colors.card,
//             borderWidth: 1,
//             borderColor: colors.border,
//           }}
//         >
//           <View className="flex-row items-center flex-1">
//             <Ionicons name="happy-outline" size={32} color={colors.primary} />
//             <View className="ml-4">
//               <Text
//                 className="font-semibold text-lg"
//                 style={{ color: colors.text }}
//               >
//                 Track Your Mood
//               </Text>
//               <Text className="text-sm" style={{ color: colors.textSecondary }}>
//                 How are you feeling?
//               </Text>
//             </View>
//           </View>
//           <Ionicons name="chevron-forward" size={24} color={colors.primary} />
//         </TouchableOpacity>
//       </Link>

//       {/* tip */}
//       <View
//         className="rounded-2xl p-5"
//         style={{
//           backgroundColor: colors.card,
//           borderWidth: 1,
//           borderColor: colors.border,
//         }}
//       >
//         <View className="flex-row items-start">
//           <Ionicons
//             name="bulb-outline"
//             size={22}
//             color="#8B5CF6"
//             style={{ marginTop: 1 }}
//           />
//           <View className="ml-3 flex-1">
//             <Text
//               className="font-semibold text-base mb-1"
//               style={{ color: colors.text }}
//             >
//               Meditation Tip
//             </Text>
//             <Text
//               className="text-sm leading-relaxed"
//               style={{ color: colors.textSecondary }}
//             >
//               Try meditating at the same time each day to build a lasting habit.
//               Morning sessions can set a positive tone for your entire day.
//             </Text>
//           </View>
//         </View>
//       </View>
//     </ScrollView>
//   );
// }
