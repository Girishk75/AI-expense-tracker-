import { Model } from '@nozbe/watermelondb';
import { field, date } from '@nozbe/watermelondb/decorators';

export type StagedStatus = 'pending' | 'confirmed' | 'rejected';
export type TransactionType = 'debit' | 'credit' | 'unknown';
export type ConfidenceLevel = 'high' | 'medium' | 'low';

export default class StagedTransaction extends Model {
  static table = 'staged_transactions';

  @field('sms_id') smsId!: string;
  @field('sms_body') smsBody!: string;
  @field('sms_timestamp') smsTimestamp!: number;
  @field('amount') amount!: number;
  @field('currency') currency!: string;
  @field('transaction_type') transactionType!: TransactionType;
  @field('merchant') merchant!: string;
  @field('account_last4') accountLast4!: string;
  @field('confidence') confidence!: ConfidenceLevel;
  @field('status') status!: StagedStatus;
  @field('expense_id') expenseId!: string;
  @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}
