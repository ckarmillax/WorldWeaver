/**
 * LanguagePanel — Lista lateral de idiomas
 */
import React from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/types";
import type { Language } from "@/tomes_of_creation/conlang_builder/types";
import { MaterialAddIcon } from "@/components/shared/MaterialIcons";

interface Props {
  languages: Language[];
  isLoading: boolean;
  activeLanguageId: number | null;
  onSetActiveLanguageId: (id: number | null) => void;
  onEditLanguage: (lang: Language) => void;
  onCreateLanguage: () => void;
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  successMessage: string | null;
  errorMessage: string | null;
}

export const LanguagePanel: React.FC<Props> = ({
  languages, isLoading, activeLanguageId, onSetActiveLanguageId,
  onEditLanguage, onCreateLanguage, currentThemeStyles, translations, successMessage, errorMessage,
}) => (
  <div className={`w-64 flex flex-col border-r ${currentThemeStyles.cardClasses}`}>
    <div className={`p-4 border-b ${currentThemeStyles.cardTitleBarClasses}`}>
      <span className="font-semibold text-sm">{translations["colangSubMenu.languages"] || "Idiomas"}</span>
    </div>
    <div className="p-2">
      <button onClick={onCreateLanguage} className={`w-full ${currentThemeStyles.primaryButtonClasses} py-2 text-sm flex items-center justify-center`}>
        <MaterialAddIcon className="w-4 h-4 mr-1" />{translations["colangSubMenu.createLanguageBtn"] || "Novo Idioma"}
      </button>
    </div>
    {errorMessage && <div className="p-2"><div className="bg-red-500/20 text-red-400 text-xs p-2 rounded">{errorMessage}</div></div>}
    {successMessage && <div className="p-2"><div className="bg-green-500/20 text-green-400 text-xs p-2 rounded">{successMessage}</div></div>}
    <div className="flex-1 overflow-y-auto">
      {isLoading ? (
        <div className="p-4 text-center text-sm opacity-60">{translations["colangSubMenu.loading"] || "Carregando..."}</div>
      ) : languages.length === 0 ? (
        <div className="p-4 text-center text-sm opacity-60">{translations["colangSubMenu.noLanguages"] || "Nenhum idioma criado."}</div>
      ) : languages.map((lang) => (
        <div key={lang.id}
          onClick={() => onSetActiveLanguageId(lang.id ?? null)}
          onContextMenu={(e) => { e.preventDefault(); onEditLanguage(lang); }}
          className={`p-3 m-1 rounded cursor-pointer ${activeLanguageId === lang.id ? currentThemeStyles.primaryButtonClasses : "hover:opacity-80"}`}
        >
          <span className={`font-medium text-sm ${currentThemeStyles.text}`}>{lang.name}</span>
          <button onClick={(e) => { e.stopPropagation(); onEditLanguage(lang); }} className="ml-2 opacity-70">Editar</button>
        </div>
      ))}
    </div>
  </div>
);

export default LanguagePanel;