import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { GOALS } from '@/constants/goals';
import { Colors } from '@/constants/colors';

type GoalSelectorProps = {
  selected: string[];
  onToggle: (id: string) => void;
};

export function GoalSelector({ selected, onToggle }: GoalSelectorProps) {
  return (
    <View style={styles.grid}>
      {GOALS.map((goal) => (
        <GoalCard
          key={goal.id}
          goal={goal}
          isSelected={selected.includes(goal.id)}
          onPress={() => onToggle(goal.id)}
        />
      ))}
    </View>
  );
}

function GoalCard({
  goal,
  isSelected,
  onPress,
}: {
  goal: (typeof GOALS)[0];
  isSelected: boolean;
  onPress: () => void;
}) {
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(isSelected ? 0.96 : 1) }],
  }));

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity
        onPress={onPress}
        style={[styles.card, isSelected && styles.cardSelected]}
        activeOpacity={0.8}
      >
        <Text style={styles.emoji}>{goal.emoji}</Text>
        <Text style={[styles.label, isSelected && styles.labelSelected]}>{goal.label}</Text>
        <Text style={styles.description}>{goal.description}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    width: '47%',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border.light,
    backgroundColor: Colors.surface.light,
  },
  cardSelected: { borderColor: Colors.primary, backgroundColor: '#eef2ff' },
  emoji: { fontSize: 28, marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text.primary.light, marginBottom: 4 },
  labelSelected: { color: Colors.primary },
  description: { fontSize: 12, color: Colors.text.secondary.light },
});
