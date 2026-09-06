/**
 * ConceptListEditor — Lista de conceitos (Swadesh) e geração de palavras p/ cada um.
 * Usa os charGroups do idioma + o gerador local; salva no léxico (conlang_lexicon).
 */
import React, { useMemo, useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/core/types";
import { CONLANG_STORES, type Language, type CharacterGroup, type WordGenConfig } from "@/features/tomes/conlang/types";
import { useConlangDB } from "@/features/tomes/conlang/hooks/useConlangDB";
import { useWordGeneration } from "@/features/tomes/conlang/hooks/useWordGen";

interface Props {
  language: Language;
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
}

interface LexRow { id?: number; langId: string; word: string; meaning?: string; createdAt?: string; updatedAt?: string; userId?: number }

const CONCEPTS = [
  "eu", "tu", "nos", "vos", "quem", "que", "agua", "fogo", "terra", "ceu", "sol", "lua", "estrela",
  "mao", "pe", "olho", "ouvido", "nariz", "boca", "dente", "lingua", "sangue", "osso", "coracao",
  "arvore", "folha", "raiz", "pedra", "montanha", "rio", "mar", "vento", "chuva", "noite", "dia",
  "homem", "mulher", "crianca", "peixe", "ave", "cao", "casa", "nome", "comer", "beber", "dormir",
];

function buildConfig(slug: string): WordGenConfig {
  return {
    languageId: slug, maxWordLength: 4, monosyllableRate: 25, characterGroupDropoff: 0, maxSyllables: 3,
    capitalizeWords: false, sentencesPerText: 5, outputStyle: "wordlist", sortBy: "none",
    sentencePre: { pre: "", post: "" }, sentenceInterro: { pre: "", post: "" }, sentenceExcl: { pre: "", post: "" },
  };
}

export const ConceptListEditor: React.FC<Props> = ({ language, currentThemeStyles, translations, activeUserId }) => {
  const { data: charGroups } = useConlangDB<CharacterGroup>(CONLANG_STORES.CHAR_GROUPS, activeUserId);
  const { data: lexicon, refresh, add: addLex } = useConlangDB<LexRow>(CONLANG_STORES.LEXICON, activeUserId);
  const gen = useWordGeneration();
  const langGroups = useMemo(() => charGroups.filter((g) => g.langId === language.slug), [charGroups, language.slug]);
  const [words, setWords] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [generating, setGenerating] = useState<string | null>(null);

  const saved = useMemo(() => new Set(lexicon.filter((l) => l.langId === language.slug).map((l) => l.meaning).filter(Boolean)), [lexicon, language.slug]);
  const wordsFor = (k: string) => (saved.has(k) ? (lexicon.find((l) => l.langId === language.slug && l.meaning === k)?.word || "") : (words[k] || ""));

  const generateOne = async (concept: string) => {
    if (langGroups.length === 0) { setMsg("Crie grupos de caracteres antes de gerar."); return; }
    setGenerating(concept);
    try {
      const res = await gen.generateLocal(buildConfig(language.slug), langGroups);
      const w = (res.words || [])[0] || "";
      setWords((s) => ({ ...s, [concept]: w }));
    } catch { setMsg("Falha ao gerar."); }
    finally { setGenerating(null); }
  };

  const generateAll = async () => {
    if (langGroups.length === 0) { setMsg("Crie grupos de caracteres antes de gerar."); return; }
    setGenerating("__all__");
    const next: Record<string, string> = {};
    for (const c of CONCEPTS) {
      const res = await gen.generateLocal(buildConfig(language.slug), langGroups);
      next[c] = (res.words || [])[0] || "";
    }
    setWords(next);
    setGenerating(null);
  };

  const saveOne = async (concept: string) => {
    const w = wordsFor(concept);
    if (!w.trim()) { setMsg("Gere uma palavra antes de salvar."); return; }
    try {
      await addLex({ langId: language.slug, word: w.trim(), meaning: concept });
      setMsg("Salvo: " + concept + " = " + w.trim());
      refresh();
    } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); }
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
        <h3 className={`text-lg font-semibold ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>Conceitos / Swadesh — {language.displayName}</h3>
        <button onClick={generateAll} disabled={!!generating || langGroups.length === 0} className={`px-3 py-1 rounded text-sm ${currentThemeStyles.primaryButtonClasses}`}>
          {generating === "__all__" ? "Gerando..." : "Gerar todos"}
        </button>
      </div>
      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>Gere/edite a palavra para cada conceito e salve no léxico.</p>
      {msg && <p className="text-xs text-amber-600">{msg}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
        {CONCEPTS.map((c) => {
          const w = wordsFor(c);
          return (
            <div key={c} className={`flex items-center gap-2 p-1 border-b text-sm ${currentThemeStyles.cardClasses}`}>
              <span className="w-24 shrink-0 opacity-90">{c}</span>
              <input value={w} onChange={(e) => setWords((s) => ({ ...s, [c]: e.target.value }))} placeholder="palavra" className="flex-1 min-w-[80px] px-1 py-0.5 rounded border text-sm bg-transparent" />
              <button onClick={() => generateOne(c)} disabled={!!generating} className="text-xs opacity-80">{generating === c ? "..." : "Gerar"}</button>
              <button onClick={() => saveOne(c)} className={`text-xs ${saved.has(c) ? "opacity-50" : "opacity-90 underline"}`}>{saved.has(c) ? "salvo" : "Salvar"}</button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ConceptListEditor;