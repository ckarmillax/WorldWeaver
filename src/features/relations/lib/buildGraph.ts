/**
 * Converte relacoes em grafo para a teia (react-force-graph-2d).
 * id de no = `kind:id`.
 * Alem das relacoes explicitas, injeta arestas automaticas 'membro de'
 * a partir de worldId / cultureId (deixando tudo ligado ao seu mundo/cultura).
 */
import { KIND, type Relation, type RelationType, type EntityKind } from "@/features/relations/types";

export interface GNode {
  id: string;
  kind: EntityKind;
  label: string;
  value: number;
}

export interface GLink {
  source: string;
  target: string;
  type: RelationType;
  label: string;
  value: number;
}

export function refId(kind: EntityKind, id: number): string {
  return `${kind}:${id}`;
}

export interface AutoRef {
  worldId?: number;
  cultureId?: number;
}

export interface GraphContext {
  worldNames: Map<number, string>;
  cultureNames: Map<number, string>;
  refsByKind: Map<EntityKind, Map<number, AutoRef>>;
}

export function toGraph(
  relations: Relation[],
  options: {
    focusWorldId?: number | null;
    type?: RelationType | "all";
    auto?: GraphContext;
  } = {}
): { nodes: GNode[]; links: GLink[] } {
  const nodeMap = new Map<string, GNode>();
  const linkKey = new Set<string>();
  const links: GLink[] = [];

  const ensure = (kind: EntityKind, id: number, name: string): string => {
    const key = refId(kind, id);
    const cur = nodeMap.get(key);
    if (cur) { cur.value += 1; return key; }
    nodeMap.set(key, { id: key, kind, label: name, value: 1 });
    return key;
  };

  const pushLink = (a: string, b: string, type: RelationType, label: string, weight: number) => {
    const k = (a < b ? a + "\u0001" + b : b + "\u0001" + a) + "#" + type;
    if (linkKey.has(k)) return;
    linkKey.add(k);
    links.push({ source: a, target: b, type, label, value: weight });
  };

  const inWorld = (r: Relation) =>
    options.focusWorldId == null || r.worldId == null || r.worldId === options.focusWorldId;

  for (const r of relations) {
    if (options.focusWorldId != null && !inWorld(r)) continue;
    if (options.type && options.type !== "all" && r.type !== options.type) continue;
    const a = ensure(r.sourceKind, r.sourceId, r.sourceName);
    const b = ensure(r.targetKind, r.targetId, r.targetName);
    pushLink(a, b, r.type, r.label, 1);
  }

  // --- Arestas automaticas: entidade -> mundo / cultura (se tiver worldId/cultureId) ---
  const auto = options.auto;
  if (auto) {
    const attach = (kind: EntityKind, id: number, labelName: string) => {
      const ref = auto.refsByKind.get(kind)?.get(id);
      if (!ref) return;
      const me = refId(kind, id);
      if (ref.worldId != null) {
        const wid = ref.worldId;
        if (options.focusWorldId != null && wid !== options.focusWorldId) return;
        ensure("world", wid, auto.worldNames.get(wid) || `Mundo #${wid}`);
        pushLink(me, refId("world", wid), "membership", "e do mundo", 1);
      }
      if (ref.cultureId != null) {
        const cid = ref.cultureId;
        const cname = auto.cultureNames.get(cid) || `Cultura #${cid}`;
        ensure("culture", cid, cname);
        pushLink(me, refId("culture", cid), "membership", "e da cultura/povo", 1);
      }
    };
    for (const r of relations) {
      if (options.focusWorldId != null && !inWorld(r)) continue;
      attach(r.sourceKind, r.sourceId, r.sourceName);
      attach(r.targetKind, r.targetId, r.targetName);
    }
  }

  return { nodes: Array.from(nodeMap.values()), links };
}
