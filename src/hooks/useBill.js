import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase';

function normalizeBill(data) {
  if (!data) return null;
  return {
    ...data,
    participants: data.participants || [],
    items: (data.items || []).map(item => ({
      ...item,
      assignedTo: item.assignedTo || [],
    })),
    payments: data.payments || {},
  };
}

export function useBill(billId) {
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!billId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const billRef = ref(db, `bills/${billId}`);
    const unsubscribe = onValue(
      billRef,
      (snapshot) => {
        const data = snapshot.val();
        setBill(normalizeBill(data));
        setLoading(false);
      },
      (err) => {
        console.error('Firebase subscription error:', err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [billId]);

  return { bill, loading, error };
}
