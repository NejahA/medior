import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';

export default function SessionsScreen() {
  const categories = [
    {
      id: '1',
      title: 'Whispers of the Serene Forest',
      duration: '≈ 10 min',
      description: 'Gentle forest ambiance with soft whispers of wind and distant birds.',
      audioKey: 'sereneForest',
    },
    {
      id: '2',
      title: 'Whispers Beneath the Moonlight',
      duration: '≈ 12 min',
      description: 'Calm nocturnal soundscape with subtle lunar whispers and night serenity.',
      audioKey: 'moonlight',
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
    >
      <Text className="text-3xl font-bold text-text mb-2">
        Available Sessions
      </Text>

      <Text className="text-base text-text opacity-70 mb-8">
        Select a calming soundscape to begin your practice.
      </Text>

      {categories.map((category) => (
        <Link
          key={category.id}
          href={{
            pathname: '/player',
            params: {
              title: category.title,
              audioKey: category.audioKey,
              description: category.description,
            },
          }}
          asChild
        >
          <TouchableOpacity
            className="bg-card rounded-2xl p-6 mb-6 shadow-sm border border-gray-100"
            activeOpacity={0.85}
          >
            <Text className="text-xl font-semibold text-text mb-1">
              {category.title}
            </Text>

            <Text className="text-sm text-primary font-medium mb-2">
              {category.duration}
            </Text>

            <Text className="text-base text-text opacity-80">
              {category.description}
            </Text>
          </TouchableOpacity>
        </Link>
      ))}
    </ScrollView>
  );
}