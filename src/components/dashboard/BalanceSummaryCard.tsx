import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedProps, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { DashboardStats } from '@/types';
import { formatAmount } from '@/constants/currencies';
import { Colors } from '@/constants/colors';
import { formatMonthKey, currentMonthKey } from '@/utils/date';

type Props = { stats: DashboardStats };

export function BalanceSummaryCard({ stats }: Props) {
  const monthLabel = formatMonthKey(currentMonthKey());

  return (
    <LinearGradient
      colors={[Colors.primary, Colors.primaryDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <Text style={styles.month}>{monthLabel}</Text>
      <Text style={styles.balanceLabel}>Available Balance</Text>
      <Text style={styles.balance}>{formatAmount(stats.balance, stats.currencyCode)}</Text>

      <View style={styles.row}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>↑ Income</Text>
          <Text style={styles.statValue}>{formatAmount(stats.totalIncome, stats.currencyCode)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statLabel}>↓ Expenses</Text>
          <Text style={styles.statValue}>{formatAmount(stats.totalExpenses, stats.currencyCode)}</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, padding: 24, marginBottom: 16 },
  month: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 4 },
  balanceLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginBottom: 6 },
  balance: { fontSize: 36, fontWeight: '700', color: '#fff', marginBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1, alignItems: 'center' },
  divider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.3)' },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 4 },
  statValue: { fontSize: 16, fontWeight: '600', color: '#fff' },
});
