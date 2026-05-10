import * as SecureStore from 'expo-secure-store';
import { isOtpMessage } from './OtpFilter';
import { isBankSender } from './BankSenderFilter';
import { parseSmsTransaction } from './TransactionParser';
import { readSmsInbox, isSupported } from './SmsReader.android';
import {
  findBySmsId,
  createStagedTransaction,
  getPendingCount,
} from '@/repositories/StagedTransactionRepository';
import { scheduleNewSmsImportNotification } from '@/services/notifications';

const LAST_IMPORT_KEY = 'sms_last_import_timestamp';

// In-memory content fingerprint cache to deduplicate BroadcastReceiver events
const recentFingerprints = new Set<string>();
const MAX_FINGERPRINT_CACHE = 50;

function buildFingerprint(body: string, sender: string, timestamp: number): string {
  const roundedTs = Math.floor(timestamp / 60000) * 60000;
  return `${sender}::${roundedTs}::${body.slice(0, 50)}`;
}

async function getLastImportTimestamp(): Promise<number> {
  try {
    const val = await SecureStore.getItemAsync(LAST_IMPORT_KEY);
    return val ? parseInt(val, 10) : Date.now() - 30 * 24 * 60 * 60 * 1000;
  } catch {
    return Date.now() - 30 * 24 * 60 * 60 * 1000;
  }
}

async function setLastImportTimestamp(ts: number): Promise<void> {
  try {
    await SecureStore.setItemAsync(LAST_IMPORT_KEY, ts.toString());
  } catch {}
}

async function processRawSms(sms: {
  _id: string;
  address: string;
  body: string;
  date: number;
}): Promise<boolean> {
  // Layer 1: OTP filter
  if (isOtpMessage(sms.body)) return false;

  // Layer 2: Bank sender filter
  if (!isBankSender(sms.address, sms.body)) return false;

  // Layer 3a: SMS ID dedup
  const existing = await findBySmsId(sms._id);
  if (existing) return false;

  // Layer 3b: Content fingerprint dedup
  const fingerprint = buildFingerprint(sms.body, sms.address, sms.date);
  if (recentFingerprints.has(fingerprint)) return false;

  // Parse transaction
  const parsed = parseSmsTransaction(sms._id, sms.body, sms.date);
  if (!parsed || parsed.amount <= 0) return false;

  // Stage it
  await createStagedTransaction({
    smsId: parsed.smsId,
    smsBody: parsed.rawSmsBody,
    smsTimestamp: parsed.smsTimestamp,
    amount: parsed.amount,
    currency: parsed.currency,
    transactionType: parsed.type,
    merchant: parsed.merchant ?? '',
    accountLast4: parsed.accountLast4 ?? '',
    confidence: parsed.confidence,
  });

  // Update fingerprint cache
  if (recentFingerprints.size >= MAX_FINGERPRINT_CACHE) {
    const first = recentFingerprints.values().next().value;
    if (first) recentFingerprints.delete(first);
  }
  recentFingerprints.add(fingerprint);

  return true;
}

export async function runSmsImport(options?: { since?: number }): Promise<number> {
  if (!isSupported) return 0;

  const since = options?.since ?? (await getLastImportTimestamp());
  let imported = 0;

  try {
    const smsList = await readSmsInbox({
      box: 'inbox',
      minDate: since,
      maxCount: 500,
    });

    for (const sms of smsList) {
      const wasImported = await processRawSms(sms);
      if (wasImported) imported++;
    }

    if (smsList.length > 0) {
      const newest = Math.max(...smsList.map((s) => s.date));
      await setLastImportTimestamp(newest + 1);
    }

    if (imported > 0) {
      const total = await getPendingCount();
      await scheduleNewSmsImportNotification(total);
    }
  } catch (error) {
    console.error('SMS import error:', error);
  }

  return imported;
}

// Called by the BroadcastReceiver bridge for real-time SMS
export async function handleIncomingSms(sms: {
  _id: string;
  address: string;
  body: string;
  date: number;
}): Promise<void> {
  const wasImported = await processRawSms(sms);
  if (wasImported) {
    const total = await getPendingCount();
    await scheduleNewSmsImportNotification(total);
  }
}
