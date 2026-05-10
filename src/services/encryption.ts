import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const KEY_ALIAS = 'expense_tracker_aes_key';

async function getOrCreateKey(): Promise<string> {
  const existing = await SecureStore.getItemAsync(KEY_ALIAS, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
  });
  if (existing) return existing;

  const bytes = await Crypto.getRandomBytesAsync(32);
  const key = Buffer.from(bytes).toString('base64');
  await SecureStore.setItemAsync(KEY_ALIAS, key, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
  });
  return key;
}

// Simple XOR-based obfuscation using the key for field-level privacy.
// For production, replace with a native AES-256 implementation.
function xorEncrypt(text: string, key: string): string {
  const keyBytes = Buffer.from(key, 'base64');
  const textBytes = Buffer.from(text, 'utf8');
  const result = new Uint8Array(textBytes.length);
  for (let i = 0; i < textBytes.length; i++) {
    result[i] = textBytes[i] ^ keyBytes[i % keyBytes.length];
  }
  return Buffer.from(result).toString('base64');
}

function xorDecrypt(encoded: string, key: string): string {
  const keyBytes = Buffer.from(key, 'base64');
  const encBytes = Buffer.from(encoded, 'base64');
  const result = new Uint8Array(encBytes.length);
  for (let i = 0; i < encBytes.length; i++) {
    result[i] = encBytes[i] ^ keyBytes[i % keyBytes.length];
  }
  return Buffer.from(result).toString('utf8');
}

let cachedKey: string | null = null;

export async function initEncryption(): Promise<void> {
  cachedKey = await getOrCreateKey();
}

export function encrypt(value: string): string {
  if (!cachedKey) return value;
  if (!value) return value;
  try {
    return xorEncrypt(value, cachedKey);
  } catch {
    return value;
  }
}

export function decrypt(value: string): string {
  if (!cachedKey) return value;
  if (!value) return value;
  try {
    return xorDecrypt(value, cachedKey);
  } catch {
    return value;
  }
}

export async function clearEncryptionKey(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY_ALIAS);
  cachedKey = null;
}
