/**
 * RelationsModule — Teia das Relações (módulo próprio).
 * Menu interno (sidebar) com seletor de teias + descrição abaixo;
 * a teia (grafo) fica no centro. Global aparece primeiro.
 */
import React, { useMemo, useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/types";
import { WindowControls } from "@/shared/components/CommonControls";
import { useRelations } from "./hooks/useRelations";
import { RelationWeb } from "./components/RelationWeb";
import RelationForm from "./components/RelationForm";
import RelationList from "./components/RelationList";
import { RELATION_TYPES, RELATION_TYPE, type Relation, type RelationType } from "./types";

type WebKey = RelationType | "all";

const WEBS: { key: WebKey; label: string; desc: string }[] = [
  { key: "all", label: "Global", desc: "Todas as relações do mundo ativo. Clique numa entidade p/ ver todas as conexões dela." },
  ...RELATION_TYPES.map((t) => ({ key: t as WebKey, label: RELATION_TYPE[t].label, desc: RELATION_TYPE[t].description })),
];

interface Props {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  activeUserId: number | null;
  activeWorldId: number | null;
}

export const RelationsModule: React.FC<Props> = ({ currentThemeStyles, translations, onGoBack, activeUserId, activeWorldId }) => {
  const { relations, isLoading, error, refresh, add, remove } = useRelations(activeUserId);
  const [web, setWeb] = useState<WebKey>("all");
  const [showForm, setShowForm] = useState(true);

  const filtered = useMemo(() => {
    if (web === "all") return relations;
    return relations.filter((r) => r.type === web);
  }, [relations, web]);

  const currentDesc = WEBS.find((w) => w.key === web)?.desc || "";

  const save = async (r: Omit<Relation, "id" | "createdAt" | "updatedAt" | "userId">) => {
    await add(r);
    await refresh();
  };

  return (
    <div className={`${currentThemeStyles.cardClasses} h-full flex flex-col`}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">Teia das Relações</h2>
        <button onClick={() => onGoBack()} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations["general.goBack"] || "Voltar"}</button>
      </div>

      <div className="flex flex-1 min-h-0">
        <aside className="w-64 shrink-0 border-r p-3 space-y-1 flex flex-col">
          {WEBS.map((w) => (
            <button key={w.key} onClick={() => setWeb(w.key)}
              className={`text-left text-sm px-3 py-2 rounded ${web === w.key ? currentThemeStyles.primaryButtonClasses : currentThemeStyles.secondaryButtonClasses}`}>
              {w.label}
            </button>
          ))}
          <div className={`mt-3 p-2 rounded text-xs opacity-80 ${currentThemeStyles.cardClasses}`}>{currentDesc}</div>
          <button onClick={() => setShowForm((s) => !s)} className={`mt-auto ${currentThemeStyles.secondaryButtonClasses} !px-2 !py-1 !text-xs`}>
            {showForm ? "Ocultar formulário" : "+ Nova relação"}
          </button>
        </aside>

        <main className="flex-1 min-w-0 p-3 space-y-3 overflow-y-auto">
          {error && <p className="text-xs text-red-500">{error}</p>}
          {isLoading && <p className="text-sm opacity-60">Carregando... ⏳</p>}
          {showForm && (
            <RelationForm activeUserId={activeUserId} activeWorldId={activeWorldId} onSave={save} currentThemeStyles={currentThemeStyles} translations={translations} />
          )}
          <RelationWeb relations={filtered} activeWorldId={activeWorldId} type={web === "all" ? "all" : (web as RelationType)} currentThemeStyles={currentThemeStyles} />
          <RelationList relations={filtered} onRemove={(id) => remove(id).then(() => refresh())} currentThemeStyles={currentThemeStyles} />
        </main>
      </div>
    </div>
  );
};

export default RelationsModule;