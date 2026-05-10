import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Expense from '@/db/models/Expense';
import Category from '@/db/models/Category';
import { getMonthlyExpenses } from '@/repositories/ExpenseRepository';
import { getAllCategories } from '@/repositories/CategoryRepository';
import { useUserStore } from '@/store/useUserStore';
import { formatAmount } from '@/constants/currencies';
import { formatTransactionDate } from '@/utils/date';
import { Colors } from '@/constants/colors';

type ExpenseWithDecrypted = Expense & { decryptedNote: string; decryptedVendor: string };

export default function ExpensesScreen() {
  const { currencyCode } = useUserStore();
  const [expenses, setExpenses] = useState<ExpenseWithDecrypted[]>([]);
  const [categories, setCategories] = useState<Map<string, Category>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const now = new Date();
      const [exps, cats] = await Promise.all([
        getMonthlyExpenses(now.getFullYear(), now.getMonth() + 1),
        getAllCategories(),
      ]);
      setExpenses(exps);
      setCategories(new Map(cats.map((c) => [c.id, c])));
      setLoading(false);
    }
    load();
  }, []);

  function renderItem({ item }: { item: ExpenseWithDecrypted }) {
    const cat = categories.get(item.categoryId);
    return (
      <TouchableOpacity
        style={styles.item}
        onPress={() => router.push({ pathname: '/modal/expense-detail', params: { id: item.id } })}
        activeOpacity={0.7}
      >
        <View style={[styles.iconBox, { backgroundColor: (cat?.color ?? '#6b7280') + '20' }]}>
          <Ionicons name={(cat?.icon as any) ?? 'ellipsis-horizontal'} size={20} color={cat?.color ?? '#6b7280'} />
        </View>
        <View style={styles.info}>
          <Text style={styles.vendor} numberOfLines={1}>
            {item.decryptedVendor || cat?.name || 'Expense'}
          </Text>
          <Text style={styles.note} numberOfLines={1}>
            {item.decryptedNote || formatTransactionDate(item.transactionDate)}
          </Text>
        </View>
        <View style={styles.right}>
          <Text style={styles.amount}>- {formatAmount(item.amount, item.currencyCode)}</Text>
          {item.source === 'sms' && (
            <Text style={styles.sourceBadge}>SMS</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Expenses</Text>
        <Text style={styles.total}>Total: {formatAmount(total, currencyCode)}</Text>
      </View>
      <FlatList
        data={expenses}
        keyExtractor={(e) => e.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          loading ? null : (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No expenses this month</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.light },
  header: { padding: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: Colors.border.light },
  title: { fontSize: 24, fontWeight: '700', color: Colors.text.primary.light },
  total: { fontSize: 14, color: Colors.text.secondary.light, marginTop: 4 },
  list: { paddingVertical: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border.light },
  iconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  vendor: { fontSize: 15, fontWeight: '500', color: Colors.text.primary.light },
  note: { fontSize: 13, color: Colors.text.secondary.light, marginTop: 2 },
  right: { alignItems: 'flex-end', gap: 4 },
  amount: { fontSize: 15, fontWeight: '600', color: Colors.debit },
  sourceBadge: { fontSize: 10, color: Colors.primary, fontWeight: '600', backgroundColor: '#eef2ff', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  empty: { padding: 40, alignItems: 'center' },
  emptyText: { color: Colors.text.secondary.light, fontSize: 15 },
});
