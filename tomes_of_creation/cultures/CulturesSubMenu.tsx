// tomes_of_creation/cultures/CulturesSubMenu.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialGroupsIcon, MaterialNoteAddIcon, MaterialViewListIcon, MaterialCheckCircleIcon, MaterialPsychologyIcon, MaterialTempleHinduIcon } from '../../components/shared/MaterialIcons';
import { Translations, CultureSubMenuOptionKey } from '../../types';

interface CulturesSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onNavigateToCultureCreator: () => void;
  onNavigateToCultureViewer: () => void;
  successMessage?: string | null;
  clearSuccessMessage?: () => void;
}

interface SubMenuOption {
  key: CultureSubMenuOptionKey;
  titleKey: string;
  descriptionKey: string;
  icon: React.FC<React.SVGProps<SVGSVGElement> & { className?: string; title?: string }>;
  iconColorClass?: string;
  action: () => void;
  disabled?: boolean;
}

const CulturesSubMenu: React.FC<CulturesSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onNavigateToCultureCreator,
  onNavigateToCultureViewer,
  successMessage,
  clearSuccessMessage,
}) => {
  const [view, setView] = useState<'main' | 'cultures'>('main');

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
  
  const cultureActionsOptions: SubMenuOption[] = [
    {
      key: 'createCulture',
      titleKey: 'culturesSubMenu.createCulture.title',
      descriptionKey: 'culturesSubMenu.createCulture.description',
      icon: MaterialNoteAddIcon,
      iconColorClass: 'text-green-500',
      action: onNavigateToCultureCreator,
    },
    {
      key: 'viewCultures',
      titleKey: 'culturesSubMenu.viewCultures.title',
      descriptionKey: 'culturesSubMenu.viewCultures.description',
      icon: MaterialViewListIcon,
      iconColorClass: 'text-blue-500',
      action: onNavigateToCultureViewer,
    },
  ];

  const renderCultureActionsMenu = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {cultureActionsOptions.map((option) => (
        <button
          key={option.key}
          onClick={option.action}
          disabled={option.disabled}
          className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0`}
          aria-label={translations[option.titleKey] || option.titleKey}
          title={option.disabled ? (translations['general.futureFeature'] || "Funcionalidade futura") : (translations[option.descriptionKey] || option.descriptionKey)}
        >
          <option.icon className={`w-7 h-7 flex-shrink-0 mt-1 ${option.iconColorClass || (currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : '') }`} style={!currentThemeStyles.text.startsWith('text-') && !option.iconColorClass ? { color: currentThemeStyles.text } : {}} />
          <div className="flex flex-col">
            <span className="font-semibold text-base">{translations[option.titleKey] || option.titleKey}</span>
            <span className="text-xs opacity-80 leading-tight">{translations[option.descriptionKey] || option.descriptionKey}</span>
          </div>
        </button>
      ))}
    </div>
  );

  const renderMainView = () => (
    <>
      <p className="mb-6 text-sm">
        {translations['culturesSubMenu.description'] || "Crie, gerencie e explore as diversas culturas que moldam seus mundos."}
      </p>
      <div className="grid grid-cols-1 gap-4">
        <button
          onClick={() => setView('cultures')}
          className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
          aria-label={translations['culturesSubMenu.cultures.title'] || "Culturas"}
          title={translations['culturesSubMenu.cultures.description'] || "Gerencie as culturas, sociedades e tradições dos seus mundos."}
        >
          <MaterialGroupsIcon className={`w-7 h-7 flex-shrink-0 mt-1 text-teal-500`} />
          <div className="flex flex-col">
            <span className="font-semibold text-base">{translations['culturesSubMenu.cultures.title'] || "Culturas"}</span>
            <span className="text-xs opacity-80 leading-tight">{translations['culturesSubMenu.cultures.description'] || "Gerencie as culturas, sociedades e tradições dos seus mundos."}</span>
          </div>
        </button>

        <button
          disabled
          className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full disabled:opacity-50 disabled:cursor-not-allowed`}
          aria-label={translations['culturesSubMenu.philosophies.title'] || "Filosofias"}
          title={translations['culturesSubMenu.philosophies.description'] || "Explore as correntes de pensamento e as grandes questões que moldam as sociedades."}
        >
          <MaterialPsychologyIcon className={`w-7 h-7 flex-shrink-0 mt-1 text-indigo-500`} />
          <div className="flex flex-col">
            <span className="font-semibold text-base">{translations['culturesSubMenu.philosophies.title'] || "Filosofias"}</span>
            <span className="text-xs opacity-80 leading-tight">{translations['culturesSubMenu.philosophies.description'] || "Explore as correntes de pensamento e as grandes questões que moldam as sociedades."}</span>
          </div>
        </button>

        <button
          disabled
          className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full disabled:opacity-50 disabled:cursor-not-allowed`}
          aria-label={translations['culturesSubMenu.mythsAndLegends.title'] || "Mitos e Lendas"}
          title={translations['culturesSubMenu.mythsAndLegends.description'] || "Narre as histórias primordiais, os contos heróicos e as lendas que formam o imaginário popular."}
        >
          <MaterialTempleHinduIcon className={`w-7 h-7 flex-shrink-0 mt-1 text-amber-600`} />
          <div className="flex flex-col">
            <span className="font-semibold text-base">{translations['culturesSubMenu.mythsAndLegends.title'] || "Mitos e Lendas"}</span>
            <span className="text-xs opacity-80 leading-tight">{translations['culturesSubMenu.mythsAndLegends.description'] || "Narre as histórias primordiais, os contos heróicos e as lendas que formam o imaginário popular."}</span>
          </div>
        </button>
      </div>
    </>
  );

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
            <MaterialGroupsIcon className="w-4 h-4 mr-2"/>
            {translations['tomesSubMenu.cultuario.title'] || "Cultuário"}
        </h2>
        <button
          onClick={view === 'cultures' ? () => setView('main') : onGoBack}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['general.goBack'] || "Voltar"}
          title={translations['general.goBack'] || "Voltar"}
        >
          {translations['general.goBack'] || "Voltar"}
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
        {view === 'main' ? renderMainView() : renderCultureActionsMenu()}
      </div>
    </div>
  );
};

export default CulturesSubMenu;
