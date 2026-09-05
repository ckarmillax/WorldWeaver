/**
 * Hook de CRUD para o ColangBuilder
 * Usa IndexedDB como padrão, com fallback para API backend quando disponível
 */
import { useState, useCallback, useEffect } from 'react';
import { CONLANG_STORES } from '../types';
import { getAllItems, addItem, updateItem, deleteItem, getItemById, STORE_NAMES } from '../../../core/data/IndexedDBProvider';

export function useConlangDB<T extends { id: string }>(
  storeName: typeof CONLANG_STORES[keyof typeof CONLANG_STORES],
  activeUserId?: number | null
) {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const items = await getAllItems<T>(storeName, activeUserId);
      setData(items.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setData([]);
    } finally {
      setIsLoading(false);
    }
  }, [storeName, activeUserId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const add = useCallback(async (item: Omit<T, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    return addItem<T>(storeName, item, activeUserId);
  }, [storeName, activeUserId]);

  const update = useCallback(async (item: T) => {
    return updateItem<T>(storeName, item, activeUserId);
  }, [storeName, activeUserId]);

  const remove = useCallback(async (id: string) => {
    return deleteItem(storeName, id);
  }, [storeName]);

  const getById = useCallback(async (id: string) => {
    return getItemById<T>(storeName, parseInt(id));
  }, [storeName]);

  return { data, isLoading, error, refresh: fetchData, add, update, remove, getById };
}