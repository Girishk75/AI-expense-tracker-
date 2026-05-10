import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Switch, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUserStore } from '@/store/useUserStore';
import { updateProfile } from '@/repositories/UserProfileRepository';
import { clearEncryptionKey } from '@/services/encryption';
import { clearAllNotifications } from '@/services/notifications';
import { clearRejected } from '@/repositories/StagedTransactionRepository';
import { runSmsImport } from '@/modules/sms/SmsImportService';
import { formatAmount } from '@/constants/currencies';
import { Colors } from '@/constants/colors';

export default function SettingsScreen() {
  const { profileId, monthlyIncome, currencyCode, smsImportEnabled, notificationsEnabled, setSmsImportEnabled, setNotificationsEnabled } = useUserStore();
  const [scanning, setScanning] = useState(false);

  async function toggleSms(value: boolean) {
    setSmsImportEnabled(value);
    if (profileId) await updateProfile(profileId, { smsImportEnabled: value });
  }

  async function toggleNotifications(value: boolean) {
    setNotificationsEnabled(value);
    if (profileId) await updateProfile(profileId, { notificationsEnabled: value });
  }

  async function handleRescan() {
    setScanning(true);
    const count = await runSmsImport({ since: Date.now() - 30 * 24 * 60 * 60 * 1000 });
    setScanning(false);
    Alert.alert('Scan complete', `Found ${count} new transaction${count !== 1 ? 's' : ''}.`);
  }

  async function handleClearRejected() {
    await clearRejected();
    Alert.alert('Done', 'Rejected transactions cleared.');
  }

  async function handleClearData() {
    Alert.alert(
      'Delete All Data',
      'This will permanently delete all expenses, budgets, and your profile. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await clearEncryptionKey();
            await clearAllNotifications();
            Alert.alert('Done', 'All data deleted. Please restart the app.');
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        <Section title="Profile">
          <SettingRow icon="wallet-outline" label="Monthly Income" value={formatAmount(monthlyIncome, currencyCode)} />
          <SettingRow icon="cash-outline" label="Currency" value={currencyCode} />
        </Section>

        {Platform.OS === 'android' && (
          <Section title="SMS Import">
            <SwitchRow
              icon="chatbubble-ellipses-outline"
              label="Auto-import bank SMS"
              value={smsImportEnabled}
              onToggle={toggleSms}
            />
            <TouchableOpacity style={styles.actionRow} onPress={handleRescan} disabled={scanning}>
              <Ionicons name="refresh-outline" size={20} color={Colors.primary} />
              <Text style={styles.actionLabel}>{scanning ? 'Scanning...' : 'Re-scan last 30 days'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionRow} onPress={handleClearRejected}>
              <Ionicons name="trash-outline" size={20} color={Colors.text.secondary.light} />
              <Text style={[styles.actionLabel, { color: Colors.text.secondary.light }]}>Clear rejected transactions</Text>
            </TouchableOpacity>
          </Section>
        )}

        <Section title="Notifications">
          <SwitchRow
            icon="notifications-outline"
            label="Weekly summary & budget alerts"
            value={notificationsEnabled}
            onToggle={toggleNotifications}
          />
        </Section>

        <Section title="Privacy & Data">
          <TouchableOpacity style={styles.actionRow} onPress={handleClearData}>
            <Ionicons name="warning-outline" size={20} color={Colors.danger} />
            <Text style={[styles.actionLabel, { color: Colors.danger }]}>Delete all data</Text>
          </TouchableOpacity>
          <View style={styles.privacyNote}>
            <Text style={styles.privacyText}>
              🔒 All data is stored locally on this device. Nothing is ever uploaded to any server.
            </Text>
          </View>
        </Section>

        <Text style={styles.version}>AI Expense Tracker v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function SettingRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon as any} size={20} color={Colors.text.secondary.light} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

function SwitchRow({ icon, label, value, onToggle }: { icon: string; label: string; value: boolean; onToggle: (v: boolean) => void }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon as any} size={20} color={Colors.text.secondary.light} />
      <Text style={[styles.rowLabel, { flex: 1 }]}>{label}</Text>
      <Switch value={value} onValueChange={onToggle} trackColor={{ true: Colors.primary }} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.light },
  scroll: { padding: 20, paddingBottom: 60 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.text.primary.light, marginBottom: 24 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: Colors.text.secondary.light, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10, paddingLeft: 4 },
  sectionCard: { backgroundColor: Colors.surface.light, borderRadius: 14, borderWidth: 1, borderColor: Colors.border.light, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border.light },
  rowLabel: { fontSize: 15, color: Colors.text.primary.light },
  rowValue: { fontSize: 14, color: Colors.text.secondary.light, marginLeft: 'auto' },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border.light },
  actionLabel: { fontSize: 15, color: Colors.primary },
  privacyNote: { padding: 16 },
  privacyText: { fontSize: 13, color: Colors.text.secondary.light, lineHeight: 20 },
  version: { textAlign: 'center', fontSize: 13, color: Colors.text.muted.light, marginTop: 8 },
});
