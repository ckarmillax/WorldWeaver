// tomes_of_creation/herbario/HerbarioSubMenu.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialGrassIcon, MaterialAddIcon, MaterialViewListIcon, MaterialSpaIcon, MaterialCheckCircleIcon } from '../../components/shared/MaterialIcons';
import { Translations, HerbarioSubMenuOptionKey } from '../../types';

interface HerbarioSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onNavigate: (view: 'herbariumCreator' | 'herbariumViewer' | 'plantCreator') => void;
  successMessage?: string | null;
  clearSuccessMessage?: () => void;
}

interface SubMenuOption {
  key: string; // Changed from HerbarioSubMenuOptionKey to string for flexibility
  titleKey: string;
  descriptionKey: string;
  icon: React.FC<React.SVGProps<SVGSVGElement> & { className?: string; title?: string }>;
  iconColorClass?: string;
  action: () => void;
  disabled?: boolean;
}

const HerbarioSubMenu: React.FC<HerbarioSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onNavigate,
  successMessage,
  clearSuccessMessage,
}) => {
  const [view, setView] = useState<'main' | 'plantsAndFungi'>('main');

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
    if (view === 'plantsAndFungi') {
      setView('main');
    } else {
      onGoBack();
    }
  };

  const plantsAndFungiOptions: SubMenuOption[] = [
    {
      key: 'addHerbarium',
      titleKey: 'herbarioSubMenu.addHerbarium.title',
      descriptionKey: 'herbarioSubMenu.addHerbarium.description',
      icon: MaterialAddIcon,
      iconColorClass: 'text-green-500',
      action: () => onNavigate('herbariumCreator'),
    },
    {
      key: 'viewHerbaria',
      titleKey: 'herbarioSubMenu.viewHerbaria.title',
      descriptionKey: 'herbarioSubMenu.viewHerbaria.description',
      icon: MaterialViewListIcon,
      iconColorClass: 'text-blue-500',
      action: () => onNavigate('herbariumViewer'),
    },
    {
      key: 'addPlant',
      titleKey: 'herbarioSubMenu.addPlant.title',
      descriptionKey: 'herbarioSubMenu.addPlant.description',
      icon: MaterialSpaIcon,
      iconColorClass: 'text-lime-500',
      action: () => onNavigate('plantCreator'),
    },
  ];

  const mainOptions: SubMenuOption[] = [
    {
      key: 'plantsAndFungi',
      titleKey: 'herbarioSubMenu.plantsAndFungi.title',
      descriptionKey: 'herbarioSubMenu.plantsAndFungi.description',
      icon: MaterialSpaIcon,
      iconColorClass: 'text-green-600',
      action: () => setView('plantsAndFungi'),
    }
  ];

  const renderContent = () => {
    const optionsToRender = view === 'plantsAndFungi' ? plantsAndFungiOptions : mainOptions;
    const gridCols = optionsToRender.length > 1 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-1';

    return (
      <div className={`grid grid-cols-1 ${gridCols} gap-4`}>
        {optionsToRender.map((option) => (
          <button
            key={option.key}
            onClick={option.action}
            disabled={option.disabled}
            className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full disabled:opacity-50 disabled:cursor-not-allowed`}
            title={option.disabled ? (translations['general.futureFeature'] || "Funcionalidade futura") : (translations[option.descriptionKey] || option.descriptionKey)}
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
            <MaterialGrassIcon className="w-4 h-4 mr-2"/>
            {translations['tomesSubMenu.herbario.title'] || "Herbário"}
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
          {translations['herbarioSubMenu.description'] || "Adicione e gerencie as plantas e fungos, mágicos ou mundanos, que compõem a flora dos seus mundos."}
        </p>
        {renderContent()}
      </div>
    </div>
  );
};

export default HerbarioSubMenu;