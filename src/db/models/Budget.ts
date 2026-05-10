import { Model } from '@nozbe/watermelondb';
import { field, date, relation } from '@nozbe/watermelondb/decorators';
import Category from './Category';

export default class Budget extends Model {
  static table = 'budgets';
  static associations = {
    categories: { type: 'belongs_to' as const, key: 'category_id' },
  };

  @field('category_id') categoryId!: string;
  @field('amount') amount!: number;
  @field('period') period!: string;
  @field('month') month!: number;
  @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;

  @relation('categories', 'category_id') category!: Category;
}
