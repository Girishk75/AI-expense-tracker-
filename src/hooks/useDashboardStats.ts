import { useState, useEffect } from 'react';
import { Q } from '@nozbe/watermelondb';
import { database } from '@/db';
import Expense from '@/db/models/Expense';
import Category from '@/db/models/Category';
import { getMonthlyBudgets } from '@/repositories/BudgetRepository';
import { useUserStore } from '@/store/useUserStore';
import { currentMonthKey, monthKeyToRange } from '@/utils/date';
import { DashboardStats, CategoryStat, BudgetProgress } from '@/types';

export function useDashboardStats() {
  const { currencyCode, monthlyIncome } = useUserStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const monthKey = currentMonthKey();
    const { start, end } = monthKeyToRange(monthKey);

    const expenseCollection = database.get<Expense>('expenses');
    const categoryCollection = database.get<Category>('categories');

    const subscription = expenseCollection
      .query(Q.where('transaction_date', Q.gte(start)), Q.where('transaction_date', Q.lte(end)))
      .observe()
      .subscribe(async (expenses) => {
        try {
          const categories = await categoryCollection.query().fetch();
          const catMap = new Map(categories.map((c) => [c.id, c]));

          const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
          const balance = monthlyIncome - totalExpenses;

          // Group by category
          const catTotals = new Map<string, number>();
          for (const e of expenses) {
            catTotals.set(e.categoryId, (catTotals.get(e.categoryId) ?? 0) + e.amount);
          }

          const topCategories: CategoryStat[] = Array.from(catTotals.entries())
            .map(([catId, amount]) => {
              const cat = catMap.get(catId);
              return {
                categoryId: catId,
                categoryName: cat?.name ?? 'Unknown',
                categoryColor: cat?.color ?? '#6b7280',
                amount,
                percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
              };
            })
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 3);

          // Budget progress
          const budgets = await getMonthlyBudgets(monthKey);
          const budgetProgress: BudgetProgress[] = budgets.map((b) => {
            const spent = catTotals.get(b.categoryId) ?? 0;
            const cat = catMap.get(b.categoryId);
            return {
              budgetId: b.id,
              categoryId: b.categoryId,
              categoryName: cat?.name ?? 'Unknown',
              categoryColor: cat?.color ?? '#6b7280',
              spent,
              budget: b.amount,
              ratio: b.amount > 0 ? spent / b.amount : 0,
              currencyCode,
            };
          });

          setStats({
            totalIncome: monthlyIncome,
            totalExpenses,
            balance,
            currencyCode,
            topCategories,
            budgetProgress,
          });
        } catch (error) {
          console.error('Dashboard stats error:', error);
        } finally {
          setLoading(false);
        }
      });

    return () => subscription.unsubscribe();
  }, [currencyCode, monthlyIncome]);

  return { stats, loading };
}
