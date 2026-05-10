export type DefaultCategory = {
  name: string;
  icon: string;
  color: string;
};

export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  { name: 'Food & Dining', icon: 'restaurant', color: '#f97316' },
  { name: 'Transport', icon: 'car', color: '#3b82f6' },
  { name: 'Bills & Utilities', icon: 'flash', color: '#8b5cf6' },
  { name: 'Entertainment', icon: 'musical-notes', color: '#ec4899' },
  { name: 'Shopping', icon: 'bag', color: '#06b6d4' },
  { name: 'Health', icon: 'medical', color: '#22c55e' },
  { name: 'Travel', icon: 'airplane', color: '#f59e0b' },
  { name: 'Other', icon: 'ellipsis-horizontal', color: '#6b7280' },
];

export const CATEGORY_ICON_MAP: Record<string, string> = {
  restaurant: 'restaurant',
  car: 'car',
  flash: 'flash',
  'musical-notes': 'musical-notes',
  bag: 'bag',
  medical: 'medical',
  airplane: 'airplane',
  'ellipsis-horizontal': 'ellipsis-horizontal',
};

// Vendor name → category name mapping for AI fallback
export const VENDOR_CATEGORY_HINTS: Record<string, string> = {
  swiggy: 'Food & Dining',
  zomato: 'Food & Dining',
  uber: 'Transport',
  ola: 'Transport',
  rapido: 'Transport',
  netflix: 'Entertainment',
  spotify: 'Entertainment',
  amazon: 'Shopping',
  flipkart: 'Shopping',
  myntra: 'Shopping',
  apollo: 'Health',
  medplus: 'Health',
  irctc: 'Travel',
  makemytrip: 'Travel',
  airtel: 'Bills & Utilities',
  jio: 'Bills & Utilities',
  bsnl: 'Bills & Utilities',
};
