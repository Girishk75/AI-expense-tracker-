import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { GoalSelector } from '@/components/onboarding/GoalSelector';
import { ProgressDots } from '@/components/onboarding/ProgressDots';
import { Button } from '@/components/ui/Button';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import { Colors } from '@/constants/colors';

export default function OnboardingWelcome() {
  const { goals, setGoals } = useOnboardingStore();

  function toggleGoal(id: string) {
    setGoals(
      goals.includes(id) ? goals.filter((g) => g !== id) : [...goals, id]
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ProgressDots total={3} current={0} />
        <Text style={styles.title}>What's your main goal?</Text>
        <Text style={styles.subtitle}>Select one or more. We'll tailor your experience.</Text>
        <GoalSelector selected={goals} onToggle={toggleGoal} />
      </ScrollView>
      <View style={styles.footer}>
        <Button
          label="Next"
          onPress={() => router.push('/(onboarding)/financial-setup')}
          disabled={goals.length === 0}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.light },
  scroll: { padding: 24, paddingBottom: 40, gap: 20 },
  title: { fontSize: 28, fontWeight: '700', color: Colors.text.primary.light, marginTop: 24 },
  subtitle: { fontSize: 15, color: Colors.text.secondary.light, lineHeight: 22, marginBottom: 4 },
  footer: { padding: 24, paddingBottom: 32 },
});
