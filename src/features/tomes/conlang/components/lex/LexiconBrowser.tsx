/**
 * LexiconBrowser — Lexicon do idioma (aba ConlangBuilder)
 * Lista, adiciona e remove verbetes (IndexedDB local) e oferece busca
 * semantica via backend FaISS (/api/search), com fallback local.
 */
import React, { useMemo, useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/core/types";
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

const BACKEND_URL = "http://127.0.0.1:5000";

async function indexEntry(entry: { word: string; meaning?: string }, langSlug: string) {
  try {
    await fetch(`${BACKEND_URL}/api/index`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        doc_id: `conlang_${langSlug}_${entry.word}`,
        text: `${entry.word} ${entry.meaning || ""}`.trim(),
        metadata: { lang: langSlug, type: "lexicon" },
      }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    /* backend offline: indexar e opcional */
  }
}

interface SemanticHit {
  doc_id?: string;
  text?: string;
  score?: number;
  metadata?: Record<string, unknown>;
}

export const LexiconBrowser: React.FC<Props> = ({ language, currentThemeStyles, translations, activeUserId }) => {
  const { data, isLoading, refresh, add, remove } = useConlangDB<LexiconEntry>(CONLANG_STORES.LEXICON, activeUserId);
  const entries = useMemo(() => data.filter((e) => e.langId === language.slug), [data, language.slug]);

  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [msg, setMsg] = useState("");

  const [query, setQuery] = useState("");
  const [tran, setTran] = useState<Record<string, string>>({});
  const [semantic, setSemantic] = useState<SemanticHit[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [semanticBadge, setSemanticBadge] = useState<string | null>(null);

  const localFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.word.toLowerCase().includes(q) || (e.meaning || "").toLowerCase().includes(q));
  }, [entries, query]);

  const handleAdd = async () => {
    if (!word.trim()) return;
    try {
      const newId = await add({ langId: language.slug, word: word.trim(), meaning: meaning.trim() });
      void indexEntry({ word: word.trim(), meaning: meaning.trim() }, language.slug);
      setWord("");
      setMeaning("");
      setMsg("Verbet adicionado.");
      refresh();
      return newId;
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

  const translateDef = async (w: string, txt: string) => {
    try {
      const r = await fetch(BACKEND_URL + "/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: txt, target: "Portugues" }), signal: AbortSignal.timeout(60000) });
      const d = await r.json();
      setTran((m) => ({ ...m, [w]: d.translation || "" }));
    } catch { /* ignorar */ }
  };

  const runSemanticSearch = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    setSemanticBadge(null);
    try {
      const resp = await fetch(`${BACKEND_URL}/api/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, top_k: 8 }),
        signal: AbortSignal.timeout(4000),
      });
      if (!resp.ok) throw new Error(`status ${resp.status}`);
      const body = (await resp.json()) as { results?: SemanticHit[] };
      setSemantic(body.results || []);
      setSemanticBadge("semantica (FaISS)");
    } catch {
      setSemantic(null);
      setSemanticBadge("indisponivel (backend offline) — usando pesquisa local");
    } finally {
      setSearching(false);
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

      <div className={`mt-3 p-3 border rounded ${currentThemeStyles.cardClasses}`}>
        <div className="flex flex-wrap gap-2">
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSemantic(null); setSemanticBadge(null); }}
            placeholder="buscar verbetes..."
            className="flex-1 min-w-[160px] px-2 py-1 text-sm rounded border bg-transparent"
          />
          <button
            onClick={runSemanticSearch}
            disabled={searching || !query.trim()}
            className={`px-4 py-1.5 rounded text-sm ${currentThemeStyles.secondaryButtonClasses}`}
          >
            {searching ? "Buscando..." : "Busca semantica"}
          </button>
        </div>
        {semanticBadge && <p className="text-xs mt-2 opacity-80">{semanticBadge}</p>}
        {semantic && semantic.length > 0 && (
          <div className="mt-2">
            <span className="text-xs opacity-70">Resultados semantica (top):</span>
            <ul className="text-sm mt-1 space-y-1">
              {semantic.map((h, i) => (
                <li key={i}>
                  {(h.text || String(h.doc_id || ""))}{" "}
                  {typeof h.score === "number" && (
                    <span className="opacity-60 text-xs">({h.score.toFixed(3)})</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-3">
        {isLoading && <p className="text-sm opacity-70">Carregando...</p>}
        {localFiltered.length === 0 && !isLoading && (
          <p className="text-sm opacity-70">Nenhum verbet encontrado.</p>
        )}
        {localFiltered.map((e) => (
          <div
            key={e.id ?? `${e.word}-${e.createdAt || ""}`}
            className={`flex items-center justify-between gap-2 p-2 border-b text-sm ${currentThemeStyles.cardClasses}`}
          >
            <div>
              <span className="font-medium">{e.word}</span>
              {e.meaning && <span className="opacity-70 ml-2">— {e.meaning}</span>}
            </div>
            <button onClick={() => translateDef(e.word, e.meaning || e.word)} className="text-xs opacity-70 hover:opacity-100 mr-2" title="Traduzir definicao p/ pt">Traduzir</button>
            {tran[e.word] && <span className="text-xs opacity-70">{tran[e.word]}</span>}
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
