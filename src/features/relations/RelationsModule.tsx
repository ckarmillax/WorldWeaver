/**
 * RelationsModule — Teia das Relacoes (modulo proprio).
 * Sidebar: seletor de mundo ativo + seletor de teias + descricao abaixo.
 * Centro: teia (relacao web) + form + lista.
 */
import React, { useEffect, useMemo, useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/core/types";
import { WindowControls } from "@/shared/components/CommonControls";
import { getAllItems } from "@/core/data/IndexedDBProvider";
import { useRelations } from "./hooks/useRelations";
import { useRelationGraph } from "./hooks/useRelationGraph";
import { RelationWeb } from "./components/RelationWeb";
import RelationForm from "./components/RelationForm";
import RelationList from "./components/RelationList";
import { RELATION_TYPES, RELATION_TYPE, type Relation, type RelationType } from "./types";

type WebKey = RelationType | "all";

const WEBS: { key: WebKey; label: string; desc: string }[] = [
  { key: "all", label: "Global", desc: "Todas as relacoes (do mundo selecionado). Clique num no p/ ver as conexoes dele." },
  ...RELATION_TYPES.map((t) => ({ key: t as WebKey, label: RELATION_TYPE[t].label, desc: RELATION_TYPE[t].description })),
];

interface Props {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  activeUserId: number | null;
  activeWorldId: number | null;
}

interface WorldOpt { id: number; name: string }

export const RelationsModule: React.FC<Props> = ({ currentThemeStyles, translations, onGoBack, activeUserId, activeWorldId }) => {
  const { relations, isLoading, error, refresh, add, remove } = useRelations(activeUserId);
  const [web, setWeb] = useState<WebKey>("all");
  const [showForm, setShowForm] = useState(true);
  const [worldSel, setWorldSel] = useState<number | null>(activeWorldId);
  const [worlds, setWorlds] = useState<WorldOpt[]>([]);

  useEffect(() => {
    getAllItems("worlds", activeUserId).then((rows: unknown[]) => {
      setWorlds((rows as Array<Record<string, unknown>> || []).map((r) => ({ id: Number(r.id), name: String(r.name || r.displayName || "#" + r.id) })).filter((o) => Number.isFinite(o.id) && o.id > 0));
    }).catch(() => setWorlds([]));
  }, [activeUserId]);

  const { nodes, links } = useRelationGraph(relations, worldSel, activeUserId, web === "all" ? "all" : (web as RelationType));

  const shown = useMemo(() => {
    let list = relations;
    if (worldSel != null) list = list.filter((r) => r.worldId === worldSel);
    if (web !== "all") list = list.filter((r) => r.type === web);
    return list;
  }, [relations, worldSel, web]);

  const currentDesc = WEBS.find((w) => w.key === web)?.desc || "";

  const save = async (r: Omit<Relation, "id" | "createdAt" | "updatedAt" | "userId">) => {
    await add(r);
    await refresh();
  };

  return (
    <div className={`${currentThemeStyles.cardClasses} h-full flex flex-col`}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">Teia das Relacoes</h2>
        <button onClick={() => onGoBack()} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations["general.goBack"] || "Voltar"}</button>
      </div>

      <div className="flex flex-1 min-h-0">
        <aside className="w-64 shrink-0 border-r p-3 space-y-1 flex flex-col">
          <label className="text-xs opacity-80">Mundo ativo</label>
          <select value={worldSel === null ? "" : String(worldSel)} onChange={(e) => setWorldSel(e.target.value ? Number(e.target.value) : null)} className="px-2 py-1 rounded border text-sm bg-transparent">
            <option value="">Todos os mundos</option>
            {worlds.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
          <div className="h-px my-1 bg-current opacity-10" />
          {WEBS.map((w) => (
            <button key={w.key} onClick={() => setWeb(w.key)}
              className={`text-left text-sm px-3 py-2 rounded ${web === w.key ? currentThemeStyles.primaryButtonClasses : currentThemeStyles.secondaryButtonClasses}`}>
              {w.label}
            </button>
          ))}
          <div className={`mt-3 p-2 rounded text-xs opacity-80 ${currentThemeStyles.cardClasses}`}>{currentDesc}</div>
          <button onClick={() => setShowForm((s) => !s)} className={`mt-auto ${currentThemeStyles.secondaryButtonClasses} !px-2 !py-1 !text-xs`}>
            {showForm ? "Ocultar formulario" : "+ Nova relacao"}
          </button>
        </aside>

        <main className="flex-1 min-w-0 p-3 space-y-3 overflow-y-auto">
          {error && <p className="text-xs text-red-500">{error}</p>}
          {isLoading && <p className="text-sm opacity-60">Carregando... (relacoes)</p>}
          {showForm && (
            <RelationForm activeUserId={activeUserId} activeWorldId={worldSel} onSave={save} currentThemeStyles={currentThemeStyles} translations={translations} />
          )}
          <RelationWeb nodes={nodes} links={links} currentThemeStyles={currentThemeStyles} />
          <RelationList relations={shown} onRemove={(id) => remove(id).then(() => refresh())} currentThemeStyles={currentThemeStyles} />
        </main>
      </div>
    </div>
  );
};

export default RelationsModule;
