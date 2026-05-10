import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SmsTransactionCard } from '@/components/sms/SmsTransactionCard';
import { useStagedTransactions } from '@/hooks/usePendingSmsTransactions';
import { confirmStagedTransaction, rejectStagedTransaction } from '@/repositories/StagedTransactionRepository';
import { createExpense } from '@/repositories/ExpenseRepository';
import { getAllCategories } from '@/repositories/CategoryRepository';
import { useUserStore } from '@/store/useUserStore';
import { Colors } from '@/constants/colors';

type TabType = 'pending' | 'confirmed' | 'rejected';

export default function SmsImportScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const { transactions, loading } = useStagedTransactions(activeTab);
  const { currencyCode } = useUserStore();

  const isAndroid = Platform.OS === 'android';

  async function handleConfirm(id: string) {
    try {
      const cats = await getAllCategories();
      const defaultCat = cats.find((c) => c.name === 'Other') ?? cats[0];
      const tx = transactions.find((t) => t.id === id);
      if (!tx || !defaultCat) return;

      const expense = await createExpense({
        amount: tx.amount,
        currencyCode: tx.currency || currencyCode,
        categoryId: defaultCat.id,
        vendor: tx.merchant,
        note: tx.accountLast4 ? `Account ••••${tx.accountLast4}` : '',
        entryMethod: 'sms',
        source: 'sms',
        transactionDate: new Date(tx.smsTimestamp),
      });
      await confirmStagedTransaction(id, expense.id);
    } catch (error) {
      Alert.alert('Error', 'Could not save transaction. Please try again.');
    }
  }

  async function handleReject(id: string) {
    await rejectStagedTransaction(id);
  }

  function handleEdit(id: string) {
    router.push({ pathname: '/(tabs)/sms-import/[id]', params: { id } });
  }

  if (!isAndroid) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.title}>Bank SMS Import</Text>
        </View>
        <View style={styles.iosContainer}>
          <Ionicons name="phone-portrait-outline" size={64} color={Colors.text.secondary.light} />
          <Text style={styles.iosTitle}>Not available on iOS</Text>
          <Text style={styles.iosDesc}>
            Apple does not allow apps to read SMS messages. Use manual entry or receipt scanning to add expenses.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Bank SMS Import</Text>
      </View>

      <View style={styles.tabs}>
        {(['pending', 'confirmed', 'rejected'] as TabType[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <SmsTransactionCard
            transaction={item}
            onConfirm={handleConfirm}
            onReject={handleReject}
            onEdit={handleEdit}
          />
        )}
        ListEmptyComponent={
          loading ? null : (
            <View style={styles.empty}>
              <Ionicons name="checkmark-circle-outline" size={48} color={Colors.text.secondary.light} />
              <Text style={styles.emptyText}>
                {activeTab === 'pending' ? 'All caught up! No transactions to review.' : `No ${activeTab} transactions.`}
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.light },
  header: { padding: 20, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.text.primary.light },
  tabs: { flexDirection: 'row', paddingHorizontal: 20, gap: 8, marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', backgroundColor: Colors.border.light },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: 13, fontWeight: '500', color: Colors.text.secondary.light },
  tabTextActive: { color: '#fff' },
  list: { paddingHorizontal: 20, paddingBottom: 40 },
  empty: { paddingVertical: 60, alignItems: 'center', gap: 12 },
  emptyText: { fontSize: 15, color: Colors.text.secondary.light, textAlign: 'center', paddingHorizontal: 32 },
  iosContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  iosTitle: { fontSize: 22, fontWeight: '700', color: Colors.text.primary.light, textAlign: 'center' },
  iosDesc: { fontSize: 15, color: Colors.text.secondary.light, textAlign: 'center', lineHeight: 22 },
});
