/**
 * WordEvolver — Evolucao de palavras (aba ConlangBuilder)
 * Integracao harmonica: SoundChangeEngine local + grafo Neo4j no backend.
 */
import React from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/types";
import type { Language } from "@/tomes_of_creation/conlang_builder/types";

interface Props { language: Language; currentThemeStyles: ThemeModeStyles; translations: Translations; activeUserId: number | null; }

export const WordEvolver: React.FC<Props> = ({ language, currentThemeStyles, translations }) => (
  <div className="p-4">
    <h3 className={`text-lg font-semibold mb-2 ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>
      {translations["conlang.wordEvolver.title"] || "Evolucao de Palavras"} — {language.displayName}
    </h3>
    <p className={`${currentThemeStyles.dashboardSectionParagraphClasses}`}>
      {translations["conlang.wordEvolver.placeholder"] || "Aplique mudancas sonoras e transformacoes para evoluir o lexico."}
    </p>
    <div className={`mt-4 p-4 border rounded text-center opacity-60 ${currentThemeStyles.cardClasses}`}>
      {translations["conlang.wordEvolver.comingSoon"] || "O motor de sound changes sera integrado aqui (nas proximas ondas)."}
    </div>
  </div>
);

export default WordEvolver;