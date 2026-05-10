import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { database } from '@/db';
import StagedTransaction from '@/db/models/StagedTransaction';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CategoryPicker } from '@/components/expenses/CategoryPicker';
import { expenseSchema, ExpenseFormData } from '@/utils/validation';
import { createExpense } from '@/repositories/ExpenseRepository';
import { confirmStagedTransaction, rejectStagedTransaction } from '@/repositories/StagedTransactionRepository';
import { useUserStore } from '@/store/useUserStore';
import { Colors } from '@/constants/colors';

export default function SmsConfirmScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { currencyCode } = useUserStore();
  const [tx, setTx] = useState<StagedTransaction | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    database.get<StagedTransaction>('staged_transactions').find(id).then(setTx).catch(console.error);
  }, [id]);

  const { control, handleSubmit, formState: { errors } } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    values: tx
      ? {
          amount: tx.amount.toString(),
          categoryId: '',
          vendor: tx.merchant ?? '',
          note: tx.accountLast4 ? `Account ••••${tx.accountLast4}` : '',
          transactionDate: new Date(tx.smsTimestamp),
        }
      : undefined,
  });

  async function onSave(data: ExpenseFormData) {
    if (!id || !tx) return;
    setSaving(true);
    try {
      const expense = await createExpense({
        amount: parseFloat(data.amount),
        currencyCode: tx.currency || currencyCode,
        categoryId: data.categoryId,
        vendor: data.vendor,
        note: data.note,
        entryMethod: 'sms',
        source: 'sms',
        transactionDate: data.transactionDate,
      });
      await confirmStagedTransaction(id, expense.id);
      router.back();
    } catch {
      Alert.alert('Error', 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleReject() {
    if (!id) return;
    await rejectStagedTransaction(id);
    router.back();
  }

  if (!tx) return <SafeAreaView style={styles.safe}><View style={styles.loading}><Text>Loading...</Text></View></SafeAreaView>;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary.light} />
        </TouchableOpacity>
        <Text style={styles.title}>Review Transaction</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View style={styles.smsPreview}>
          <Text style={styles.smsLabel}>Original SMS</Text>
          <Text style={styles.smsBody}>{tx.smsBody || 'SMS content cleared for privacy.'}</Text>
        </View>

        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, value } }) => (
            <Input label="Amount" keyboardType="decimal-pad" value={value} onChangeText={onChange} error={errors.amount?.message} />
          )}
        />

        <Controller
          control={control}
          name="categoryId"
          render={({ field: { onChange, value } }) => (
            <CategoryPicker value={value} onChange={onChange} error={errors.categoryId?.message} />
          )}
        />

        <Controller
          control={control}
          name="vendor"
          render={({ field: { onChange, value } }) => (
            <Input label="Merchant" value={value} onChangeText={onChange} />
          )}
        />

        <Controller
          control={control}
          name="note"
          render={({ field: { onChange, value } }) => (
            <Input label="Note" value={value} onChangeText={onChange} />
          )}
        />
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Save as Expense" onPress={handleSubmit(onSave)} loading={saving} />
        <Button label="Reject" variant="danger" onPress={handleReject} style={{ marginTop: 8 }} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.light },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: Colors.border.light },
  title: { fontSize: 18, fontWeight: '600', color: Colors.text.primary.light },
  form: { padding: 20, gap: 4 },
  smsPreview: { backgroundColor: '#f8fafc', borderRadius: 10, padding: 14, marginBottom: 20, borderWidth: 1, borderColor: Colors.border.light },
  smsLabel: { fontSize: 11, fontWeight: '600', color: Colors.text.secondary.light, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  smsBody: { fontSize: 13, color: Colors.text.primary.light, lineHeight: 18 },
  footer: { padding: 20, paddingBottom: 32 },
});
