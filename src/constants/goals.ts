export type Goal = {
  id: string;
  label: string;
  emoji: string;
  description: string;
};

export const GOALS: Goal[] = [
  { id: 'save_home', label: 'Save for Home', emoji: '🏠', description: 'Build savings for a down payment' },
  { id: 'reduce_waste', label: 'Reduce Waste', emoji: '♻️', description: 'Cut unnecessary spending' },
  { id: 'travel_fund', label: 'Travel Fund', emoji: '✈️', description: 'Save for your dream trip' },
  { id: 'pay_debt', label: 'Pay Off Debt', emoji: '💳', description: 'Become debt-free faster' },
  { id: 'emergency_fund', label: 'Emergency Fund', emoji: '🛡️', description: 'Build a financial safety net' },
  { id: 'just_track', label: 'Just Track', emoji: '📊', description: 'Stay aware of spending' },
];
