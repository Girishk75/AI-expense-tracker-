export type EntryMethod = 'manual' | 'scan' | 'sms' | 'ai';
export type ExpenseSource = 'manual' | 'sms' | 'receipt_scan';

export type DashboardStats = {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  currencyCode: string;
  topCategories: CategoryStat[];
  budgetProgress: BudgetProgress[];
};

export type CategoryStat = {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  amount: number;
  percentage: number;
};

export type BudgetProgress = {
  budgetId: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  spent: number;
  budget: number;
  ratio: number;
  currencyCode: string;
};

export type ParsedSmsTransaction = {
  type: 'debit' | 'credit' | 'unknown';
  amount: number;
  currency: string;
  merchant: string | null;
  accountLast4: string | null;
  rawSmsBody: string;
  smsTimestamp: number;
  smsId: string;
  confidence: 'high' | 'medium' | 'low';
};

export type RawSms = {
  _id: string;
  address: string;
  body: string;
  date: number;
  date_sent: number;
  read: number;
  type: number;
};
