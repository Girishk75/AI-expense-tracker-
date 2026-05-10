import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CategoryPicker } from '@/components/expenses/CategoryPicker';
import { expenseSchema, ExpenseFormData } from '@/utils/validation';
import { createExpense } from '@/repositories/ExpenseRepository';
import { useUserStore } from '@/store/useUserStore';
import { Colors } from '@/constants/colors';

export default function AddManualModal() {
  const { currencyCode } = useUserStore();
  const [saving, setSaving] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: '',
      categoryId: '',
      vendor: '',
      note: '',
      transactionDate: new Date(),
    },
  });

  async function onSubmit(data: ExpenseFormData) {
    setSaving(true);
    try {
      await createExpense({
        amount: parseFloat(data.amount),
        currencyCode,
        categoryId: data.categoryId,
        vendor: data.vendor,
        note: data.note,
        entryMethod: 'manual',
        source: 'manual',
        transactionDate: data.transactionDate,
      });
      router.dismiss();
    } catch (error) {
      console.error('Save expense error:', error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.dismiss()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="close" size={24} color={Colors.text.primary.light} />
        </TouchableOpacity>
        <Text style={styles.title}>Add Expense</Text>
        <TouchableOpacity onPress={() => router.push('/modal/scan-receipt')}>
          <Ionicons name="camera" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Amount"
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={value}
              onChangeText={onChange}
              error={errors.amount?.message}
              prefix={currencyCode === 'INR' ? '₹' : currencyCode}
              autoFocus
            />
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
            <Input
              label="Merchant / Vendor"
              placeholder="e.g. Swiggy, Amazon"
              value={value}
              onChangeText={onChange}
            />
          )}
        />

        <Controller
          control={control}
          name="note"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Note (optional)"
              placeholder="Add a note"
              value={value}
              onChangeText={onChange}
              multiline
              numberOfLines={2}
              error={errors.note?.message}
            />
          )}
        />
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Save Expense" onPress={handleSubmit(onSubmit)} loading={saving} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.light },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  title: { fontSize: 18, fontWeight: '600', color: Colors.text.primary.light },
  form: { padding: 20, paddingBottom: 40 },
  footer: { padding: 20, paddingBottom: 32 },
});
