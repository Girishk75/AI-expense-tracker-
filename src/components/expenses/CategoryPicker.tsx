import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Category from '@/db/models/Category';
import { getAllCategories } from '@/repositories/CategoryRepository';
import { Colors } from '@/constants/colors';

type CategoryPickerProps = {
  value: string;
  onChange: (categoryId: string) => void;
  error?: string;
};

export function CategoryPicker({ value, onChange, error }: CategoryPickerProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);
  const selected = categories.find((c) => c.id === value);

  useEffect(() => {
    getAllCategories().then(setCategories);
  }, []);

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.label}>Category</Text>
        <TouchableOpacity
          style={[styles.trigger, error ? styles.triggerError : null]}
          onPress={() => setOpen(true)}
        >
          {selected ? (
            <View style={styles.selectedRow}>
              <View style={[styles.colorDot, { backgroundColor: selected.color }]} />
              <Text style={styles.selectedText}>{selected.name}</Text>
            </View>
          ) : (
            <Text style={styles.placeholder}>Select category</Text>
          )}
          <Ionicons name="chevron-down" size={18} color={Colors.text.secondary.light} />
        </TouchableOpacity>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>

      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Category</Text>
            <TouchableOpacity onPress={() => setOpen(false)}>
              <Ionicons name="close" size={24} color={Colors.text.primary.light} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={categories}
            keyExtractor={(c) => c.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.catItem, item.id === value && styles.catItemActive]}
                onPress={() => { onChange(item.id); setOpen(false); }}
              >
                <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                <Text style={styles.catName}>{item.name}</Text>
                {item.id === value && <Ionicons name="checkmark" size={18} color={Colors.primary} />}
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '500', color: Colors.text.primary.light, marginBottom: 6 },
  trigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border.light,
    borderRadius: 10,
    padding: 14,
    backgroundColor: Colors.surface.light,
  },
  triggerError: { borderColor: Colors.danger },
  selectedRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  colorDot: { width: 12, height: 12, borderRadius: 6 },
  selectedText: { fontSize: 15, color: Colors.text.primary.light },
  placeholder: { fontSize: 15, color: Colors.text.secondary.light },
  errorText: { fontSize: 12, color: Colors.danger, marginTop: 4 },
  modal: { flex: 1, backgroundColor: Colors.background.light },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: Colors.border.light },
  modalTitle: { fontSize: 18, fontWeight: '600', color: Colors.text.primary.light },
  catItem: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border.light },
  catItemActive: { backgroundColor: '#eef2ff' },
  catName: { flex: 1, fontSize: 15, color: Colors.text.primary.light },
});
