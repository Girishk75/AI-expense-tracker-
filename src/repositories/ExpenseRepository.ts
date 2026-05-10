import { Q } from '@nozbe/watermelondb';
import { database } from '@/db';
import Expense from '@/db/models/Expense';
import { encrypt, decrypt } from '@/services/encryption';
import { scheduleBudgetAlert } from '@/services/notifications';
import { getBudgetForCategory } from './BudgetRepository';
import { format } from 'date-fns';

const collection = database.get<Expense>('expenses');

export type ExpenseCreateData = {
  amount: number;
  currencyCode: string;
  categoryId: string;
  note?: string;
  vendor?: string;
  receiptImagePath?: string;
  entryMethod: 'manual' | 'scan' | 'sms' | 'ai';
  source?: string;
  aiCategoryConfidence?: number;
  transactionDate: Date;
};

function encryptRecord(expense: Expense, data: Partial<ExpenseCreateData>) {
  if (data.amount !== undefined) expense.amount = data.amount;
  if (data.currencyCode !== undefined) expense.currencyCode = data.currencyCode;
  if (data.categoryId !== undefined) expense.categoryId = data.categoryId;
  if (data.note !== undefined) expense.note = encrypt(data.note);
  if (data.vendor !== undefined) expense.vendor = encrypt(data.vendor ?? '');
  if (data.receiptImagePath !== undefined) expense.receiptImagePath = data.receiptImagePath ?? '';
  if (data.entryMethod !== undefined) expense.entryMethod = data.entryMethod;
  if (data.source !== undefined) expense.source = data.source ?? '';
  if (data.aiCategoryConfidence !== undefined) expense.aiCategoryConfidence = data.aiCategoryConfidence ?? 0;
  if (data.transactionDate !== undefined) expense.transactionDate = data.transactionDate;
}

function decryptExpense(expense: Expense): Expense & { decryptedNote: string; decryptedVendor: string } {
  return Object.assign(expense, {
    decryptedNote: decrypt(expense.note),
    decryptedVendor: decrypt(expense.vendor),
  });
}

export async function createExpense(data: ExpenseCreateData): Promise<Expense> {
  const expense = await database.write(async () => {
    return collection.create((record) => {
      encryptRecord(record, data);
    });
  });

  // Check budget and fire alert if ≥ 80%
  try {
    const monthKey = parseInt(format(data.transactionDate, 'yyyyMM'), 10);
    const budget = await getBudgetForCategory(data.categoryId, monthKey);
    if (budget) {
      const monthStart = new Date(data.transactionDate.getFullYear(), data.transactionDate.getMonth(), 1).getTime();
      const monthEnd = new Date(data.transactionDate.getFullYear(), data.transactionDate.getMonth() + 1, 0).getTime();
      const monthlyExpenses = await collection
        .query(Q.where('category_id', data.categoryId), Q.where('transaction_date', Q.gte(monthStart)), Q.where('transaction_date', Q.lte(monthEnd)))
        .fetch();
      const totalSpent = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);
      const ratio = totalSpent / budget.amount;
      if (ratio >= 0.8) {
        await scheduleBudgetAlert(data.categoryId, Math.round(ratio * 100));
      }
    }
  } catch {
    // Non-critical
  }

  return expense;
}

export async function updateExpense(id: string, data: Partial<ExpenseCreateData>): Promise<void> {
  const expense = await collection.find(id);
  await database.write(async () => {
    await expense.update((record) => {
      encryptRecord(record, data);
    });
  });
}

export async function deleteExpense(id: string): Promise<void> {
  const expense = await collection.find(id);
  await database.write(async () => {
    await expense.markAsDeleted();
  });
}

export async function getMonthlyExpenses(year: number, month: number): Promise<Array<Expense & { decryptedNote: string; decryptedVendor: string }>> {
  const start = new Date(year, month - 1, 1).getTime();
  const end = new Date(year, month, 0, 23, 59, 59, 999).getTime();
  const expenses = await collection
    .query(Q.where('transaction_date', Q.gte(start)), Q.where('transaction_date', Q.lte(end)), Q.sortBy('transaction_date', Q.desc))
    .fetch();
  return expenses.map(decryptExpense);
}

export async function getAllExpenses(): Promise<Array<Expense & { decryptedNote: string; decryptedVendor: string }>> {
  const expenses = await collection.query(Q.sortBy('transaction_date', Q.desc)).fetch();
  return expenses.map(decryptExpense);
}

export async function getCategoryMonthlyTotal(categoryId: string, monthKey: number): Promise<number> {
  const year = Math.floor(monthKey / 100);
  const month = monthKey % 100;
  const start = new Date(year, month - 1, 1).getTime();
  const end = new Date(year, month, 0, 23, 59, 59, 999).getTime();
  const expenses = await collection
    .query(Q.where('category_id', categoryId), Q.where('transaction_date', Q.gte(start)), Q.where('transaction_date', Q.lte(end)))
    .fetch();
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}
