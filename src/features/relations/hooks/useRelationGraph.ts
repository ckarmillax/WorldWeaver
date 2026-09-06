/**
 * useRelationGraph — carrega contexto (nomes de mundos/culturas + worldId/cultureId
 * das entidades envolvidas) e monta o grafo com auto-links 'e do mundo / e da cultura'.
 */
import { useEffect, useMemo, useState } from "react";
import { getAllItems, type StoreNameValue } from "@/core/data/IndexedDBProvider";
import { KIND, type Relation, type EntityKind, type RelationType } from "@/features/relations/types";
import { toGraph, type GraphContext, type GNode, type GLink } from "@/features/relations/lib/buildGraph";

type Row = Record<string, unknown>;

async function loadRows(store: StoreNameValue, activeUserId?: number | null): Promise<Row[]> {
  try { return (await getAllItems(store, activeUserId)) as unknown as Row[]; }
  catch { return []; }
}

interface Map1 {}

export function useRelationGraph(
  relations: Relation[],
  activeWorldId: number | null,
  activeUserId: number | null,
  type: RelationType | "all"
): { nodes: GNode[]; links: GLink[] } {
  const [ctx, setCtx] = useState<GraphContext | null>(null);

  useEffect(() => {
    let on = true;
    (async () => {
      const kinds = new Set<EntityKind>();
      relations.forEach((r) => { kinds.add(r.sourceKind); kinds.add(r.targetKind); });

      const worldNames = new Map<number, string>();
      for (const w of await loadRows("worlds", activeUserId)) {
        if (typeof w.id === "number") worldNames.set(w.id, String(w.name || w.displayName || "#" + w.id));
      }
      const cultureNames = new Map<number, string>();
      for (const c of await loadRows("cultures", activeUserId)) {
        if (typeof c.id === "number") cultureNames.set(c.id, String(c.name || c.displayName || "#" + c.id));
      }

      const refsByKind = new Map<EntityKind, Map<number, { worldId?: number; cultureId?: number }>>();
      for (const kind of kinds) {
        const info = KIND[kind];
        if (!info || (!info.worldId && !info.cultureId)) continue;
        const m = new Map<number, { worldId?: number; cultureId?: number }>();
        for (const r of await loadRows(info.store, activeUserId)) {
          if (typeof r.id !== "number") continue;
          const e: { worldId?: number; cultureId?: number } = {};
          if (typeof r.worldId === "number") e.worldId = r.worldId;
          if (typeof r.cultureId === "number") e.cultureId = r.cultureId;
          m.set(r.id, e);
        }
        if (m.size) refsByKind.set(kind, m);
      }
      if (on) setCtx({ worldNames, cultureNames, refsByKind });
    })();
    return () => { on = false; };
  }, [relations, activeUserId]);

  return useMemo(
    () => toGraph(relations, { focusWorldId: activeWorldId, type, auto: ctx || undefined }),
    [relations, activeWorldId, type, ctx]
  );
}
