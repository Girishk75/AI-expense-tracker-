import React from 'react';
import { ScrollView, View, Text, StyleSheet, RefreshControl, SafeAreaView } from 'react-native';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { BalanceSummaryCard } from '@/components/dashboard/BalanceSummaryCard';
import { PieChart } from '@/components/charts/PieChart';
import { BudgetMeter } from '@/components/charts/BudgetMeter';
import { SmsImportBanner } from '@/components/sms/SmsImportBanner';
import { Card } from '@/components/ui/Card';
import { Colors } from '@/constants/colors';

export default function Dashboard() {
  const { stats, loading } = useDashboardStats();
  const [refreshing, setRefreshing] = React.useState(false);

  function onRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  }

  if (loading || !stats) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.greeting}>Good {getTimeOfDay()} 👋</Text>
        <SmsImportBanner />
        <BalanceSummaryCard stats={stats} />

        {stats.topCategories.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Spending Breakdown</Text>
            <PieChart
              segments={stats.topCategories}
              size={220}
              currencyCode={stats.currencyCode}
              totalExpenses={stats.totalExpenses}
            />
          </Card>
        )}

        {stats.budgetProgress.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Budget Progress</Text>
            {stats.budgetProgress.map((bp) => (
              <BudgetMeter key={bp.budgetId} budget={bp} />
            ))}
          </Card>
        )}

        {stats.topCategories.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>💸</Text>
            <Text style={styles.emptyTitle}>No expenses yet</Text>
            <Text style={styles.emptySubtitle}>Tap + to add your first expense</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function getTimeOfDay(): string {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.light },
  scroll: { padding: 20, paddingBottom: 40 },
  greeting: { fontSize: 22, fontWeight: '700', color: Colors.text.primary.light, marginBottom: 16 },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.text.primary.light, marginBottom: 16 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: Colors.text.secondary.light },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: Colors.text.primary.light, marginBottom: 6 },
  emptySubtitle: { fontSize: 14, color: Colors.text.secondary.light },
});
