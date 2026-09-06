/**
 * Converte relacoes em grafo para a teia (react-force-graph-2d).
 * id de no = `kind:id`. A restas unicas por par+tipo (sem duplicar).
 */
import type { Relation, RelationType, EntityKind } from "@/features/relations/types";

export interface GNode {
  id: string;
  kind: EntityKind;
  label: string;
  value: number; // grau (nº de conexoes)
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

export function toGraph(
  relations: Relation[],
  options: { focusWorldId?: number | null; type?: RelationType | "all" } = {}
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

  const inWorld = (r: Relation) => options.focusWorldId == null || r.worldId == null || r.worldId === options.focusWorldId;

  for (const r of relations) {
    if (options.focusWorldId != null && !inWorld(r)) continue;
    if (options.type && options.type !== "all" && r.type !== options.type) continue;
    const a = ensure(r.sourceKind, r.sourceId, r.sourceName);
    const b = ensure(r.targetKind, r.targetId, r.targetName);
    pushLink(a, b, r.type, r.label, 1);
  }

  return { nodes: Array.from(nodeMap.values()), links };
}
