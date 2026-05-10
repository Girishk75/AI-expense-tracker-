import { SmsFilter, RawAndroidSms } from './SmsModule.types';

export const isSupported = false;

export async function requestSmsPermission(): Promise<boolean> {
  return false;
}

export async function checkSmsPermission(): Promise<boolean> {
  return false;
}

export async function readSmsInbox(_filter?: SmsFilter): Promise<RawAndroidSms[]> {
  return [];
}

export function subscribeToIncomingSms(_callback: (sms: RawAndroidSms) => void): () => void {
  return () => {};
}
