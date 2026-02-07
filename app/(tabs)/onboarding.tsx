// import { Ionicons } from "@expo/vector-icons";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { useRouter } from "expo-router";
// import { useEffect, useRef, useState } from "react";
// import { Animated, ScrollView, Text, TouchableOpacity, View } from "react-native";

// export const ONBOARDED_KEY = "@has_onboarded";
// const GOALS_KEY = "@user_goals";

// const GOALS = [
//   { id: "stress", label: "Reduce Stress", icon: "🧘" },
//   { id: "sleep", label: "Better Sleep", icon: "🌙" },
//   { id: "focus", label: "Improve Focus", icon: "🎯" },
//   { id: "calm", label: "Feel Calmer", icon: "🌊" },
//   { id: "gratitude", label: "Practice Gratitude", icon: "💖" },
//   { id: "energy", label: "Boost Energy", icon: "⚡" },
// ];

// const PAGES = [
//   {
//     title: "Welcome to Serenity",
//     subtitle: "Your personal meditation companion",
//     emoji: "🧘",
//     body: null,
//   },
//   {
//     title: "How does it work?",
//     subtitle: "Browse, breathe, and build a daily habit",
//     emoji: "✨",
//     body: "features",
//   },
//   {
//     title: "What brings you here?",
//     subtitle: "Pick your goals — we'll help you get there",
//     emoji: "🎯",
//     body: "goals",
//   },
//   {
//     title: "You're all set!",
//     subtitle: "Start your journey to inner peace right now",
//     emoji: "🌟",
//     body: null,
//   },
// ];

// export async function hasOnboarded(): Promise<boolean> {
//   try {
//     return (await AsyncStorage.getItem(ONBOARDED_KEY)) === "true";
//   } catch {
//     return false;
//   }
// }

// export default function OnboardingScreen() {
//   const router = useRouter();
//   const [page, setPage] = useState(0);
//   const [goals, setGoals] = useState<Set<string>>(new Set());

//   const opacity = useRef(new Animated.Value(0)).current;
//   const slideY = useRef(new Animated.Value(30)).current;

//   useEffect(() => {
//     opacity.setValue(0);
//     slideY.setValue(30);
//     Animated.parallel([
//       Animated.timing(opacity, {
//         toValue: 1,
//         duration: 500,
//         useNativeDriver: true,
//       }),
//       Animated.timing(slideY, {
//         toValue: 0,
//         duration: 450,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   }, [page]);

//   const goNext = () => {
//     Animated.parallel([
//       Animated.timing(opacity, {
//         toValue: 0,
//         duration: 200,
//         useNativeDriver: true,
//       }),
//       Animated.timing(slideY, {
//         toValue: -20,
//         duration: 200,
//         useNativeDriver: true,
//       }),
//     ]).start(() => setPage((p) => p + 1));
//   };

//   const finish = async () => {
//     await Promise.all([
//       AsyncStorage.setItem(ONBOARDED_KEY, "true"),
//       AsyncStorage.setItem(GOALS_KEY, JSON.stringify([...goals])),
//     ]);
//     router.replace("/home");
//   };

//   const skip = async () => {
//     await AsyncStorage.setItem(ONBOARDED_KEY, "true");
//     router.replace("/home");
//   };

//   const isLast = page === PAGES.length - 1;
//   const isGoalPage = PAGES[page].body === "goals";
//   const canContinue = !isGoalPage || goals.size > 0;
//   const current = PAGES[page];

//   return (
//     <View className="flex-1" style={{ backgroundColor: "#4F46E5" }}>
//       {/* skip */}
//       {!isLast && (
//         <TouchableOpacity
//           className="absolute top-16 right-6 z-10"
//           onPress={skip}
//         >
//           <Text className="text-white text-base" style={{ opacity: 0.55 }}>
//             Skip
//           </Text>
//         </TouchableOpacity>
//       )}

//       {/* progress dots */}
//       <View className="flex-row justify-center gap-2 mt-16 mb-6">
//         {PAGES.map((_, i) => (
//           <View
//             key={i}
//             className="rounded-full"
//             style={{
//               height: 7,
//               width: i === page ? 22 : 7,
//               backgroundColor: i === page ? "white" : "rgba(255,255,255,0.3)",
//             }}
//           />
//         ))}
//       </View>

//       {/* animated content */}
//       <ScrollView
//         className="flex-1"
//         contentContainerStyle={{ flexGrow: 1, paddingBottom: 60 }}
//         showsVerticalScrollIndicator={false}
//       >
//         <Animated.View
//           className="items-center px-6"
//           style={{ opacity, transform: [{ translateY: slideY }] }}
//         >
//           <View
//             className="w-28 h-28 rounded-full items-center justify-center mt-6 mb-6"
//             style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
//           >
//             <Text style={{ fontSize: 58 }}>{current.emoji}</Text>
//           </View>

//           <Text className="text-white text-3xl font-bold text-center mb-2">
//             {current.title}
//           </Text>
//           <Text
//             className="text-white text-center text-base"
//             style={{ opacity: 0.75 }}
//           >
//             {current.subtitle}
//           </Text>

//           {/* feature bullets */}
//           {current.body === "features" && (
//             <View className="w-full mt-8">
//               {[
//                 { icon: "musical-notes", text: "Curated guided meditations" },
//                 { icon: "flame", text: "Build a daily streak" },
//                 { icon: "trophy", text: "Unlock achievements" },
//                 { icon: "happy", text: "Track your mood journey" },
//               ].map((item, i) => (
//                 <View key={i} className="flex-row items-center mb-4">
//                   <View
//                     className="w-10 h-10 rounded-full items-center justify-center mr-4"
//                     style={{ backgroundColor: "rgba(255,255,255,0.18)" }}
//                   >
//                     <Ionicons name={item.icon as any} size={20} color="white" />
//                   </View>
//                   <Text className="text-white text-base" style={{ opacity: 0.9 }}>
//                     {item.text}
//                   </Text>
//                 </View>
//               ))}
//             </View>
//           )}

//           {/* goal picker */}
//           {current.body === "goals" && (
//             <View className="w-full mt-6">
//               <View className="flex-row flex-wrap justify-between">
//                 {GOALS.map((g) => {
//                   const on = goals.has(g.id);
//                   return (
//                     <TouchableOpacity
//                       key={g.id}
//                       className="rounded-2xl p-4 items-center mb-3"
//                       style={{
//                         width: "48%",
//                         backgroundColor: on
//                           ? "rgba(255,255,255,0.22)"
//                           : "rgba(255,255,255,0.1)",
//                         borderWidth: on ? 2 : 1,
//                         borderColor: on ? "white" : "rgba(255,255,255,0.28)",
//                       }}
//                       onPress={() =>
//                         setGoals((prev) => {
//                           const next = new Set(prev);
//                           next.has(g.id) ? next.delete(g.id) : next.add(g.id);
//                           return next;
//                         })
//                       }
//                     >
//                       <Text style={{ fontSize: 28 }}>{g.icon}</Text>
//                       <Text className="text-white text-sm font-medium mt-1 text-center">
//                         {g.label}
//                       </Text>
//                       {on && (
//                         <Ionicons
//                           name="checkmark-circle"
//                           size={17}
//                           color="white"
//                           style={{ marginTop: 3 }}
//                         />
//                       )}
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             </View>
//           )}
//         </Animated.View>
//       </ScrollView>

//       {/* CTA */}
//       <View className="px-6 pb-14">
//         <TouchableOpacity
//           className="w-full py-4 rounded-2xl items-center"
//           style={{
//             backgroundColor: canContinue ? "white" : "rgba(255,255,255,0.3)",
//           }}
//           disabled={!canContinue}
//           onPress={isLast ? finish : goNext}
//         >
//           <Text
//             className="text-lg font-bold"
//             style={{ color: canContinue ? "#4F46E5" : "rgba(255,255,255,0.5)" }}
//           >
//             {isLast
//               ? "Begin My Journey"
//               : isGoalPage && goals.size === 0
//                 ? "Select at least one"
//                 : "Continue"}
//           </Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// }
