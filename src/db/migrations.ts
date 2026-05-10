import { schemaMigrations, createTable, addColumns } from '@nozbe/watermelondb/Schema/migrations';

export default schemaMigrations({
  migrations: [
    {
      toVersion: 2,
      steps: [
        createTable({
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
        addColumns({
          table: 'expenses',
          columns: [{ name: 'source', type: 'string' }],
        }),
        addColumns({
          table: 'user_profiles',
          columns: [
            { name: 'sms_import_enabled', type: 'boolean' },
            { name: 'notifications_enabled', type: 'boolean' },
          ],
        }),
      ],
    },
  ],
});
