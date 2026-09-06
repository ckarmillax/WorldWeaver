/**
 * WordEvolver — Evolucao de palavras (aba ConlangBuilder)
 * Usa o SoundChangeEngine local (com trace de regras aplicadas).
 */
import React, { useMemo, useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/core/types";
import {
  CONLANG_STORES,
  type Language,
  type CharacterGroup,
  type Transform,
  type SoundChange,
} from "@/features/tomes/conlang/types";
import { useConlangDB } from "@/features/tomes/conlang/hooks/useConlangDB";
import { useWordEvolve } from "@/features/tomes/conlang/hooks/useWordEvolve";

interface Props {
  language: Language;
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
}

export const WordEvolver: React.FC<Props> = ({ language, currentThemeStyles, translations, activeUserId }) => {
  const { data: charGroups } = useConlangDB<CharacterGroup>(CONLANG_STORES.CHAR_GROUPS, activeUserId);
  const { data: transforms } = useConlangDB<Transform>(CONLANG_STORES.TRANSFORMS, activeUserId);
  const { data: soundChanges } = useConlangDB<SoundChange>(CONLANG_STORES.SOUND_CHANGES, activeUserId);

  const langGroups = useMemo(() => charGroups.filter((g) => g.langId === language.slug), [charGroups, language.slug]);
  const langTransforms = useMemo(() => transforms.filter((t) => t.langId === language.slug), [transforms, language.slug]);
  const langSound = useMemo(() => soundChanges.filter((s) => s.langId === language.slug), [soundChanges, language.slug]);

  const [input, setInput] = useState<string>("tome, kala, raana");
  const ev = useWordEvolve();

  const words = useMemo(
    () => input.split(/[,\n]/).map((w) => w.trim()).filter(Boolean),
    [input]
  );

  const handleEvolve = async () => {
    await ev.evolve(words, langGroups, langTransforms, langSound);
  };

  return (
    <div className="p-4">
      <h3 className={`text-lg font-semibold mb-2 ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>
        {translations["conlang.wordEvolver.title"] || "Evolucao de Palavras"} — {language.displayName}
      </h3>
      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>
        {translations["conlang.wordEvolver.placeholder"] ||
          "Aplique mudancas sonoras e transformacoes para evoluir o lexico. Separe as palavras por virgula."}
      </p>

      <div className={`mt-3 p-3 border rounded ${currentThemeStyles.cardClasses}`}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={3}
          className="w-full px-2 py-1 text-sm rounded border bg-transparent"
          placeholder="palavras separadas por virgula"
        />
        <div className="flex flex-wrap gap-4 items-center mt-2 text-xs">
          <span>Regras: {langSound.length}</span>
          <span>Transformacoes: {langTransforms.length}</span>
          <button
            onClick={handleEvolve}
            disabled={ev.isEvolving || words.length === 0}
            className={`px-4 py-1.5 rounded text-sm ${currentThemeStyles.primaryButtonClasses}`}
          >
            {ev.isEvolving ? "Evoluindo..." : "Evoluir"}
          </button>
        </div>
      </div>

      {ev.evolved && ev.evolved.length > 0 && (
        <div className="mt-4">
          <div className="flex flex-wrap gap-2">
            {ev.evolved.map((w, i) => (
              <span key={i} className={`px-2 py-1 rounded text-sm ${currentThemeStyles.secondaryButtonClasses}`}>
                {w}
              </span>
            ))}
          </div>
          {ev.rulesTrace && ev.rulesTrace.length > 0 && (
            <div className={`mt-3 p-2 border rounded text-xs ${currentThemeStyles.cardClasses}`}>
              {ev.rulesTrace.map((trace, i) => (
                <div key={i} className="opacity-80">{JSON.stringify(trace)}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WordEvolver;
