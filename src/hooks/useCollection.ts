import { useState, useEffect } from 'react';
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export function useCollection(
  collectionPath: string,
  fallbackData: any[] = [],
  user: any = null,
  orderByField: string = 'createdAt',
  orderDir: 'asc' | 'desc' = 'desc'
) {
  const [items, setItems] = useState<any[]>(fallbackData);
  const [source, setSource] = useState<'mock' | 'firebase'>('mock');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!db || !user) {
      setItems(fallbackData);
      setSource('mock');
      return;
    }

    setLoading(true);
    const ref = collection(db, collectionPath);
    const q = query(ref, orderBy(orderByField, orderDir));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setItems(docs);
        setSource('firebase');
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error(`Firestore [${collectionPath}]:`, err);
        setError(`Failed to load ${collectionPath}.`);
        setItems(fallbackData);
        setSource('mock');
        setLoading(false);
      }
    );

    return () => unsub();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionPath, user, orderByField, orderDir]);

  const add = async (data: any) => {
    if (!db || !user) return;
    return addDoc(collection(db, collectionPath), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdBy: user.uid,
    });
  };

  const update = async (id: string, data: any) => {
    if (!db || !user) return;
    return updateDoc(doc(db, collectionPath, id), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  };

  const remove = async (id: string) => {
    if (!db || !user) return;
    return deleteDoc(doc(db, collectionPath, id));
  };

  return { items, source, loading, error, add, update, remove };
}
