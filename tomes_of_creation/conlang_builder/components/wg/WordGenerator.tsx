/**
 * WordGenerator — Gerador de palavras (aba ConlangBuilder)
 * Integracao harmonica: geracao local + vetores FaISS + grafo no backend.
 */
import React from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/types";
import type { Language } from "@/tomes_of_creation/conlang_builder/types";

interface Props { language: Language; currentThemeStyles: ThemeModeStyles; translations: Translations; activeUserId: number | null; }

export const WordGenerator: React.FC<Props> = ({ language, currentThemeStyles, translations }) => (
  <div className="p-4">
    <h3 className={`text-lg font-semibold mb-2 ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>
      {translations["conlang.wordGenerator.title"] || "Gerador de Palavras"} — {language.displayName}
    </h3>
    <p className={`${currentThemeStyles.dashboardSectionParagraphClasses}`}>
      {translations["conlang.wordGenerator.placeholder"] || "Configure grupos de caracteres e silabas para gerar vocabulario."}
    </p>
    <div className={`mt-4 p-4 border rounded text-center opacity-60 ${currentThemeStyles.cardClasses}`}>
      {translations["conlang.wordGenerator.comingSoon"] || "A geracao local sera integrada aqui (nas proximas ondas)."}
    </div>
  </div>
);

export default WordGenerator;