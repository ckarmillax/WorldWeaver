/**
 * useAlquimiarioDB — CRUD do Alquimiário (materiais + receitas) filtrado pelo MUNDO ATIVO + USUÁRIO.
 */
import { useCallback, useEffect, useState } from "react";
import {
  STORE_NAMES, getAllItems, addItem as dbAdd, updateItem as dbUpdate, deleteItem as dbDelete,
} from "@/core/data/IndexedDBProvider";
import { useActiveWorld } from "@/core/world/activeWorld";
import type { AlchemyMaterial, AlchemyRecipe } from "../types";

type NewMaterial = Omit<AlchemyMaterial, "id" | "createdAt" | "updatedAt" | "userId">;
type NewRecipe = Omit<AlchemyRecipe, "id" | "createdAt" | "updatedAt" | "userId">;

function sortByCreated<T extends { id?: number }>(a: T, b: T) { return (b.id ?? 0) - (a.id ?? 0); }

export function useAlquimiarioDB(activeUserId: number | null) {
  const [materials, setMaterials] = useState<AlchemyMaterial[]>([]);
  const [recipes, setRecipes] = useState<AlchemyRecipe[]>([]);
  const [worldId] = useActiveWorld(activeUserId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (activeUserId == null) { setMaterials([]); setRecipes([]); return; }
    setLoading(true); setError(null);
    try {
      const allM = (await getAllItems<AlchemyMaterial>(STORE_NAMES.ALCHEMY_MATERIALS, activeUserId)) || [];
      const allR = (await getAllItems<AlchemyRecipe>(STORE_NAMES.ALCHEMY_RECIPES, activeUserId)) || [];
      setMaterials((worldId != null ? allM.filter((m) => m.worldId === worldId) : []).sort(sortByCreated));
      setRecipes((worldId != null ? allR.filter((r) => r.worldId === worldId) : []).sort(sortByCreated));
    } catch (err) { setError(String(err)); } finally { setLoading(false); }
  }, [activeUserId, worldId]);

  useEffect(() => { void refresh(); }, [refresh]);

  const createMaterial = useCallback(async (data: NewMaterial) => {
    if (activeUserId == null) throw new Error("Selecione um usuário ativo.");
    if (data.worldId == null) throw new Error("Selecione o mundo ativo.");
    const id = await dbAdd<AlchemyMaterial>(STORE_NAMES.ALCHEMY_MATERIALS, data, activeUserId);
    await refresh(); return id;
  }, [activeUserId, refresh]);

  const updateMaterial = useCallback(async (item: AlchemyMaterial) => {
    await dbUpdate<AlchemyMaterial>(STORE_NAMES.ALCHEMY_MATERIALS, item, activeUserId);
    await refresh();
  }, [activeUserId, refresh]);

  const removeMaterial = useCallback(async (id: number) => { await dbDelete(STORE_NAMES.ALCHEMY_MATERIALS, id); await refresh(); }, [refresh]);

  const createRecipe = useCallback(async (data: NewRecipe) => {
    if (activeUserId == null) throw new Error("Selecione um usuário ativo.");
    if (data.worldId == null) throw new Error("Selecione o mundo ativo.");
    const id = await dbAdd<AlchemyRecipe>(STORE_NAMES.ALCHEMY_RECIPES, data, activeUserId);
    await refresh(); return id;
  }, [activeUserId, refresh]);

  const updateRecipe = useCallback(async (item: AlchemyRecipe) => {
    await dbUpdate<AlchemyRecipe>(STORE_NAMES.ALCHEMY_RECIPES, item, activeUserId);
    await refresh();
  }, [activeUserId, refresh]);

  const removeRecipe = useCallback(async (id: number) => { await dbDelete(STORE_NAMES.ALCHEMY_RECIPES, id); await refresh(); }, [refresh]);

  return {
    materials, recipes, worldId, loading, error, refresh,
    createMaterial, updateMaterial, removeMaterial,
    createRecipe, updateRecipe, removeRecipe,
  };
}