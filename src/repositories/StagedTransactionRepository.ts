import { Q } from '@nozbe/watermelondb';
import { database } from '@/db';
import StagedTransaction, { StagedStatus, TransactionType, ConfidenceLevel } from '@/db/models/StagedTransaction';

const collection = database.get<StagedTransaction>('staged_transactions');

export async function findBySmsId(smsId: string): Promise<StagedTransaction | null> {
  const results = await collection.query(Q.where('sms_id', smsId)).fetch();
  return results[0] ?? null;
}

export async function createStagedTransaction(data: {
  smsId: string;
  smsBody: string;
  smsTimestamp: number;
  amount: number;
  currency: string;
  transactionType: TransactionType;
  merchant: string;
  accountLast4: string;
  confidence: ConfidenceLevel;
}): Promise<StagedTransaction> {
  return database.write(async () => {
    return collection.create((record) => {
      record.smsId = data.smsId;
      record.smsBody = data.smsBody;
      record.smsTimestamp = data.smsTimestamp;
      record.amount = data.amount;
      record.currency = data.currency;
      record.transactionType = data.transactionType;
      record.merchant = data.merchant;
      record.accountLast4 = data.accountLast4;
      record.confidence = data.confidence;
      record.status = 'pending';
      record.expenseId = '';
    });
  });
}

export async function confirmStagedTransaction(id: string, expenseId: string): Promise<void> {
  const staged = await collection.find(id);
  await database.write(async () => {
    await staged.update((record) => {
      record.status = 'confirmed';
      record.expenseId = expenseId;
      record.smsBody = ''; // Clear raw SMS for privacy
    });
  });
}

export async function rejectStagedTransaction(id: string): Promise<void> {
  const staged = await collection.find(id);
  await database.write(async () => {
    await staged.update((record) => {
      record.status = 'rejected';
      record.smsBody = '';
    });
  });
}

export async function getPendingTransactions(): Promise<StagedTransaction[]> {
  return collection
    .query(Q.where('status', 'pending'), Q.sortBy('sms_timestamp', Q.desc))
    .fetch();
}

export async function getPendingCount(): Promise<number> {
  return collection.query(Q.where('status', 'pending')).fetchCount();
}

export async function clearRejected(): Promise<void> {
  const rejected = await collection.query(Q.where('status', 'rejected')).fetch();
  await database.write(async () => {
    await database.batch(...rejected.map((r) => r.prepareDestroyPermanently()));
  });
}

export async function getAllStaged(status?: StagedStatus): Promise<StagedTransaction[]> {
  const query = status
    ? collection.query(Q.where('status', status), Q.sortBy('sms_timestamp', Q.desc))
    : collection.query(Q.sortBy('sms_timestamp', Q.desc));
  return query.fetch();
}
