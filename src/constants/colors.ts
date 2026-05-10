export const Colors = {
  primary: '#6366f1',
  primaryDark: '#4f46e5',
  primaryLight: '#a5b4fc',

  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',

  background: {
    light: '#f8fafc',
    dark: '#0f172a',
  },
  surface: {
    light: '#ffffff',
    dark: '#1e293b',
  },
  card: {
    light: '#ffffff',
    dark: '#1e293b',
  },
  border: {
    light: '#e2e8f0',
    dark: '#334155',
  },
  text: {
    primary: { light: '#0f172a', dark: '#f1f5f9' },
    secondary: { light: '#64748b', dark: '#94a3b8' },
    muted: { light: '#94a3b8', dark: '#475569' },
  },

  debit: '#ef4444',
  credit: '#22c55e',

  budgetGreen: '#22c55e',
  budgetYellow: '#f59e0b',
  budgetOrange: '#f97316',
  budgetRed: '#ef4444',
} as const;

export const BudgetColors = {
  safe: Colors.budgetGreen,
  warning: Colors.budgetYellow,
  critical: Colors.budgetOrange,
  over: Colors.budgetRed,
} as const;

export function getBudgetColor(ratio: number): string {
  if (ratio < 0.6) return BudgetColors.safe;
  if (ratio < 0.8) return BudgetColors.warning;
  if (ratio < 1.0) return BudgetColors.critical;
  return BudgetColors.over;
}

export const PIE_COLORS = [
  '#6366f1',
  '#f97316',
  '#22c55e',
  '#3b82f6',
  '#ec4899',
  '#f59e0b',
  '#8b5cf6',
  '#06b6d4',
];
