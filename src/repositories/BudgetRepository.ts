import { Q } from '@nozbe/watermelondb';
import { database } from '@/db';
import Budget from '@/db/models/Budget';

const collection = database.get<Budget>('budgets');

export async function getBudgetForCategory(categoryId: string, monthKey: number): Promise<Budget | null> {
  const results = await collection
    .query(Q.where('category_id', categoryId), Q.where('month', monthKey))
    .fetch();
  return results[0] ?? null;
}

export async function getMonthlyBudgets(monthKey: number): Promise<Budget[]> {
  return collection.query(Q.where('month', monthKey)).fetch();
}

export async function upsertBudget(categoryId: string, amount: number, monthKey: number): Promise<Budget> {
  const existing = await getBudgetForCategory(categoryId, monthKey);
  if (existing) {
    await database.write(async () => {
      await existing.update((record) => {
        record.amount = amount;
      });
    });
    return existing;
  }
  return database.write(async () => {
    return collection.create((record) => {
      record.categoryId = categoryId;
      record.amount = amount;
      record.period = 'monthly';
      record.month = monthKey;
    });
  });
}

export async function deleteBudget(id: string): Promise<void> {
  const budget = await collection.find(id);
  await database.write(async () => {
    await budget.markAsDeleted();
  });
}
