
// app_data/crudHooks.ts
import { useState, useCallback, useEffect } from 'react';
import { STORE_NAMES, getAllItems, addItem as dbAddItem, updateItem as dbUpdateItem, deleteItem as dbDeleteItem, getItemById as dbGetItemById } from '@/core/utils/db';
import { BaseItem } from '@/core/types';

type StoreNameValue = typeof STORE_NAMES[keyof typeof STORE_NAMES];

// Hook to get all items from a store
export const useGetAllItems = <T extends BaseItem>(storeName: StoreNameValue, activeUserId?: number | null) => {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const items = await getAllItems<T>(storeName, activeUserId);
      setData(items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`Failed to fetch items from ${storeName}: ${message}`);
      setData([]); // Clear data on error
    } finally {
      setIsLoading(false);
    }
  }, [storeName, activeUserId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refresh: fetchData };
};

// Hook to add an item to a store
export const useAddItem = <ItemType extends BaseItem>(storeName: StoreNameValue) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<number | null>(null); // Stores ID of added item

  const addItemFn = useCallback(
    async ({ data: itemData, activeUserId }: { data: Omit<ItemType, 'id' | 'createdAt' | 'updatedAt' | 'userId'>, activeUserId?: number | null }) => {
      setIsLoading(true);
      setError(null);
      setData(null);
      try {
        const newId = await dbAddItem<ItemType>(storeName, itemData, activeUserId);
        setData(newId);
        return newId;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(`Failed to add item to ${storeName}: ${message}`);
        throw err; // Re-throw to allow caller to handle
      } finally {
        setIsLoading(false);
      }
    },
    [storeName]
  );

  return [addItemFn, { data, isLoading, error }] as const;
};

// Hook to update an item in a store
export const useUpdateItem = <ItemType extends BaseItem>(storeName: StoreNameValue) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<number | null>(null); // Stores ID of updated item

  const updateItemFn = useCallback(
    async ({ item, activeUserId }: { item: ItemType, activeUserId?: number | null }) => {
      setIsLoading(true);
      setError(null);
      setData(null);
      try {
        const updatedId = await dbUpdateItem<ItemType>(storeName, item, activeUserId);
        setData(updatedId);
        return updatedId;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(`Failed to update item in ${storeName}: ${message}`);
        throw err; // Re-throw
      } finally {
        setIsLoading(false);
      }
    },
    [storeName]
  );

  return [updateItemFn, { data, isLoading, error }] as const;
};

// Hook to delete an item from a store
export const useDeleteItem = (storeName: StoreNameValue) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteSuccessCount, setDeleteSuccessCount] = useState(0);

  const deleteItemFn = useCallback(
    async (id: number) => {
      setIsLoading(true);
      setError(null);
      try {
        await dbDeleteItem(storeName, id);
        setDeleteSuccessCount(count => count + 1); // Increment on success
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(`Failed to delete item from ${storeName}: ${message}`);
        throw err; // Re-throw
      } finally {
        setIsLoading(false);
      }
    },
    [storeName]
  );

  return { performDelete: deleteItemFn, isLoading, error, deleteSuccessCount } as const;
};


// Hook to get a single item by ID
export const useGetItemById = <T extends BaseItem>(storeName: StoreNameValue, id: number | null | undefined) => {
  const [data, setData] = useState<T | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (id === null || id === undefined) {
      setData(undefined);
      setIsLoading(false);
      setError(null);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    try {
      const item = await dbGetItemById<T>(storeName, id);
      setData(item);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`Failed to fetch item with ID ${id} from ${storeName}: ${message}`);
      setData(undefined);
    } finally {
      setIsLoading(false);
    }
  }, [storeName, id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refresh: fetchData };
};
