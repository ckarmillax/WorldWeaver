/**
 * LanguagePanel - Lista lateral de idiomas criados
 */
import React from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Translations } from '../../types';
import { Language } from '../types';
import { MaterialAddIcon } from '../../components/shared/MaterialIcons';

interface LanguagePanelProps {
  languages: Language[];
  isLoading: boolean;
  activeLanguageId: string | null;
  onSetActiveLanguageId: (id: string | null) => void;
  onEditLanguage: (lang: Language) => void;
  onCreateLanguage: () => void;
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  successMessage: string | null;
  errorMessage: string | null;
}

export const LanguagePanel: React.FC<LanguagePanelProps> = ({
  languages,
  isLoading,
  activeLanguageId,
  onSetActiveLanguageId,
  onEditLanguage,
  onCreateLanguage,
  currentThemeStyles,
  translations,
  successMessage,
  errorMessage,
}) => {
  return (
    <div className={`w-64 ${currentThemeStyles.sidebarClasses} flex flex-col border-r overflow-y-auto`}>
      <div className={`p-4 border-b ${currentThemeStyles.sidebarBorderClasses}`}>
        <h3 className={`font-semibold text-sm ${currentThemeStyles.textSecondaryClasses}`}>
          {translations['colangSubMenu.languages'] || 'Idiomas'}
        </h3>
      </div>
      <div className="p-2">
        <button
          onClick={onCreateLanguage}
          className={`w-full ${currentThemeStyles.primaryButtonClasses} py-2 text-sm flex items-center justify-center`}
        >
          <MaterialAddIcon className="w-4 h-4 mr-1" />
          {translations['colangSubMenu.createLanguageBtn'] || 'Novo Idioma'}
        </button>
      </div>
      {errorMessage && (
        <div className="p-2">
          <div className="bg-red-500/20 text-red-400 text-xs p-2 rounded">{errorMessage}</div>
        </div>
      )}
      {successMessage && (
        <div className="p-2">
          <div className="bg-green-500/20 text-green-400 text-xs p-2 rounded">{successMessage}</div>
        </div>
      )}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className={`p-4 text-center text-sm ${currentThemeStyles.mutedTextClasses}`}>
            {translations['colangSubMenu.loading'] || 'Carregando...'}
          </div>
        ) : languages.length === 0 ? (
          <div className={`p-4 text-center text-sm ${currentThemeStyles.mutedTextClasses}`}>
            {translations['colangSubMenu.noLanguages'] || 'Nenhum idioma criado.'}
          </div>
        ) : (
          languages.map((lang) => (
            <div
              key={lang.id}
              onClick={() => onSetActiveLanguageId(lang.id)}
              onContextMenu={(e) => {
                e.preventDefault();
                onEditLanguage(lang);
              }}
              className={`p-3 m-1 rounded cursor-pointer transition-colors ${
                activeLanguageId === lang.id
                  ? currentThemeStyles.activeItemClasses
                  : currentThemeStyles.itemClasses
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className={`font-medium text-sm ${currentThemeStyles.textClasses}`}>{lang.name}</span>
                  <p className={`text-xs ${currentThemeStyles.mutedTextClasses}`}>{lang.displayName}</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditLanguage(lang);
                  }}
                  className={`p-1 rounded hover:${currentThemeStyles.hoverColorClasses.split(' ')[0]}`}
                >
                  ✏️
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};