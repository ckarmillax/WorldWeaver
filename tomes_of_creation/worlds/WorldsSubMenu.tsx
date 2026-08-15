// tomes_of_creation/worlds/WorldsSubMenu.tsx
import React, { useEffect, useState } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { WindowControls } from '../../components/shared/CommonControls';
import {
  MaterialPublicIcon,
  MaterialAddLocationAltIcon,
  MaterialViewListIcon,
  MaterialCheckCircleIcon,
} from '../../components/shared/MaterialIcons';
import { Translations, WorldSubMenuOptionKey } from '../../types';

interface WorldsSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onNavigateToWorldCreator: () => void;
  onNavigateToWorldViewer: () => void;
  successMessage?: string | null;
  clearSuccessMessage?: () => void;
}

interface SubMenuOption {
  key: string;
  titleKey: string;
  descriptionKey: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  iconColorClass?: string;
  action: () => void;
}

const WorldsSubMenu: React.FC<WorldsSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onNavigateToWorldCreator,
  onNavigateToWorldViewer,
  successMessage,
  clearSuccessMessage,
}) => {
  const [view, setView] = useState<'main' | 'manageWorlds'>('main');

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
    if (view === 'manageWorlds') {
      setView('main');
    } else {
      onGoBack();
    }
  };

  const mainOptions: SubMenuOption[] = [
    {
      key: 'manageWorlds',
      titleKey: 'worldsSubMenu.worlds.title', // "Mundos"
      descriptionKey: 'worldsSubMenu.worlds.description',
      icon: MaterialPublicIcon,
      iconColorClass: 'text-green-600',
      action: () => setView('manageWorlds'),
    },
    // Future categories like "Planes", "Geological Formations" can be added here
  ];
  
  const manageWorldsOptions: SubMenuOption[] = [
    {
      key: 'createWorld',
      titleKey: 'worldsSubMenu.createWorld.title',
      descriptionKey: 'worldsSubMenu.createWorld.description',
      icon: MaterialAddLocationAltIcon,
      iconColorClass: 'text-green-500',
      action: onNavigateToWorldCreator,
    },
    {
      key: 'viewWorlds',
      titleKey: 'worldsSubMenu.viewWorlds.title',
      descriptionKey: 'worldsSubMenu.viewWorlds.description',
      icon: MaterialViewListIcon,
      iconColorClass: 'text-blue-500',
      action: onNavigateToWorldViewer,
    },
  ];

  const renderContent = () => {
    const optionsToRender = view === 'manageWorlds' ? manageWorldsOptions : mainOptions;
    const gridCols = optionsToRender.length > 1 ? 'sm:grid-cols-2' : 'sm:grid-cols-1';

    return (
       <div className={`grid grid-cols-1 ${gridCols} gap-4`}>
        {optionsToRender.map((option) => (
          <button
            key={option.key}
            onClick={option.action}
            className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
            aria-label={translations[option.titleKey] || option.titleKey}
            title={translations[option.descriptionKey] || option.descriptionKey}
          >
            <option.icon className={`w-7 h-7 flex-shrink-0 mt-1 ${option.iconColorClass || (currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : '') }`} style={!currentThemeStyles.text.startsWith('text-') && !option.iconColorClass ? { color: currentThemeStyles.text } : {}} />
            <div className="flex flex-col">
              <span className="font-semibold text-base">{translations[option.titleKey] || option.titleKey}</span>
              <p className="text-xs opacity-80 leading-tight">{translations[option.descriptionKey] || option.descriptionKey}</p>
            </div>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
            <MaterialPublicIcon className="w-4 h-4 mr-2"/>
            {view === 'manageWorlds' 
              ? (translations['worldsSubMenu.manageWorlds.title'] || "Gerenciar Mundos") 
              : (translations['tomesSubMenu.geogravario.title'] || "Geogravário")}
        </h2>
        <button
          onClick={handleBack}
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
        <p className="mb-6 text-sm">
          {view === 'manageWorlds'
            ? (translations['worldsSubMenu.worlds.description'] || "Gerencie seus mundos, continentes e reinos.")
            : (translations['worldsSubMenu.description'] || "Crie, edite e explore os mundos do seu universo.")
          }
        </p>
        {renderContent()}
      </div>
    </div>
  );
};

export default WorldsSubMenu;
