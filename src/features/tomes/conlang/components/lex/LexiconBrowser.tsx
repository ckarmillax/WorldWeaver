/**
 * LexiconBrowser — Lexicon do idioma (aba ConlangBuilder)
 * Lista, adiciona e remove verbetes (IndexedDB local).
 * Busca semantica (FaISS/FTS5) sera adicionada em ondas futuras.
 */
import React, { useMemo, useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/types";
import { CONLANG_STORES, type Language } from "@/features/tomes/conlang/types";
import { useConlangDB } from "@/features/tomes/conlang/hooks/useConlangDB";

interface Props {
  language: Language;
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
}

interface LexiconEntry {
  id?: number;
  langId: string;
  word: string;
  meaning?: string;
  createdAt?: string;
  updatedAt?: string;
  userId?: number;
}

export const LexiconBrowser: React.FC<Props> = ({ language, currentThemeStyles, translations, activeUserId }) => {
  const { data, isLoading, refresh, add, remove } = useConlangDB<LexiconEntry>(CONLANG_STORES.LEXICON, activeUserId);
  const entries = useMemo(() => data.filter((e) => e.langId === language.slug), [data, language.slug]);

  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [msg, setMsg] = useState("");

  const handleAdd = async () => {
    if (!word.trim()) return;
    try {
      await add({ langId: language.slug, word: word.trim(), meaning: meaning.trim() });
      setWord("");
      setMeaning("");
      setMsg("Verbet adicionado.");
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

  return (
    <div className="p-4">
      <h3 className={`text-lg font-semibold mb-2 ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>
        {translations["conlang.lexicon.title"] || "Lexicon"} — {language.displayName}
      </h3>
      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>
        {translations["conlang.lexicon.placeholder"] ||
          "Gerencie as palavras, definicoes e etimologias do idioma."}
      </p>

      <div className={`mt-3 p-3 border rounded ${currentThemeStyles.cardClasses}`}>
        <div className="flex flex-wrap gap-2">
          <input
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="palavra"
            className="flex-1 min-w-[140px] px-2 py-1 text-sm rounded border bg-transparent"
          />
          <input
            value={meaning}
            onChange={(e) => setMeaning(e.target.value)}
            placeholder="definicao"
            className="flex-[2] min-w-[180px] px-2 py-1 text-sm rounded border bg-transparent"
          />
          <button
            onClick={handleAdd}
            className={`px-4 py-1.5 rounded text-sm ${currentThemeStyles.primaryButtonClasses}`}
          >
            Adicionar
          </button>
        </div>
        {msg && <p className="text-xs mt-2 opacity-80">{msg}</p>}
      </div>

      <div className="mt-3">
        {isLoading && <p className="text-sm opacity-70">Carregando...</p>}
        {entries.length === 0 && !isLoading && (
          <p className="text-sm opacity-70">Nenhum verbet ainda para este idioma.</p>
        )}
        {entries.map((e) => (
          <div
            key={e.id ?? e.word + Math.random()}
            className={`flex items-center justify-between gap-2 p-2 border-b text-sm ${currentThemeStyles.cardClasses}`}
          >
            <div>
              <span className="font-medium">{e.word}</span>
              {e.meaning && <span className="opacity-70 ml-2">— {e.meaning}</span>}
            </div>
            {typeof e.id === "number" && (
              <button
                onClick={() => handleRemove(e.id as number)}
                className="text-xs opacity-70 hover:opacity-100"
                title="Remover verbet"
              >
                Remover
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LexiconBrowser;
