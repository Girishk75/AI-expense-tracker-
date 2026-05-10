import { appSchema, tableSchema } from '@nozbe/watermelondb';

export default appSchema({
  version: 2,
  tables: [
    tableSchema({
      name: 'user_profiles',
      columns: [
        { name: 'monthly_income', type: 'number' },
        { name: 'currency_code', type: 'string' },
        { name: 'goals', type: 'string' },
        { name: 'onboarding_completed', type: 'boolean' },
        { name: 'sms_import_enabled', type: 'boolean' },
        { name: 'notifications_enabled', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'categories',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'icon', type: 'string' },
        { name: 'color', type: 'string' },
        { name: 'is_default', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'budgets',
      columns: [
        { name: 'category_id', type: 'string', isIndexed: true },
        { name: 'amount', type: 'number' },
        { name: 'period', type: 'string' },
        { name: 'month', type: 'number', isIndexed: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'expenses',
      columns: [
        { name: 'amount', type: 'number' },
        { name: 'currency_code', type: 'string' },
        { name: 'category_id', type: 'string', isIndexed: true },
        { name: 'note', type: 'string' },
        { name: 'vendor', type: 'string' },
        { name: 'receipt_image_path', type: 'string' },
        { name: 'entry_method', type: 'string' },
        { name: 'source', type: 'string' },
        { name: 'ai_category_confidence', type: 'number' },
        { name: 'transaction_date', type: 'number', isIndexed: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'staged_transactions',
      columns: [
        { name: 'sms_id', type: 'string', isIndexed: true },
        { name: 'sms_body', type: 'string' },
        { name: 'sms_timestamp', type: 'number' },
        { name: 'amount', type: 'number' },
        { name: 'currency', type: 'string' },
        { name: 'transaction_type', type: 'string' },
        { name: 'merchant', type: 'string' },
        { name: 'account_last4', type: 'string' },
        { name: 'confidence', type: 'string' },
        { name: 'status', type: 'string', isIndexed: true },
        { name: 'expense_id', type: 'string' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
  ],
});
