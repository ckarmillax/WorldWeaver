/** Lista/exclusao de relacoes. */
import React from "react";
import type { Relation } from "@/features/relations/types";
import { RELATION_TYPE } from "@/features/relations/types";
import type { ThemeModeStyles } from "@/themes/defaultTheme";

interface Props {
  relations: Relation[];
  onRemove: (id: number) => void;
  currentThemeStyles: ThemeModeStyles;
}

export default function RelationList({ relations, onRemove, currentThemeStyles }: Props) {
  return (
    <div className="mt-3">
      {relations.length === 0 ? (
        <p className="text-sm opacity-70">Nenhuma relacao ainda. Crie a primeira acima.</p>
      ) : (
        relations.map((r) => (
          <div key={r.id ?? `${r.sourceName}-${r.targetName}-${r.label}`}
            className={`flex items-start justify-between gap-2 p-2 border-b text-sm ${currentThemeStyles.cardClasses}`}>
            <div className="leading-tight">
              <span className="font-medium">{r.sourceName}</span>
              <span className="mx-1 text-xs" style={{ color: RELATION_TYPE[r.type]?.color }}>— {r.label} —</span>
              <span className="font-medium">{r.targetName}</span>
              <span className="text-xs opacity-50 ml-2">[{RELATION_TYPE[r.type]?.label}]</span>
            </div>
            <button onClick={() => typeof r.id === "number" && onRemove(r.id as number)}
              className="text-xs opacity-70 hover:opacity-100 shrink-0" title="Excluir">Excluir</button>
          </div>
        ))
      )}
    </div>
  );
}
