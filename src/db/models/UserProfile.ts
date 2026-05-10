import { Model } from '@nozbe/watermelondb';
import { field, date } from '@nozbe/watermelondb/decorators';

export default class UserProfile extends Model {
  static table = 'user_profiles';

  @field('monthly_income') monthlyIncome!: number;
  @field('currency_code') currencyCode!: string;
  @field('goals') goals!: string;
  @field('onboarding_completed') onboardingCompleted!: boolean;
  @field('sms_import_enabled') smsImportEnabled!: boolean;
  @field('notifications_enabled') notificationsEnabled!: boolean;
  @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;

  get goalList(): string[] {
    try {
      return JSON.parse(this.goals || '[]');
    } catch {
      return [];
    }
  }
}
