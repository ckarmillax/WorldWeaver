// tomes_of_creation/BiomesSubMenu.tsx
import React, { useEffect } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialForestIcon, MaterialAddLocationAltIcon, MaterialViewListIcon, MaterialCheckCircleIcon } from '@/shared/components/MaterialIcons';
import { Translations, BiomeSubMenuOptionKey } from '@/core/types';

interface BiomesSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void; // To TomesSubMenu
  onNavigateToBiomeCreator: () => void;
  onNavigateToBiomeViewer: () => void;
  successMessage?: string | null;
  clearSuccessMessage?: () => void;
}

interface SubMenuOption {
  key: BiomeSubMenuOptionKey;
  titleKey: string;
  descriptionKey: string;
  icon: React.FC<React.SVGProps<SVGSVGElement> & { className?: string; title?: string }>;
  iconColorClass?: string;
  action: () => void;
}

const BiomesSubMenu: React.FC<BiomesSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onNavigateToBiomeCreator,
  onNavigateToBiomeViewer,
  successMessage,
  clearSuccessMessage,
}) => {
  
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

  const subMenuOptions: SubMenuOption[] = [
    {
      key: 'createBiome',
      titleKey: 'biomes.createBiome',
      descriptionKey: 'biomes.createBiomeDescription',
      icon: MaterialAddLocationAltIcon,
      iconColorClass: 'text-green-500',
      action: onNavigateToBiomeCreator,
    },
    {
      key: 'viewBiomes',
      titleKey: 'biomes.viewBiomes',
      descriptionKey: 'biomes.viewBiomesDescription',
      icon: MaterialViewListIcon,
      iconColorClass: 'text-blue-500',
      action: onNavigateToBiomeViewer,
    },
  ];

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
            <MaterialForestIcon className="w-4 h-4 mr-2"/>
            {translations['biomesSubMenu.title'] || "Gerenciador de Biomas"}
        </h2>
        <button
          onClick={onGoBack}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['tomesSubMenu.ecossistario.title'] || "Voltar para Ecossistário"}
          title={translations['tomesSubMenu.ecossistario.title'] || "Voltar para Ecossistário"}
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
          {translations['biomesSubMenu.description'] || "Crie e gerencie os diversos ecossistemas e biomas do seu universo."}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {subMenuOptions.map((option) => (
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
                <span className="text-xs opacity-80 leading-tight">{translations[option.descriptionKey] || option.descriptionKey}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BiomesSubMenu;