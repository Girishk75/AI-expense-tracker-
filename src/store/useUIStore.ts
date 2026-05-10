import { create } from 'zustand';

type UIStore = {
  activeModal: string | null;
  smsImportBannerDismissed: boolean;
  selectedMonth: number; // YYYYMM
  setActiveModal: (modal: string | null) => void;
  dismissSmsImportBanner: () => void;
  showSmsImportBanner: () => void;
  setSelectedMonth: (month: number) => void;
};

const currentMonth = (): number => {
  const now = new Date();
  return now.getFullYear() * 100 + (now.getMonth() + 1);
};

export const useUIStore = create<UIStore>((set) => ({
  activeModal: null,
  smsImportBannerDismissed: false,
  selectedMonth: currentMonth(),
  setActiveModal: (activeModal) => set({ activeModal }),
  dismissSmsImportBanner: () => set({ smsImportBannerDismissed: true }),
  showSmsImportBanner: () => set({ smsImportBannerDismissed: false }),
  setSelectedMonth: (selectedMonth) => set({ selectedMonth }),
}));
