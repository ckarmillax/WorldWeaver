/**
 * useWorldScopedItems — como useGetAllItems, mas limitado ao MUNDO ATIVO.
 * Garante o requisito: "não aparece coisa de outro mundo no mundo ativo".
 * Retorna [] se nenhum mundo ativo estiver selecionado.
 */
import { useMemo } from "react";
import { useGetAllItems } from "@/features/app-data/crudHooks";
import { useActiveWorld } from "@/core/world/activeWorld";
import type { StoreNameValue } from "@/core/data/IndexedDBProvider";
import type { BaseItem } from "@/core/types";

export function useWorldScopedItems<T extends BaseItem & { worldId?: number | null }>(
  store: StoreNameValue,
  activeUserId: number | null,
) {
  const active = useGetAllItems<T>(store, activeUserId);
  const [worldId] = useActiveWorld(activeUserId);
  const data = useMemo(() => {
    if (worldId == null) return [] as T[];
    return (active.data || []).filter((it) => it.worldId != null && it.worldId === worldId);
  }, [active.data, worldId]);
  return { data, isLoading: active.isLoading, error: active.error, refresh: active.refresh, worldId };
}