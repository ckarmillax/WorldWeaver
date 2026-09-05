/**
 * Hook de CRUD para o ColangBuilder
 * Usa IndexedDB como padrao, com fallback para API backend quando disponivel.
 * Entidades conlang sao armazenadas com `id: number` (IndexedDB) e
 * um `slug: string` estavel para referencias em grafo/vector store.
 */
import { useState, useCallback, useEffect } from "react";
import { getAllItems, addItem, updateItem, deleteItem, getItemById, type StoreNameValue } from "../../../core/data/IndexedDBProvider";

interface ConlangRow {
  id?: number;
  slug?: string;
  name?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export function useConlangDB<T>(storeName: StoreNameValue, activeUserId?: number | null) {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const items = (await getAllItems(storeName, activeUserId)) as unknown as T[];
      setData([...(items as T[])].sort((a: T, b: T) =>
        new Date((b as ConlangRow).createdAt || 0).getTime() - new Date((a as ConlangRow).createdAt || 0).getTime()
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setData([]);
    } finally {
      setIsLoading(false);
    }
  }, [storeName, activeUserId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const add = useCallback(async (item: Omit<T, "id" | "createdAt" | "updatedAt" | "userId">) => {
    return addItem(storeName, item as ConlangRow as never, activeUserId) as Promise<number>;
  }, [storeName, activeUserId]);

  const update = useCallback(async (item: T & { id?: number }) => {
    if (!item.id) throw new Error("Item sem id numerico nao pode ser atualizado.");
    return updateItem(storeName, item as never, activeUserId) as Promise<number>;
  }, [storeName, activeUserId]);

  const remove = useCallback(async (id: number) => deleteItem(storeName, id), [storeName]);

  const getById = useCallback(async (id: number) => (await getItemById(storeName, id)) as unknown as T | undefined, [storeName]);

  return { data, isLoading, error, refresh: fetchData, add, update, remove, getById };
}