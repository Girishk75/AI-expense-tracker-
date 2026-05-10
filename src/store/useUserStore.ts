import { create } from 'zustand';

type UserStore = {
  profileId: string | null;
  monthlyIncome: number;
  currencyCode: string;
  smsImportEnabled: boolean;
  notificationsEnabled: boolean;
  onboardingCompleted: boolean;
  setProfile: (profile: {
    id: string;
    monthlyIncome: number;
    currencyCode: string;
    smsImportEnabled: boolean;
    notificationsEnabled: boolean;
    onboardingCompleted: boolean;
  }) => void;
  updateCurrency: (code: string) => void;
  updateIncome: (income: number) => void;
  setSmsImportEnabled: (enabled: boolean) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  clear: () => void;
};

export const useUserStore = create<UserStore>((set) => ({
  profileId: null,
  monthlyIncome: 0,
  currencyCode: 'INR',
  smsImportEnabled: false,
  notificationsEnabled: false,
  onboardingCompleted: false,
  setProfile: (profile) =>
    set({
      profileId: profile.id,
      monthlyIncome: profile.monthlyIncome,
      currencyCode: profile.currencyCode,
      smsImportEnabled: profile.smsImportEnabled,
      notificationsEnabled: profile.notificationsEnabled,
      onboardingCompleted: profile.onboardingCompleted,
    }),
  updateCurrency: (currencyCode) => set({ currencyCode }),
  updateIncome: (monthlyIncome) => set({ monthlyIncome }),
  setSmsImportEnabled: (smsImportEnabled) => set({ smsImportEnabled }),
  setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
  clear: () =>
    set({
      profileId: null,
      monthlyIncome: 0,
      currencyCode: 'INR',
      smsImportEnabled: false,
      notificationsEnabled: false,
      onboardingCompleted: false,
    }),
}));
