import React from 'react';
import { View, TextInput, Text, StyleSheet, TextInputProps } from 'react-native';
import { Colors } from '@/constants/colors';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  prefix?: string;
};

export function Input({ label, error, prefix, style, ...props }: InputProps) {
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputRow, error ? styles.inputError : null]}>
        {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={Colors.text.secondary.light}
          {...props}
        />
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '500', color: Colors.text.primary.light, marginBottom: 6 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border.light,
    borderRadius: 10,
    backgroundColor: Colors.surface.light,
    paddingHorizontal: 12,
  },
  inputError: { borderColor: Colors.danger },
  prefix: { fontSize: 16, color: Colors.text.secondary.light, marginRight: 6 },
  input: { flex: 1, fontSize: 16, color: Colors.text.primary.light, paddingVertical: 12 },
  errorText: { fontSize: 12, color: Colors.danger, marginTop: 4 },
});
