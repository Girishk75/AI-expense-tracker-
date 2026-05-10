import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ProgressDots } from '@/components/onboarding/ProgressDots';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import { onboardingFinancialSchema, OnboardingFinancialData } from '@/utils/validation';
import { CURRENCIES } from '@/constants/currencies';
import { Colors } from '@/constants/colors';

export default function FinancialSetup() {
  const { monthlyIncome, currencyCode, setMonthlyIncome, setCurrencyCode } = useOnboardingStore();
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<OnboardingFinancialData>({
    resolver: zodResolver(onboardingFinancialSchema),
    defaultValues: { monthlyIncome, currencyCode },
  });

  function onSubmit(data: OnboardingFinancialData) {
    setMonthlyIncome(data.monthlyIncome);
    setCurrencyCode(data.currencyCode);
    router.push('/(onboarding)/permissions');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <ProgressDots total={3} current={1} />
        <Text style={styles.title}>Financial Setup</Text>
        <Text style={styles.subtitle}>Set your monthly income so we can track your balance.</Text>

        <Controller
          control={control}
          name="monthlyIncome"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Monthly Income"
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={value}
              onChangeText={onChange}
              error={errors.monthlyIncome?.message}
              prefix={CURRENCIES.find((c) => c.code === currencyCode)?.symbol}
            />
          )}
        />

        <Text style={styles.currencyLabel}>Currency</Text>
        <TouchableOpacity
          style={styles.currencyButton}
          onPress={() => setShowCurrencyPicker(!showCurrencyPicker)}
        >
          <Text style={styles.currencyValue}>
            {currencyCode} — {CURRENCIES.find((c) => c.code === currencyCode)?.name}
          </Text>
          <Text style={styles.chevron}>{showCurrencyPicker ? '▲' : '▼'}</Text>
        </TouchableOpacity>

        {showCurrencyPicker && (
          <Controller
            control={control}
            name="currencyCode"
            render={({ field: { onChange } }) => (
              <FlatList
                data={CURRENCIES}
                keyExtractor={(item) => item.code}
                style={styles.currencyList}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.currencyItem, item.code === currencyCode && styles.currencyItemActive]}
                    onPress={() => {
                      setCurrencyCode(item.code);
                      onChange(item.code);
                      setShowCurrencyPicker(false);
                    }}
                  >
                    <Text style={styles.currencyItemText}>{item.symbol} {item.name}</Text>
                    <Text style={styles.currencyCode}>{item.code}</Text>
                  </TouchableOpacity>
                )}
              />
            )}
          />
        )}
      </View>

      <View style={styles.footer}>
        <Button label="Next" onPress={handleSubmit(onSubmit)} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.light },
  content: { flex: 1, padding: 24, gap: 20 },
  title: { fontSize: 28, fontWeight: '700', color: Colors.text.primary.light, marginTop: 24 },
  subtitle: { fontSize: 15, color: Colors.text.secondary.light, lineHeight: 22, marginBottom: 4 },
  currencyLabel: { fontSize: 14, fontWeight: '500', color: Colors.text.primary.light },
  currencyButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border.light,
    borderRadius: 10,
    padding: 14,
    backgroundColor: Colors.surface.light,
  },
  currencyValue: { fontSize: 15, color: Colors.text.primary.light },
  chevron: { color: Colors.text.secondary.light },
  currencyList: { maxHeight: 220, borderRadius: 10, borderWidth: 1, borderColor: Colors.border.light },
  currencyItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 14 },
  currencyItemActive: { backgroundColor: '#eef2ff' },
  currencyItemText: { fontSize: 14, color: Colors.text.primary.light },
  currencyCode: { fontSize: 13, color: Colors.text.secondary.light, fontWeight: '600' },
  footer: { padding: 24, paddingBottom: 32 },
});
