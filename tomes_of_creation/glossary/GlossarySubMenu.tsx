// tomes_of_creation/glossary/GlossarySubMenu.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { WindowControls } from '../../components/shared/CommonControls';
import {
  MaterialTranslateIcon,
  MaterialMenuBookIcon,
  MaterialNoteAddIcon,
  MaterialLocalLibraryIcon,
  MaterialCheckCircleIcon
} from '../../components/shared/MaterialIcons';
import { Translations, MainApplicationView } from '../../types';

interface GlossarySubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onNavigate: (view: 'glossaryCreator' | 'glossaryViewer') => void;
  successMessage?: string | null;
  clearSuccessMessage?: () => void;
}

const GlossarySubMenu: React.FC<GlossarySubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onNavigate,
  successMessage,
  clearSuccessMessage
}) => {
  const [view, setView] = useState<'main' | 'dictionaries'>('main');

  useEffect(() => {
    let timerId: number | undefined;
    if (successMessage && clearSuccessMessage) {
      timerId = window.setTimeout(() => {
        clearSuccessMessage();
      }, 5000);
    }
    return () => {
      if (timerId) clearTimeout(timerId);
    };
  }, [successMessage, clearSuccessMessage]);
  
  const handleBack = () => {
    if (view === 'dictionaries') {
        setView('main');
    } else {
        onGoBack();
    }
  };

  const renderContent = () => {
    if (view === 'dictionaries') {
        return (
            <div className="space-y-4">
                <p className="text-sm">{translations['tomesSubMenu.dictionaries.description'] || 'Adicione palavras e seus significados, organizados em dicionários por língua ou região.'}</p>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                        onClick={() => onNavigate('glossaryCreator')}
                        className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
                        title={translations['glossarySubMenu.createEntry.description'] || "Crie uma nova entrada para seu glossário."}
                    >
                        <MaterialNoteAddIcon className={`w-7 h-7 flex-shrink-0 mt-1 text-green-500`} />
                        <div>
                        <span className="font-semibold text-base">{translations['glossarySubMenu.createEntry.title'] || "Adicionar Palavra"}</span>
                        </div>
                    </button>
                    <button
                        onClick={() => onNavigate('glossaryViewer')}
                        className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
                        title={translations['glossarySubMenu.viewGlossaries.description'] || "Visualize e gerencie seus glossários e palavras criadas."}
                    >
                        <MaterialLocalLibraryIcon className={`w-7 h-7 flex-shrink-0 mt-1 text-blue-500`} />
                        <div>
                        <span className="font-semibold text-base">{translations['glossarySubMenu.viewGlossaries.title'] || "Acessar Glossários"}</span>
                        </div>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              disabled
              className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full disabled:opacity-50 disabled:cursor-not-allowed`}
              title={translations['tomesSubMenu.languageBuilder.description'] || 'Crie e gerencie as línguas e dialetos do seu universo. (Funcionalidade futura)'}
            >
              <MaterialTranslateIcon className={`w-7 h-7 flex-shrink-0 mt-1 text-purple-500`} />
              <div>
                <span className="font-semibold text-base">{translations['tomesSubMenu.languageBuilder.title'] || "Construtor de Línguas"}</span>
                <p className="text-xs opacity-80 leading-tight">{translations['tomesSubMenu.languageBuilder.description'] || 'Crie e gerencie as línguas e dialetos do seu universo. (Funcionalidade futura)'}</p>
              </div>
            </button>
            <button
              onClick={() => setView('dictionaries')}
              className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
              title={translations['tomesSubMenu.dictionaries.description'] || 'Adicione palavras e seus significados, organizados em dicionários por língua ou região.'}
            >
              <MaterialMenuBookIcon className={`w-7 h-7 flex-shrink-0 mt-1 text-yellow-700`} />
              <div>
                <span className="font-semibold text-base">{translations['tomesSubMenu.dictionaries.title'] || "Dicionários"}</span>
                <p className="text-xs opacity-80 leading-tight">{translations['tomesSubMenu.dictionaries.description'] || 'Adicione palavras e seus significados, organizados em dicionários por língua ou região.'}</p>
              </div>
            </button>
        </div>
    );
  }

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
          <MaterialMenuBookIcon className="w-4 h-4 mr-2" />
          {translations['tomesSubMenu.glossario.title'] || "Glossário"}
        </h2>
        <button
          onClick={handleBack}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['general.goBack']}
          title={translations['general.goBack']}
        >
          {translations['general.goBack']}
        </button>
      </div>
      <div className={`p-5 sm:p-6 ${currentThemeStyles.text} overflow-y-auto max-h-[calc(100vh-150px)]`}>
        {successMessage && (
            <div 
                className={`mb-4 p-3 rounded-md flex items-center text-sm ${currentThemeStyles.dashboardSectionClasses} !bg-green-200 dark:!bg-green-800/70 !border-green-400 dark:!border-green-600 text-green-800 dark:text-green-200`}
                role="alert"
            >
                <MaterialCheckCircleIcon className="w-5 h-5 mr-2" />
                {successMessage}
            </div>
        )}
        <p className="mb-6 text-sm">
          {translations['glossarySubMenu.description'] || "Defina as palavras, termos e dialetos únicos dos seus universos."}
        </p>
        {renderContent()}
      </div>
    </div>
  );
};

export default GlossarySubMenu;
