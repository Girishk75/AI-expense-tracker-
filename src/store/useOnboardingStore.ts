import { create } from 'zustand';

type OnboardingStore = {
  goals: string[];
  monthlyIncome: string;
  currencyCode: string;
  currentStep: number;
  setGoals: (goals: string[]) => void;
  setMonthlyIncome: (income: string) => void;
  setCurrencyCode: (code: string) => void;
  setStep: (step: number) => void;
  reset: () => void;
};

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  goals: [],
  monthlyIncome: '',
  currencyCode: 'INR',
  currentStep: 0,
  setGoals: (goals) => set({ goals }),
  setMonthlyIncome: (monthlyIncome) => set({ monthlyIncome }),
  setCurrencyCode: (currencyCode) => set({ currencyCode }),
  setStep: (currentStep) => set({ currentStep }),
  reset: () => set({ goals: [], monthlyIncome: '', currencyCode: 'INR', currentStep: 0 }),
}));
