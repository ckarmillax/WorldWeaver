/**
 * WordGenerator — Gerador de palavras (aba ConlangBuilder)
 * Usa a geracao local (SoundChangeEngine) e o backend IA quando disponivel.
 */
import React, { useMemo, useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/core/types";
import {
  CONLANG_STORES,
  type Language,
  type CharacterGroup,
  type WordGenConfig,
} from "@/features/tomes/conlang/types";
import { useConlangDB } from "@/features/tomes/conlang/hooks/useConlangDB";
import { useWordGeneration } from "@/features/tomes/conlang/hooks/useWordGen";

interface Props {
  language: Language;
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
}

type WordSort = "none" | "alphabetical" | "length";
const SORT_OPTIONS: WordSort[] = ["none", "alphabetical", "length"];

export const WordGenerator: React.FC<Props> = ({ language, currentThemeStyles, translations, activeUserId }) => {
  const { data: charGroups } = useConlangDB<CharacterGroup>(CONLANG_STORES.CHAR_GROUPS, activeUserId);
  const langGroups = useMemo(
    () => charGroups.filter((g) => g.langId === language.slug),
    [charGroups, language.slug]
  );

  const [maxSyllables, setMaxSyllables] = useState<number>(3);
  const [capitalize, setCapitalize] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<WordSort>("none");
  const gen = useWordGeneration();

  const buildConfig = (): WordGenConfig => ({
    languageId: language.slug,
    maxWordLength: maxSyllables,
    monosyllableRate: 20,
    characterGroupDropoff: 0,
    maxSyllables,
    capitalizeWords: capitalize,
    sentencesPerText: 5,
    outputStyle: "wordlist",
    sortBy,
    sentencePre: { pre: "", post: "" },
    sentenceInterro: { pre: "", post: "" },
    sentenceExcl: { pre: "", post: "" },
  });

  const handleGenerate = async () => {
    await gen.generate(buildConfig(), langGroups);
  };

  const inputCls = `px-2 py-1 text-sm rounded border ${currentThemeStyles.cardClasses}`;
  const labelCls = "text-sm font-medium mr-2";

  return (
    <div className="p-4">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
        <h3 className={`text-lg font-semibold ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>
          {translations["conlang.wordGenerator.title"] || "Gerador de Palavras"} — {language.displayName}
        </h3>
        {gen.backendAvailable && gen.useBackend && (
          <span className={`text-xs px-2 py-1 rounded ${currentThemeStyles.secondaryButtonClasses}`}>
            IA backend ativa
          </span>
        )}
      </div>

      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>
        {translations["conlang.wordGenerator.placeholder"] ||
          "Configure silabas e gerasse vocabulario a partir dos grupos de caracteres do idioma."}
      </p>

      <div className={`mt-3 p-3 border rounded ${currentThemeStyles.cardClasses}`}>
        <div className="flex flex-wrap gap-4 items-end">
          <label className="flex flex-col text-xs gap-1">
            <span className="font-medium">Max silabas</span>
            <input
              type="number"
              min={1}
              max={15}
              value={maxSyllables}
              onChange={(e) => setMaxSyllables(Math.max(1, Math.min(15, Number(e.target.value) || 1)))}
              className={inputCls}
            />
          </label>
          <label className="flex flex-col text-xs gap-1">
            <span className="font-medium">Ordem</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as WordSort)} className={inputCls}>
              {SORT_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={capitalize} onChange={(e) => setCapitalize(e.target.checked)} />
            Capitalizar
          </label>
          <button
            onClick={handleGenerate}
            disabled={gen.isGenerating || langGroups.length === 0}
            className={`px-4 py-1.5 rounded text-sm ${currentThemeStyles.primaryButtonClasses}`}
          >
            {gen.isGenerating ? "Gerando..." : "Gerar"}
          </button>
        </div>
        {langGroups.length === 0 && (
          <p className="text-xs opacity-70 mt-2">
            Sem grupos de caracteres para este idioma. Crie grupos antes de gerar.
          </p>
        )}
      </div>

      {gen.error && <p className="text-red-500 text-sm mt-2">{gen.error}</p>}

      {gen.result && (
        <div className="mt-4">
          <div className="flex flex-wrap gap-2 mb-3">
            {gen.result.words.slice(0, 40).map((w, i) => (
              <span key={i} className={`px-2 py-1 rounded text-sm ${currentThemeStyles.secondaryButtonClasses}`}>
                {w}
              </span>
            ))}
          </div>
          {gen.result.syllables.length > 0 && (
            <div className={`p-2 border rounded text-xs opacity-70 ${currentThemeStyles.cardClasses}`}>
              <span className="font-medium">Silabas: </span>
              {gen.result.syllables.slice(0, 20).join(", ")}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WordGenerator;
