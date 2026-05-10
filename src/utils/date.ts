import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';

export function toMonthKey(date: Date): number {
  return parseInt(format(date, 'yyyyMM'), 10);
}

export function currentMonthKey(): number {
  return toMonthKey(new Date());
}

export function monthKeyToRange(monthKey: number): { start: number; end: number } {
  const year = Math.floor(monthKey / 100);
  const month = monthKey % 100;
  const date = new Date(year, month - 1, 1);
  return {
    start: startOfMonth(date).getTime(),
    end: endOfMonth(date).getTime(),
  };
}

export function formatMonthKey(monthKey: number): string {
  const year = Math.floor(monthKey / 100);
  const month = monthKey % 100;
  return format(new Date(year, month - 1, 1), 'MMMM yyyy');
}

export function last6MonthKeys(): number[] {
  const keys: number[] = [];
  for (let i = 5; i >= 0; i--) {
    keys.push(toMonthKey(subMonths(new Date(), i)));
  }
  return keys;
}

export function formatTransactionDate(date: Date | number): string {
  const d = typeof date === 'number' ? new Date(date) : date;
  return format(d, 'dd MMM yyyy');
}

export function formatTransactionTime(date: Date | number): string {
  const d = typeof date === 'number' ? new Date(date) : date;
  return format(d, 'hh:mm a');
}
