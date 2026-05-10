import { useState, useEffect } from 'react';
import { database } from '@/db';
import StagedTransaction from '@/db/models/StagedTransaction';
import { Q } from '@nozbe/watermelondb';

export function usePendingSmsCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const subscription = database
      .get<StagedTransaction>('staged_transactions')
      .query(Q.where('status', 'pending'))
      .observeCount()
      .subscribe(setCount);
    return () => subscription.unsubscribe();
  }, []);

  return count;
}

export function useStagedTransactions(status?: 'pending' | 'confirmed' | 'rejected') {
  const [transactions, setTransactions] = useState<StagedTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const query = status
      ? database
          .get<StagedTransaction>('staged_transactions')
          .query(Q.where('status', status), Q.sortBy('sms_timestamp', Q.desc))
      : database
          .get<StagedTransaction>('staged_transactions')
          .query(Q.sortBy('sms_timestamp', Q.desc));

    const subscription = query.observe().subscribe((txs) => {
      setTransactions(txs);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, [status]);

  return { transactions, loading };
}
