/** Hook de CRUD das relacoes (Teia). */
import { useCallback, useEffect, useState } from "react";
import { getAllItems, addItem, deleteItem, STORE_NAMES } from "@/core/data/IndexedDBProvider";
import type { Relation } from "@/features/relations/types";

export function useRelations(activeUserId?: number | null) {
  const [relations, setRelations] = useState<Relation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true); setError(null);
    try {
      const items = (await getAllItems(STORE_NAMES.RELATIONS, activeUserId)) as unknown as Relation[];
      setRelations(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setRelations([]);
    } finally { setIsLoading(false); }
  }, [activeUserId]);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (r: Omit<Relation, "id" | "createdAt" | "updatedAt" | "userId">) => {
    return addItem(STORE_NAMES.RELATIONS, r as never, activeUserId) as Promise<number>;
  }, [activeUserId]);

  const remove = useCallback(async (id: number) => deleteItem(STORE_NAMES.RELATIONS, id), []);

  return { relations, isLoading, error, refresh, add, remove };
}
