import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import { BudgetProgress } from '@/types';
import { formatAmount } from '@/constants/currencies';
import { Colors } from '@/constants/colors';

type BudgetMeterProps = {
  budget: BudgetProgress;
};

export function BudgetMeter({ budget }: BudgetMeterProps) {
  const ratio = Math.min(budget.ratio, 1);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(ratio, { duration: 700 });
  }, [ratio]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
    backgroundColor: interpolateColor(
      progress.value,
      [0, 0.6, 0.8, 1.0],
      [Colors.budgetGreen, Colors.budgetYellow, Colors.budgetOrange, Colors.budgetRed]
    ),
  }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.nameRow}>
          <View style={[styles.dot, { backgroundColor: budget.categoryColor }]} />
          <Text style={styles.name}>{budget.categoryName}</Text>
        </View>
        <Text style={styles.amounts}>
          {formatAmount(budget.spent, budget.currencyCode)}
          <Text style={styles.budgetAmount}> / {formatAmount(budget.budget, budget.currencyCode)}</Text>
        </Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
      {budget.ratio >= 0.8 && (
        <Text style={styles.warning}>
          {budget.ratio >= 1 ? '⚠️ Budget exceeded' : `⚠️ ${Math.round(budget.ratio * 100)}% used`}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  name: { fontSize: 14, fontWeight: '500', color: Colors.text.primary.light },
  amounts: { fontSize: 13, fontWeight: '600', color: Colors.text.primary.light },
  budgetAmount: { fontWeight: '400', color: Colors.text.secondary.light },
  track: { height: 8, backgroundColor: Colors.border.light, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  warning: { fontSize: 12, color: Colors.budgetOrange, marginTop: 4 },
});
