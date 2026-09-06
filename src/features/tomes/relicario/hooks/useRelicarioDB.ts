/**
 * useRelicarioDB — CRUD de Artefatos/Relíquias filtrado pelo MUNDO ATIVO + USUÁRIO.
 */
import { useCallback, useEffect, useState } from "react";
import {
  STORE_NAMES, getAllItems, addItem as dbAdd, updateItem as dbUpdate, deleteItem as dbDelete,
} from "@/core/data/IndexedDBProvider";
import { useActiveWorld } from "@/core/world/activeWorld";
import type { Artifact } from "../types";

type NewArtifact = Omit<Artifact, "id" | "createdAt" | "updatedAt" | "userId">;

export function useRelicarioDB(activeUserId: number | null) {
  const [items, setItems] = useState<Artifact[]>([]);
  const [worldId] = useActiveWorld(activeUserId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (activeUserId == null) { setItems([]); return; }
    setLoading(true); setError(null);
    try {
      const all = (await getAllItems<Artifact>(STORE_NAMES.ARTIFACTS, activeUserId)) || [];
      setItems((worldId != null ? all.filter((a) => a.worldId === worldId) : []).sort((a, b) => (b.id ?? 0) - (a.id ?? 0)));
    } catch (err) { setError(String(err)); } finally { setLoading(false); }
  }, [activeUserId, worldId]);

  useEffect(() => { void refresh(); }, [refresh]);

  const create = useCallback(async (data: NewArtifact) => {
    if (activeUserId == null) throw new Error("Selecione um usuário ativo.");
    if (data.worldId == null) throw new Error("Selecione o mundo ativo.");
    const id = await dbAdd<Artifact>(STORE_NAMES.ARTIFACTS, data, activeUserId);
    await refresh(); return id;
  }, [activeUserId, refresh]);

  const update = useCallback(async (item: Artifact) => {
    await dbUpdate<Artifact>(STORE_NAMES.ARTIFACTS, item, activeUserId);
    await refresh();
  }, [activeUserId, refresh]);

  const remove = useCallback(async (id: number) => { await dbDelete(STORE_NAMES.ARTIFACTS, id); await refresh(); }, [refresh]);

  return { items, worldId, loading, error, refresh, create, update, remove };
}