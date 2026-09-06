/**
 * useApotecaDB — CRUD do Boticário filtrado pelo MUNDO ATIVO + USUÁRIO ativo.
 * Nada aparece sem usuário ativo; nada de outros mundos aparece no mundo ativo.
 */
import { useCallback, useEffect, useState } from "react";
import {
  STORE_NAMES, getAllItems, addItem as dbAdd, updateItem as dbUpdate, deleteItem as dbDelete,
} from "@/core/data/IndexedDBProvider";
import { useActiveWorld } from "@/core/world/activeWorld";
import type { Concoction, NewConcoction } from "../types";

export function useApotecaDB(activeUserId: number | null) {
  const [items, setItems] = useState<Concoction[]>([]);
  const [worldId] = useActiveWorld(activeUserId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (activeUserId == null) { setItems([]); return; }
    setLoading(true); setError(null);
    try {
      const all = (await getAllItems<Concoction>(STORE_NAMES.CONCOCTIONS, activeUserId)) || [];
      const filtered = worldId != null ? all.filter((c) => c.worldId === worldId) : [];
      filtered.sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
      setItems(filtered);
    } catch (err) { setError(String(err)); } finally { setLoading(false); }
  }, [activeUserId, worldId]);

  useEffect(() => { void refresh(); }, [refresh]);

  const create = useCallback(async (data: NewConcoction): Promise<number> => {
    if (activeUserId == null) throw new Error("Selecione um usuário ativo.");
    if (data.worldId == null) throw new Error("Selecione o mundo ativo antes de criar.");
    const id = await dbAdd<Concoction>(STORE_NAMES.CONCOCTIONS, data, activeUserId);
    await refresh();
    return id;
  }, [activeUserId, refresh]);

  const update = useCallback(async (item: Concoction) => {
    await dbUpdate<Concoction>(STORE_NAMES.CONCOCTIONS, item, activeUserId);
    await refresh();
  }, [activeUserId, refresh]);

  const remove = useCallback(async (id: number) => {
    await dbDelete(STORE_NAMES.CONCOCTIONS, id);
    await refresh();
  }, [refresh]);

  return { items, worldId, loading, error, refresh, create, update, remove };
}