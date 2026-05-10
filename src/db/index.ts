import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/expo-sqlite';
import schema from './schema';
import migrations from './migrations';
import Expense from './models/Expense';
import Category from './models/Category';
import Budget from './models/Budget';
import UserProfile from './models/UserProfile';
import StagedTransaction from './models/StagedTransaction';

const adapter = new SQLiteAdapter({
  schema,
  migrations,
  dbName: 'expense_tracker',
  jsi: true,
  onSetUpError: (error) => {
    console.error('Database setup error:', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [Expense, Category, Budget, UserProfile, StagedTransaction],
});

export { Expense, Category, Budget, UserProfile, StagedTransaction };
