/**
 * RelationWeb — grafo force-directed (react-force-graph-2d).
 * Fisica continua (cooldownTicks=Infinity): a teia mexe sozinha sem parar,
 * e ao arrastar um no ela estica e segue em movimento (igual ao BCSS).
 */
import React, { useMemo, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import type { Relation, RelationType } from "@/features/relations/types";
import { KIND, RELATION_TYPE, type EntityKind } from "@/features/relations/types";
import { toGraph, type GNode, type GLink } from "@/features/relations/lib/buildGraph";
import type { ThemeModeStyles } from "@/themes/defaultTheme";

type FNode = GNode & { x: number; y: number };
type FLink = GLink & { source: string | FNode; target: string | FNode };

interface Props {
  relations: Relation[];
  activeWorldId: number | null;
  type: RelationType | "all";
  currentThemeStyles: ThemeModeStyles;
}

export const RelationWeb: React.FC<Props> = ({ relations, activeWorldId, type, currentThemeStyles }) => {
  const { nodes, links } = useMemo(
    () => toGraph(relations, { focusWorldId: activeWorldId, type }),
    [relations, activeWorldId, type]
  );
  const data = useMemo(() => ({ nodes: nodes as FNode[], links: links as FLink[] }), [nodes, links]);
  const [highlight, setHighlight] = useState<string | null>(null);

  const connected = useMemo(() => {
    if (!highlight) return null;
    const s = new Set<string>([highlight]);
    links.forEach((l) => { if (l.source === highlight) s.add(String(l.target)); if (l.target === highlight) s.add(String(l.source)); });
    return s;
  }, [highlight, links]);

  const endId = (v: string | FNode) => (typeof v === "string" ? v : v.id);

  return (
    <div className="relative" style={{ height: 520, backgroundColor: "rgba(12,8,8,0.96)" }}>
      <ForceGraph2D
        graphData={data as any}
        backgroundColor="rgba(12,8,8,1)"
        cooldownTicks={Infinity}
        cooldownTime={Infinity}
        enableNodeDrag
        nodeRelSize={6}
        nodeLabel={(n: any) => (n?.label as string) || ""}
        linkLabel={(l: any) => (l?.label as string) || ""}
        linkWidth={(l: any) => Math.min(3, 1 + Math.log2((l?.value as number) || 1))}
        linkColor={(l: any) => {
          const c = RELATION_TYPE[l.type as RelationType]?.color || "#888";
          if (!connected) return c;
          return connected.has(endId(l.source)) && connected.has(endId(l.target)) ? c : "rgba(255,255,255,0.07)";
        }}
        nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
          const color = KIND[node.kind as EntityKind]?.color || "#aaa";
          const dim = connected ? !connected.has(node.id) : false;
          const r = 4 + Math.min(8, (node.value || 1) * 1.1);
          ctx.beginPath();
          ctx.fillStyle = dim ? "rgba(90,90,90,0.25)" : color;
          ctx.strokeStyle = dim ? "rgba(90,90,90,0.4)" : "#0b0b0b";
          ctx.lineWidth = 1.2 / globalScale;
          ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
          ctx.fill();
          ctx.stroke();
          const fontSize = 12 / globalScale;
          ctx.font = `${fontSize}px Arial`;
          ctx.strokeStyle = "rgba(0,0,0,0.85)";
          ctx.lineWidth = 3 / globalScale;
          ctx.strokeText(node.label, node.x + 6, node.y - 6);
          ctx.fillStyle = dim ? "rgba(255,255,255,0.35)" : "#f5f5f5";
          ctx.fillText(node.label, node.x + 6, node.y - 6);
        }}
        onNodeClick={(n: any) => setHighlight((h) => (h === n.id ? null : n.id))}
      />
      {highlight && (
        <span className="absolute top-1 left-2 text-xs text-white/80">Foco: {highlight} — clique de novo p/ limpar</span>
      )}
      <div className="absolute bottom-1 right-2 flex gap-3 text-[10px] text-white/70 flex-wrap">
        <span className="italic">a teia esta em movimento contínuo</span>
      </div>
    </div>
  );
};
