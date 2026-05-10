import { z } from 'zod';

export const expenseSchema = z.object({
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Amount must be a positive number'),
  categoryId: z.string().min(1, 'Category is required'),
  vendor: z.string().optional(),
  note: z.string().max(200, 'Note too long').optional(),
  transactionDate: z.date(),
});

export type ExpenseFormData = z.infer<typeof expenseSchema>;

export const onboardingFinancialSchema = z.object({
  monthlyIncome: z
    .string()
    .min(1, 'Monthly income is required')
    .refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) >= 0, 'Enter a valid income amount'),
  currencyCode: z.string().min(1, 'Currency is required'),
});

export type OnboardingFinancialData = z.infer<typeof onboardingFinancialSchema>;

export const budgetSchema = z.object({
  amount: z
    .string()
    .min(1, 'Budget amount is required')
    .refine((v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0, 'Budget must be a positive number'),
  categoryId: z.string().min(1, 'Category is required'),
});

export type BudgetFormData = z.infer<typeof budgetSchema>;
