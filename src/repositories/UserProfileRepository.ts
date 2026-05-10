import { database } from '@/db';
import UserProfile from '@/db/models/UserProfile';

const collection = database.get<UserProfile>('user_profiles');

export async function getUserProfile(): Promise<UserProfile | null> {
  const profiles = await collection.query().fetch();
  return profiles[0] ?? null;
}

export async function createUserProfile(data: {
  monthlyIncome: number;
  currencyCode: string;
  goals: string[];
}): Promise<UserProfile> {
  return database.write(async () => {
    return collection.create((record) => {
      record.monthlyIncome = data.monthlyIncome;
      record.currencyCode = data.currencyCode;
      record.goals = JSON.stringify(data.goals);
      record.onboardingCompleted = false;
      record.smsImportEnabled = false;
      record.notificationsEnabled = false;
    });
  });
}

export async function completeOnboarding(id: string, smsEnabled: boolean, notificationsEnabled: boolean): Promise<void> {
  const profile = await collection.find(id);
  await database.write(async () => {
    await profile.update((record) => {
      record.onboardingCompleted = true;
      record.smsImportEnabled = smsEnabled;
      record.notificationsEnabled = notificationsEnabled;
    });
  });
}

export async function updateProfile(id: string, data: Partial<{
  monthlyIncome: number;
  currencyCode: string;
  goals: string[];
  smsImportEnabled: boolean;
  notificationsEnabled: boolean;
}>): Promise<void> {
  const profile = await collection.find(id);
  await database.write(async () => {
    await profile.update((record) => {
      if (data.monthlyIncome !== undefined) record.monthlyIncome = data.monthlyIncome;
      if (data.currencyCode !== undefined) record.currencyCode = data.currencyCode;
      if (data.goals !== undefined) record.goals = JSON.stringify(data.goals);
      if (data.smsImportEnabled !== undefined) record.smsImportEnabled = data.smsImportEnabled;
      if (data.notificationsEnabled !== undefined) record.notificationsEnabled = data.notificationsEnabled;
    });
  });
}
