// tomes_of_creation/bestiario/BestiarioSubMenu.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { WindowControls } from '../../components/shared/CommonControls';
import { 
  MaterialPetsIcon, MaterialAddIcon, MaterialViewListIcon, MaterialPestControlRodentIcon, MaterialCheckCircleIcon 
} from '../../components/shared/MaterialIcons';
import { Translations, BestiarioSubMenuOptionKey } from '../../types';

interface BestiarioSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onNavigateTo: (view: 'creatureCreator' | 'creatureViewer', isFossil?: boolean) => void;
  successMessage?: string | null;
  clearSuccessMessage?: () => void;
}

const BestiarioSubMenu: React.FC<BestiarioSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onNavigateTo,
  successMessage,
  clearSuccessMessage,
}) => {
  const [view, setView] = useState<'main' | 'extant' | 'fossil'>('main');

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
    if (view === 'extant' || view === 'fossil') {
      setView('main');
    } else {
      onGoBack();
    }
  };
  
  const sectionHeaderClasses = `text-lg font-semibold mb-2 flex items-center ${currentThemeStyles.dashboardSectionHeaderTextClasses}`;

  const renderContent = () => {
    if (view === 'main') {
      return (
        <div className="space-y-4">
          <p className="text-sm">{translations['bestiarioSubMenu.description'] || "Gerencie as raças e criaturas, extantes ou fósseis, do seu universo."}</p>
          <button
            onClick={() => setView('extant')}
            className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
            title={translations['bestiarioSubMenu.extantCreatures.description']}
          >
            <MaterialPetsIcon className="w-7 h-7 flex-shrink-0 mt-1 text-lime-600" />
            <div className="flex flex-col">
              <span className="font-semibold text-base">{translations['bestiarioSubMenu.extantCreatures.title']}</span>
              <span className="text-xs opacity-80 leading-tight">{translations['bestiarioSubMenu.extantCreatures.description']}</span>
            </div>
          </button>
          <button
            onClick={() => setView('fossil')}
            className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
            title={translations['bestiarioSubMenu.fossilCreatures.description']}
          >
            <MaterialPestControlRodentIcon className="w-7 h-7 flex-shrink-0 mt-1 text-amber-700" />
            <div className="flex flex-col">
              <span className="font-semibold text-base">{translations['bestiarioSubMenu.fossilCreatures.title']}</span>
              <span className="text-xs opacity-80 leading-tight">{translations['bestiarioSubMenu.fossilCreatures.description']}</span>
            </div>
          </button>
        </div>
      );
    }

    if (view === 'extant') {
      return (
        <div>
          <h3 className={sectionHeaderClasses}>
            <MaterialPetsIcon className="w-5 h-5 mr-2 text-lime-600" />
            {translations['bestiarioSubMenu.extantCreatures.title']}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
             <button
              onClick={() => onNavigateTo('creatureCreator')}
              className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
              title={translations['bestiarioSubMenu.addCreature.description']}
            >
              <MaterialAddIcon className="w-7 h-7 flex-shrink-0 mt-1 text-green-500" />
              <div className="flex flex-col">
                <span className="font-semibold text-base">{translations['bestiarioSubMenu.addCreature.title']}</span>
              </div>
            </button>
            <button
              onClick={() => onNavigateTo('creatureViewer', false)}
              className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
              title={translations['bestiarioSubMenu.viewExtant.description']}
            >
              <MaterialViewListIcon className="w-7 h-7 flex-shrink-0 mt-1 text-blue-500" />
              <div className="flex flex-col">
                <span className="font-semibold text-base">{translations['bestiarioSubMenu.viewExtant.title']}</span>
              </div>
            </button>
          </div>
        </div>
      );
    }
    
    if (view === 'fossil') {
      return (
        <div>
          <h3 className={sectionHeaderClasses}>
            <MaterialPestControlRodentIcon className="w-5 h-5 mr-2 text-amber-700" />
            {translations['bestiarioSubMenu.fossilCreatures.title']}
          </h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <button
                onClick={() => onNavigateTo('creatureViewer', true)}
                className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
                title={translations['bestiarioSubMenu.viewFossils.description']}
              >
                <MaterialViewListIcon className="w-7 h-7 flex-shrink-0 mt-1 text-blue-500" />
                <div className="flex flex-col">
                  <span className="font-semibold text-base">{translations['bestiarioSubMenu.viewFossils.title']}</span>
                </div>
              </button>
           </div>
        </div>
      );
    }
    
    return null;
  };

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
          <MaterialPetsIcon className="w-4 h-4 mr-2" />
          {translations['bestiarioSubMenu.title'] || "Bestiário"}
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
      <div className={`p-5 sm:p-6 ${currentThemeStyles.text} overflow-y-auto max-h-[calc(100vh-150px)] space-y-6`}>
         {successMessage && (
            <div 
                className={`mb-4 p-3 rounded-md flex items-center text-sm ${currentThemeStyles.dashboardSectionClasses} !bg-green-200 dark:!bg-green-800/70 !border-green-400 dark:!border-green-600 text-green-800 dark:text-green-200`}
                role="alert"
            >
                <MaterialCheckCircleIcon className="w-5 h-5 mr-2" />
                {successMessage}
            </div>
        )}
        {renderContent()}
      </div>
    </div>
  );
};

export default BestiarioSubMenu;
