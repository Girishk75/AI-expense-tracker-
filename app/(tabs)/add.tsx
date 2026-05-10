// This screen is never rendered — the tab button directly opens the modal.
// Required as a placeholder for Expo Router's tab file-based routing.
import { useEffect } from 'react';
import { router } from 'expo-router';

export default function AddTab() {
  useEffect(() => {
    router.replace('/modal/add-manual');
  }, []);
  return null;
}
