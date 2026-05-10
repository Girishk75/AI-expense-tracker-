import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StagedTransaction from '@/db/models/StagedTransaction';
import { formatAmount } from '@/constants/currencies';
import { formatTransactionDate, formatTransactionTime } from '@/utils/date';
import { Colors } from '@/constants/colors';

type Props = {
  transaction: StagedTransaction;
  onConfirm: (id: string) => void;
  onReject: (id: string) => void;
  onEdit: (id: string) => void;
};

const CONFIDENCE_COLOR: Record<string, string> = {
  high: Colors.success,
  medium: Colors.warning,
  low: Colors.danger,
};

export function SmsTransactionCard({ transaction, onConfirm, onReject, onEdit }: Props) {
  const isDebit = transaction.transactionType === 'debit';

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={[styles.typeIcon, { backgroundColor: isDebit ? '#fef2f2' : '#f0fdf4' }]}>
          <Ionicons
            name={isDebit ? 'arrow-down' : 'arrow-up'}
            size={20}
            color={isDebit ? Colors.debit : Colors.credit}
          />
        </View>

        <View style={styles.info}>
          <Text style={styles.amount}>
            {isDebit ? '- ' : '+ '}
            {formatAmount(transaction.amount, transaction.currency)}
          </Text>
          {transaction.merchant ? (
            <Text style={styles.merchant} numberOfLines={1}>{transaction.merchant}</Text>
          ) : (
            <Text style={styles.unknownMerchant}>Unknown merchant</Text>
          )}
          <View style={styles.meta}>
            {transaction.accountLast4 ? (
              <Text style={styles.account}>••••{transaction.accountLast4}</Text>
            ) : null}
            <Text style={styles.date}>{formatTransactionDate(transaction.smsTimestamp)}</Text>
            <Text style={styles.time}>{formatTransactionTime(transaction.smsTimestamp)}</Text>
          </View>
        </View>

        <View style={[styles.confidenceDot, { backgroundColor: CONFIDENCE_COLOR[transaction.confidence] }]} />
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.rejectBtn} onPress={() => onReject(transaction.id)}>
          <Text style={styles.rejectText}>Reject</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.editBtn} onPress={() => onEdit(transaction.id)}>
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.confirmBtn} onPress={() => onConfirm(transaction.id)}>
          <Text style={styles.confirmText}>Confirm</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface.light,
    borderRadius: 14,
    marginBottom: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border.light,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
  typeIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  amount: { fontSize: 18, fontWeight: '700', color: Colors.text.primary.light, marginBottom: 2 },
  merchant: { fontSize: 14, fontWeight: '500', color: Colors.text.primary.light, marginBottom: 4 },
  unknownMerchant: { fontSize: 14, color: Colors.text.secondary.light, fontStyle: 'italic', marginBottom: 4 },
  meta: { flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  account: { fontSize: 12, color: Colors.text.secondary.light, fontFamily: 'monospace' },
  date: { fontSize: 12, color: Colors.text.secondary.light },
  time: { fontSize: 12, color: Colors.text.muted.light },
  confidenceDot: { width: 8, height: 8, borderRadius: 4, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8 },
  rejectBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: Colors.border.light, alignItems: 'center' },
  rejectText: { fontSize: 13, color: Colors.danger, fontWeight: '500' },
  editBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: Colors.primary, alignItems: 'center' },
  editText: { fontSize: 13, color: Colors.primary, fontWeight: '500' },
  confirmBtn: { flex: 1.5, paddingVertical: 8, borderRadius: 8, backgroundColor: Colors.primary, alignItems: 'center' },
  confirmText: { fontSize: 13, color: '#fff', fontWeight: '600' },
});
