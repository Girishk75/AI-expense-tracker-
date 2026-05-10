import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { database } from '@/db';
import Expense from '@/db/models/Expense';
import Category from '@/db/models/Category';
import { deleteExpense } from '@/repositories/ExpenseRepository';
import { formatAmount } from '@/constants/currencies';
import { formatTransactionDate } from '@/utils/date';
import { decrypt } from '@/services/encryption';
import { Colors } from '@/constants/colors';

export default function ExpenseDetailModal() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [expense, setExpense] = useState<Expense | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    database.get<Expense>('expenses').find(id).then(async (exp) => {
      setExpense(exp);
      const cat = await database.get<Category>('categories').find(exp.categoryId);
      setCategory(cat);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    Alert.alert('Delete Expense', 'Are you sure? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (id) {
            await deleteExpense(id);
            router.dismiss();
          }
        },
      },
    ]);
  }

  if (loading || !expense) {
    return <SafeAreaView style={styles.safe}><View style={styles.loading}><Text>Loading...</Text></View></SafeAreaView>;
  }

  const decryptedVendor = decrypt(expense.vendor);
  const decryptedNote = decrypt(expense.note);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.dismiss()}>
          <Ionicons name="close" size={24} color={Colors.text.primary.light} />
        </TouchableOpacity>
        <Text style={styles.title}>Expense Details</Text>
        <TouchableOpacity onPress={handleDelete}>
          <Ionicons name="trash-outline" size={22} color={Colors.danger} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Amount</Text>
          <Text style={styles.amount}>{formatAmount(expense.amount, expense.currencyCode)}</Text>
        </View>

        <Row label="Category" value={category?.name ?? '—'} />
        {decryptedVendor ? <Row label="Merchant" value={decryptedVendor} /> : null}
        {decryptedNote ? <Row label="Note" value={decryptedNote} /> : null}
        <Row label="Date" value={formatTransactionDate(expense.transactionDate)} />
        <Row label="Added via" value={expense.entryMethod} />
        {expense.source === 'sms' && <Row label="Source" value="Bank SMS auto-import" />}
      </View>
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.light },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: Colors.border.light },
  title: { fontSize: 18, fontWeight: '600', color: Colors.text.primary.light },
  content: { padding: 20, gap: 4 },
  amountCard: { backgroundColor: Colors.primary, borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: 20 },
  amountLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: 6 },
  amount: { fontSize: 36, fontWeight: '700', color: '#fff' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border.light },
  rowLabel: { fontSize: 14, color: Colors.text.secondary.light },
  rowValue: { fontSize: 15, fontWeight: '500', color: Colors.text.primary.light, maxWidth: '60%', textAlign: 'right' },
});
