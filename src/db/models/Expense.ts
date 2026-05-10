import { Model } from '@nozbe/watermelondb';
import { field, date, relation } from '@nozbe/watermelondb/decorators';
import Category from './Category';

export default class Expense extends Model {
  static table = 'expenses';
  static associations = {
    categories: { type: 'belongs_to' as const, key: 'category_id' },
  };

  @field('amount') amount!: number;
  @field('currency_code') currencyCode!: string;
  @field('category_id') categoryId!: string;
  @field('note') note!: string;
  @field('vendor') vendor!: string;
  @field('receipt_image_path') receiptImagePath!: string;
  @field('entry_method') entryMethod!: string;
  @field('source') source!: string;
  @field('ai_category_confidence') aiCategoryConfidence!: number;
  @date('transaction_date') transactionDate!: Date;
  @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;

  @relation('categories', 'category_id') category!: Category;
}
