import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Platform } from 'react-native';
import { router } from 'expo-router';
import { ProgressDots } from '@/components/onboarding/ProgressDots';
import { Button } from '@/components/ui/Button';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import { useUserStore } from '@/store/useUserStore';
import { Colors } from '@/constants/colors';
import { createUserProfile, completeOnboarding } from '@/repositories/UserProfileRepository';
import { seedDefaultCategories } from '@/repositories/CategoryRepository';
import { requestNotificationPermission } from '@/services/notifications';
import { checkSmsPermission, requestSmsPermission } from '@/modules/sms/SmsReader.android';
import { registerSmsBackgroundTask } from '@/modules/sms/SmsBackgroundTask';
import { runSmsImport } from '@/modules/sms/SmsImportService';

type PermissionStatus = 'idle' | 'granted' | 'denied';

export default function Permissions() {
  const { goals, monthlyIncome, currencyCode, reset } = useOnboardingStore();
  const setProfile = useUserStore((s) => s.setProfile);
  const [smsStatus, setSmsStatus] = useState<PermissionStatus>('idle');
  const [notifStatus, setNotifStatus] = useState<PermissionStatus>('idle');
  const [loading, setLoading] = useState(false);

  const isAndroid = Platform.OS === 'android';

  async function handleSmsPermission() {
    const granted = await requestSmsPermission();
    setSmsStatus(granted ? 'granted' : 'denied');
  }

  async function handleNotifPermission() {
    const granted = await requestNotificationPermission();
    setNotifStatus(granted ? 'granted' : 'denied');
  }

  async function handleGetStarted() {
    setLoading(true);
    try {
      await seedDefaultCategories();
      const profile = await createUserProfile({
        monthlyIncome: parseFloat(monthlyIncome) || 0,
        currencyCode,
        goals,
      });
      const smsEnabled = isAndroid && smsStatus === 'granted';
      const notifEnabled = notifStatus === 'granted';
      await completeOnboarding(profile.id, smsEnabled, notifEnabled);
      setProfile({
        id: profile.id,
        monthlyIncome: parseFloat(monthlyIncome) || 0,
        currencyCode,
        smsImportEnabled: smsEnabled,
        notificationsEnabled: notifEnabled,
        onboardingCompleted: true,
      });
      if (smsEnabled) {
        await registerSmsBackgroundTask();
        runSmsImport(); // non-blocking initial scan
      }
      reset();
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Onboarding completion error:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <ProgressDots total={3} current={2} />
        <Text style={styles.title}>Set Up Permissions</Text>
        <Text style={styles.subtitle}>These help us track your expenses automatically.</Text>

        {isAndroid ? (
          <PermissionRow
            emoji="📱"
            title="Bank SMS Auto-Import"
            description="Read bank SMS alerts to auto-detect transactions. OTPs are always filtered out. SMS data never leaves your device."
            status={smsStatus}
            onGrant={handleSmsPermission}
          />
        ) : (
          <View style={styles.iosNote}>
            <Text style={styles.iosNoteText}>
              📱 SMS auto-import is not available on iOS. You can add expenses manually or scan receipts.
            </Text>
          </View>
        )}

        <PermissionRow
          emoji="🔔"
          title="Notifications"
          description="Weekly spending summaries and budget alerts when you're close to your limit."
          status={notifStatus}
          onGrant={handleNotifPermission}
        />

        <View style={styles.privacyNote}>
          <Text style={styles.privacyText}>
            🔒 All data is stored locally on your device and never uploaded to any server.
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Button label="Get Started" onPress={handleGetStarted} loading={loading} />
        <Button
          label="Skip for now"
          variant="ghost"
          onPress={handleGetStarted}
          style={styles.skipButton}
        />
      </View>
    </SafeAreaView>
  );
}

function PermissionRow({
  emoji,
  title,
  description,
  status,
  onGrant,
}: {
  emoji: string;
  title: string;
  description: string;
  status: PermissionStatus;
  onGrant: () => void;
}) {
  return (
    <View style={styles.permRow}>
      <Text style={styles.permEmoji}>{emoji}</Text>
      <View style={styles.permContent}>
        <Text style={styles.permTitle}>{title}</Text>
        <Text style={styles.permDesc}>{description}</Text>
        {status === 'idle' && (
          <Button label="Grant Access" variant="secondary" onPress={onGrant} style={styles.grantBtn} />
        )}
        {status === 'granted' && <Text style={styles.statusGranted}>✓ Granted</Text>}
        {status === 'denied' && <Text style={styles.statusDenied}>✗ Denied — can be enabled in Settings</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.light },
  content: { flex: 1, padding: 24, gap: 24 },
  title: { fontSize: 28, fontWeight: '700', color: Colors.text.primary.light, marginTop: 24 },
  subtitle: { fontSize: 15, color: Colors.text.secondary.light, lineHeight: 22 },
  permRow: { flexDirection: 'row', gap: 16, backgroundColor: Colors.surface.light, padding: 16, borderRadius: 14, borderWidth: 1, borderColor: Colors.border.light },
  permEmoji: { fontSize: 32 },
  permContent: { flex: 1, gap: 8 },
  permTitle: { fontSize: 15, fontWeight: '600', color: Colors.text.primary.light },
  permDesc: { fontSize: 13, color: Colors.text.secondary.light, lineHeight: 18 },
  grantBtn: { paddingVertical: 8, paddingHorizontal: 16, marginTop: 4, alignSelf: 'flex-start' },
  statusGranted: { fontSize: 13, color: Colors.success, fontWeight: '600' },
  statusDenied: { fontSize: 12, color: Colors.text.secondary.light },
  iosNote: { backgroundColor: '#f0f9ff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#bae6fd' },
  iosNoteText: { fontSize: 14, color: '#0369a1', lineHeight: 20 },
  privacyNote: { backgroundColor: '#f0fdf4', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#bbf7d0' },
  privacyText: { fontSize: 13, color: '#166534', lineHeight: 20 },
  footer: { padding: 24, paddingBottom: 32, gap: 8 },
  skipButton: { paddingVertical: 10 },
});
