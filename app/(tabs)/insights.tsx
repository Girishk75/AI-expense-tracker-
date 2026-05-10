import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getMonthlyExpenses } from '@/repositories/ExpenseRepository';
import { getAllCategories } from '@/repositories/CategoryRepository';
import { exportAsCsv, exportAsPdf } from '@/services/export';
import { useUserStore } from '@/store/useUserStore';
import { Card } from '@/components/ui/Card';
import { formatAmount } from '@/constants/currencies';
import { formatMonthKey, currentMonthKey, formatTransactionDate } from '@/utils/date';
import { Colors } from '@/constants/colors';
import Category from '@/db/models/Category';

type CategorySummary = {
  name: string;
  color: string;
  amount: number;
  count: number;
  pct: number;
};

export default function InsightsScreen() {
  const { currencyCode } = useUserStore();
  const [monthKey] = useState(currentMonthKey());
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    async function load() {
      const year = Math.floor(monthKey / 100);
      const month = monthKey % 100;
      const [expenses, cats] = await Promise.all([
        getMonthlyExpenses(year, month),
        getAllCategories(),
      ]);
      const catMap = new Map<string, Category>(cats.map((c) => [c.id, c]));
      const totalsMap = new Map<string, { amount: number; count: number }>();
      let grandTotal = 0;
      for (const e of expenses) {
        const prev = totalsMap.get(e.categoryId) ?? { amount: 0, count: 0 };
        totalsMap.set(e.categoryId, { amount: prev.amount + e.amount, count: prev.count + 1 });
        grandTotal += e.amount;
      }
      setTotal(grandTotal);
      const summaries: CategorySummary[] = Array.from(totalsMap.entries())
        .map(([id, { amount, count }]) => {
          const cat = catMap.get(id);
          return { name: cat?.name ?? 'Unknown', color: cat?.color ?? '#6b7280', amount, count, pct: grandTotal > 0 ? (amount / grandTotal) * 100 : 0 };
        })
        .sort((a, b) => b.amount - a.amount);
      setCategories(summaries);
      setLoading(false);
    }
    load();
  }, [monthKey]);

  async function handleExport(format: 'csv' | 'pdf') {
    setExporting(true);
    try {
      const year = Math.floor(monthKey / 100);
      const month = monthKey % 100;
      const expenses = await getMonthlyExpenses(year, month);
      const cats = await getAllCategories();
      const catMap = new Map(cats.map((c) => [c.id, c]));
      const forExport = expenses.map((e) => ({
        amount: e.amount,
        currencyCode: e.currencyCode,
        vendor: e.decryptedVendor,
        note: e.decryptedNote,
        transactionDate: e.transactionDate,
        categoryName: catMap.get(e.categoryId)?.name ?? 'Other',
        entryMethod: e.entryMethod,
      }));
      const label = formatMonthKey(monthKey);
      if (format === 'csv') await exportAsCsv(forExport, label);
      else await exportAsPdf(forExport, label);
    } catch (error) {
      Alert.alert('Export failed', 'Please try again.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Insights</Text>
        <Text style={styles.month}>{formatMonthKey(monthKey)}</Text>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Total Spent</Text>
          <Text style={styles.totalAmount}>{formatAmount(total, currencyCode)}</Text>
          <Text style={styles.expenseCount}>{categories.reduce((s, c) => s + c.count, 0)} transactions</Text>
        </Card>

        {categories.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>By Category</Text>
            {categories.map((cat) => (
              <View key={cat.name} style={styles.catRow}>
                <View style={[styles.catDot, { backgroundColor: cat.color }]} />
                <Text style={styles.catName}>{cat.name}</Text>
                <Text style={styles.catCount}>{cat.count}×</Text>
                <Text style={styles.catPct}>{cat.pct.toFixed(0)}%</Text>
                <Text style={styles.catAmount}>{formatAmount(cat.amount, currencyCode)}</Text>
              </View>
            ))}
          </Card>
        )}

        {categories.length === 0 && !loading && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📊</Text>
            <Text style={styles.emptyText}>No data for this month yet.</Text>
          </View>
        )}

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Export Report</Text>
          <Text style={styles.exportDesc}>Export all transactions for {formatMonthKey(monthKey)}.</Text>
          <View style={styles.exportRow}>
            <TouchableOpacity
              style={styles.exportBtn}
              onPress={() => handleExport('csv')}
              disabled={exporting}
            >
              <Ionicons name="document-text-outline" size={20} color={Colors.primary} />
              <Text style={styles.exportBtnText}>Export CSV</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.exportBtn}
              onPress={() => handleExport('pdf')}
              disabled={exporting}
            >
              <Ionicons name="document-outline" size={20} color={Colors.primary} />
              <Text style={styles.exportBtnText}>Export PDF</Text>
            </TouchableOpacity>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.light },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.text.primary.light, marginBottom: 4 },
  month: { fontSize: 15, color: Colors.text.secondary.light, marginBottom: 20 },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.text.primary.light, marginBottom: 12 },
  totalAmount: { fontSize: 36, fontWeight: '700', color: Colors.primary, marginBottom: 4 },
  expenseCount: { fontSize: 14, color: Colors.text.secondary.light },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border.light },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  catName: { flex: 1, fontSize: 14, color: Colors.text.primary.light },
  catCount: { fontSize: 12, color: Colors.text.secondary.light },
  catPct: { fontSize: 12, color: Colors.text.secondary.light, width: 36, textAlign: 'right' },
  catAmount: { fontSize: 14, fontWeight: '600', color: Colors.text.primary.light, width: 90, textAlign: 'right' },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 15, color: Colors.text.secondary.light },
  exportDesc: { fontSize: 14, color: Colors.text.secondary.light, marginBottom: 16 },
  exportRow: { flexDirection: 'row', gap: 12 },
  exportBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.primary },
  exportBtnText: { fontSize: 14, fontWeight: '600', color: Colors.primary },
});
