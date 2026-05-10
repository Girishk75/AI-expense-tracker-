export type SmsFilter = {
  box?: 'inbox' | 'sent' | 'draft';
  minDate?: number;
  maxDate?: number;
  maxCount?: number;
  address?: string;
};

export type RawAndroidSms = {
  _id: string;
  address: string;
  body: string;
  date: number;
  date_sent: number;
  read: number;
  type: number;
};

export type SmsReaderResult =
  | { supported: true; granted: boolean }
  | { supported: false; granted: false };
