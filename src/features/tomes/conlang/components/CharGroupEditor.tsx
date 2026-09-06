/**
 * CharGroupEditor — Edita os grupos de caracteres (glifos/fonemas) de um idioma.
 * Grava em conlang_char_groups (IndexedDB) e alimenta o WordGenerator/WordEvolver
 * (e o backend /api/conlang/generate via charGroups).
 */
import React, { useMemo, useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/core/types";
import { CONLANG_STORES, type GroupType } from "@/features/tomes/conlang/types";
import { useConlangDB } from "@/features/tomes/conlang/hooks/useConlangDB";

interface Props {
  language: { displayName: string; slug: string };
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
}

interface GroupRow {
  id?: number;
  langId: string;
  title: string;
  label: string;
  run: string;
  type: GroupType;
  dropoff: number;
  dropoffOverride: boolean;
  createdAt?: string;
  updatedAt?: string;
  userId?: number;
}

const TYPES: GroupType[] = ["consonant", "vowel", "diphthong", "liquid", "custom"];
const TYPE_LABEL: Record<GroupType, string> = {
  consonant: "Consoante",
  vowel: "Vogal",
  diphthong: "Ditongo",
  liquid: "Liquida",
  custom: "Personalizado",
};

export const CharGroupEditor: React.FC<Props> = ({ language, currentThemeStyles, translations, activeUserId }) => {
  const { data, isLoading, refresh, add, remove } = useConlangDB<GroupRow>(CONLANG_STORES.CHAR_GROUPS, activeUserId);
  const groups = useMemo(() => data.filter((g) => g.langId === language.slug), [data, language.slug]);

  const [title, setTitle] = useState("");
  const [label, setLabel] = useState("");
  const [run, setRun] = useState("");
  const [type, setType] = useState<GroupType>("consonant");
  const [dropoff, setDropoff] = useState(0);
  const [msg, setMsg] = useState("");

  const handleAdd = async () => {
    if (!run.trim()) {
      setMsg("Informe ao menos um caractere/fonema (campo 'run').");
      return;
    }
    try {
      await add({
        langId: language.slug,
        title: title.trim() || label.trim() || "Grupo",
        label: label.trim() || type,
        run: run.trim(),
        type,
        dropoff,
        dropoffOverride: false,
      });
      setTitle(""); setLabel(""); setRun(""); setDropoff(0);
      setMsg("Grupo adicionado.");
      refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : String(err));
    }
  };

  const handleRemove = async (id: number) => {
    try {
      await remove(id);
      refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : String(err));
    }
  };

  const inputCls = `px-2 py-1 text-sm rounded border bg-transparent ${currentThemeStyles.cardClasses}`;

  return (
    <div className="p-4">
      <h3 className={`text-lg font-semibold mb-2 ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>
        Glifos / Grupos de Caracteres — {language.displayName}
      </h3>
      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>
        Defina os grupos de caracteres (consoantes, vogais, liquidas, etc.) usados pelo gerador de palavras.
      </p>

      <div className={`mt-3 p-3 border rounded ${currentThemeStyles.cardClasses}`}>
        <div className="flex flex-wrap gap-2">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="titulo (ex: Vogais)" className={`w-36 ${inputCls}`} />
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="rotulo (ex: V)" className={`w-20 ${inputCls}`} />
          <input value={run} onChange={(e) => setRun(e.target.value)} placeholder="ex: aeiou" className={`flex-1 min-w-[120px] ${inputCls}`} />
          <select value={type} onChange={(e) => setType(e.target.value as GroupType)} className={`${inputCls}`}>
            {TYPES.map((t) => (<option key={t} value={t}>{TYPE_LABEL[t]}</option>))}
          </select>
          <input type="number" min={0} max={50} value={dropoff} onChange={(e) => setDropoff(Math.max(0, Math.min(50, Number(e.target.value) || 0)))} placeholder="dropoff %" className={`w-24 ${inputCls}`} />
          <button onClick={handleAdd} className={`px-4 py-1.5 rounded text-sm ${currentThemeStyles.primaryButtonClasses}`}>
            Adicionar
          </button>
        </div>
        {msg && <p className="text-xs mt-2 opacity-80">{msg}</p>}
      </div>

      <div className="mt-3">
        {isLoading && <p className="text-sm opacity-70">Carregando...</p>}
        {groups.length === 0 && !isLoading && (
          <p className="text-sm opacity-70">Nenhum grupo ainda. Adicione o primeiro acima (ex.: run 'aeiou' type Vogal).</p>
        )}
        {groups.map((g) => (
          <div key={g.id ?? `${g.title}-${g.label}`} className={`flex items-center justify-between gap-2 p-2 border-b text-sm ${currentThemeStyles.cardClasses}`}>
            <div>
              <span className="font-semibold">{g.title}</span>
              <span className="text-xs opacity-60 ml-2">[{TYPE_LABEL[g.type]}]</span>
              <span className="ml-2">{g.run.split("").join(" ")}</span>
              {g.dropoff > 0 && <span className="text-xs opacity-50 ml-2">dropoff {g.dropoff}%</span>}
            </div>
            {typeof g.id === "number" && (
              <button onClick={() => handleRemove(g.id as number)} className="text-xs opacity-70 hover:opacity-100">Remover</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CharGroupEditor;
