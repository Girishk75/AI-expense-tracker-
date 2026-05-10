import { PermissionsAndroid, NativeEventEmitter, NativeModules } from 'react-native';
import { SmsFilter, RawAndroidSms } from './SmsModule.types';

export const isSupported = true;

export async function requestSmsPermission(): Promise<boolean> {
  try {
    const result = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.READ_SMS,
      PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
    ]);
    return (
      result['android.permission.READ_SMS'] === 'granted' &&
      result['android.permission.RECEIVE_SMS'] === 'granted'
    );
  } catch {
    return false;
  }
}

export async function checkSmsPermission(): Promise<boolean> {
  try {
    const read = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_SMS);
    const receive = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECEIVE_SMS);
    return read && receive;
  } catch {
    return false;
  }
}

export function readSmsInbox(filter: SmsFilter = {}): Promise<RawAndroidSms[]> {
  return new Promise((resolve, reject) => {
    const SmsAndroid = require('react-native-get-sms-android').default;
    const filterObj = {
      box: filter.box ?? 'inbox',
      maxCount: filter.maxCount ?? 200,
      ...(filter.minDate && { minDate: filter.minDate }),
      ...(filter.maxDate && { maxDate: filter.maxDate }),
      ...(filter.address && { address: filter.address }),
    };
    SmsAndroid.list(
      JSON.stringify(filterObj),
      (error: string) => reject(new Error(error)),
      (_count: number, smsList: string) => {
        try {
          resolve(JSON.parse(smsList));
        } catch {
          resolve([]);
        }
      }
    );
  });
}

// Subscribe to real-time incoming SMS via BroadcastReceiver bridge
export function subscribeToIncomingSms(
  callback: (sms: RawAndroidSms) => void
): () => void {
  if (!NativeModules.SmsListener) {
    return () => {};
  }
  const emitter = new NativeEventEmitter(NativeModules.SmsListener);
  const subscription = emitter.addListener('onSmsReceived', callback);
  return () => subscription.remove();
}
