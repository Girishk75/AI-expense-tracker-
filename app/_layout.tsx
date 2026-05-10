import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreen from 'expo-splash-screen';
import { StyleSheet } from 'react-native';
import { getUserProfile } from '@/repositories/UserProfileRepository';
import { useUserStore } from '@/store/useUserStore';
import { initEncryption } from '@/services/encryption';
import { seedDefaultCategories } from '@/repositories/CategoryRepository';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const setProfile = useUserStore((s) => s.setProfile);

  useEffect(() => {
    async function init() {
      try {
        await initEncryption();
        const profile = await getUserProfile();
        if (profile && profile.onboardingCompleted) {
          setProfile({
            id: profile.id,
            monthlyIncome: profile.monthlyIncome,
            currencyCode: profile.currencyCode,
            smsImportEnabled: profile.smsImportEnabled,
            notificationsEnabled: profile.notificationsEnabled,
            onboardingCompleted: true,
          });
          await seedDefaultCategories();
          setIsOnboarded(true);
        }
      } catch (error) {
        console.error('App init error:', error);
      } finally {
        setReady(true);
        await SplashScreen.hideAsync();
      }
    }
    init();
  }, []);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <Stack screenOptions={{ headerShown: false }}>
        {isOnboarded ? (
          <Stack.Screen name="(tabs)" />
        ) : (
          <Stack.Screen name="(onboarding)" />
        )}
        <Stack.Screen name="modal/add-manual" options={{ presentation: 'modal' }} />
        <Stack.Screen name="modal/scan-receipt" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="modal/expense-detail" options={{ presentation: 'modal' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
