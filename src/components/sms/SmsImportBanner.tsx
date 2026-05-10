import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePendingSmsCount } from '@/hooks/usePendingSmsTransactions';
import { useUIStore } from '@/store/useUIStore';
import { Colors } from '@/constants/colors';

export function SmsImportBanner() {
  const count = usePendingSmsCount();
  const { smsImportBannerDismissed, dismissSmsImportBanner } = useUIStore();

  if (count === 0 || smsImportBannerDismissed) return null;

  return (
    <TouchableOpacity
      style={styles.banner}
      onPress={() => router.push('/(tabs)/sms-import')}
      activeOpacity={0.85}
    >
      <Ionicons name="phone-portrait" size={20} color={Colors.primary} />
      <Text style={styles.text}>
        {count} bank transaction{count > 1 ? 's' : ''} ready to review
      </Text>
      <View style={styles.rightRow}>
        <Text style={styles.arrow}>→</Text>
        <TouchableOpacity onPress={dismissSmsImportBanner} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="close" size={16} color={Colors.text.secondary.light} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#eef2ff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
  },
  text: { flex: 1, fontSize: 14, color: Colors.text.primary.light, fontWeight: '500' },
  rightRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  arrow: { fontSize: 16, color: Colors.primary, fontWeight: '700' },
});
