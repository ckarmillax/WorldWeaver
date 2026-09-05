/**
 * LexiconBrowser — Lexicon do idioma (aba ConlangBuilder)
 * Integracao harmonica: busca FTS5 (texto) + FaISS (semantica) no backend.
 */
import React from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/types";
import type { Language } from "@/tomes_of_creation/conlang_builder/types";

interface Props { language: Language; currentThemeStyles: ThemeModeStyles; translations: Translations; activeUserId: number | null; }

export const LexiconBrowser: React.FC<Props> = ({ language, currentThemeStyles, translations }) => (
  <div className="p-4">
    <h3 className={`text-lg font-semibold mb-2 ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>
      {translations["conlang.lexicon.title"] || "Lexicon"} — {language.displayName}
    </h3>
    <p className={`${currentThemeStyles.dashboardSectionParagraphClasses}`}>
      {translations["conlang.lexicon.placeholder"] || "Gerencie as palavras, definicoes e etimologias do idioma."}
    </p>
    <div className={`mt-4 p-4 border rounded text-center opacity-60 ${currentThemeStyles.cardClasses}`}>
      {translations["conlang.lexicon.comingSoon"] || "O lexicon com busca FTS5 + FaISS sera integrado aqui (nas proximas ondas)."}
    </div>
  </div>
);

export default LexiconBrowser;