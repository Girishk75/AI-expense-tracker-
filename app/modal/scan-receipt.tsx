import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { processReceiptImage } from '@/services/ocr';
import { Colors } from '@/constants/colors';

export default function ScanReceiptModal() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  async function handleCapture() {
    if (!cameraRef.current || scanning) return;
    setScanning(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ base64: false, quality: 0.8 });
      if (!photo?.uri) return;
      const extracted = await processReceiptImage(photo.uri);
      router.dismiss();
      router.push({
        pathname: '/modal/add-manual',
        params: {
          prefillAmount: extracted.amount?.toString() ?? '',
          prefillVendor: extracted.vendor ?? '',
          entryMethod: 'scan',
        },
      });
    } catch (error) {
      Alert.alert('Scan failed', 'Could not process the receipt. Please try again or enter manually.');
    } finally {
      setScanning(false);
    }
  }

  if (!permission) return <View style={styles.safe} />;

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.permContainer}>
          <Ionicons name="camera-outline" size={64} color={Colors.text.secondary.light} />
          <Text style={styles.permTitle}>Camera Access Needed</Text>
          <Text style={styles.permDesc}>We need camera access to scan receipts.</Text>
          <TouchableOpacity style={styles.permButton} onPress={requestPermission}>
            <Text style={styles.permButtonText}>Grant Access</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.dismiss()} style={{ marginTop: 16 }}>
            <Text style={styles.cancel}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.safe}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back">
        <SafeAreaView style={styles.overlay}>
          <TouchableOpacity style={styles.closeButton} onPress={() => router.dismiss()}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>

          <View style={styles.frameGuide}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>

          <Text style={styles.hint}>Point at the total amount on your receipt</Text>

          <TouchableOpacity
            style={[styles.shutterButton, scanning && styles.shutterDisabled]}
            onPress={handleCapture}
            disabled={scanning}
          >
            {scanning ? (
              <Text style={styles.scanningText}>Processing...</Text>
            ) : (
              <View style={styles.shutterInner} />
            )}
          </TouchableOpacity>
        </SafeAreaView>
      </CameraView>
    </View>
  );
}

const CORNER_SIZE = 24;
const CORNER_THICKNESS = 3;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#000' },
  overlay: { flex: 1, justifyContent: 'space-between', alignItems: 'center', padding: 24 },
  closeButton: { alignSelf: 'flex-start', padding: 4 },
  frameGuide: {
    width: '85%',
    height: 260,
    position: 'relative',
  },
  corner: { position: 'absolute', width: CORNER_SIZE, height: CORNER_SIZE, borderColor: '#fff', borderWidth: CORNER_THICKNESS },
  topLeft: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  topRight: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  bottomLeft: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  bottomRight: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  hint: { color: 'rgba(255,255,255,0.8)', fontSize: 14, textAlign: 'center' },
  shutterButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  shutterDisabled: { opacity: 0.5 },
  shutterInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#fff' },
  scanningText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  permContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  permTitle: { fontSize: 22, fontWeight: '700', color: Colors.text.primary.light, textAlign: 'center' },
  permDesc: { fontSize: 15, color: Colors.text.secondary.light, textAlign: 'center' },
  permButton: { backgroundColor: Colors.primary, paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12, marginTop: 8 },
  permButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  cancel: { color: Colors.text.secondary.light, fontSize: 15 },
});
