// tomes_of_creation/cartography/CartografarioSubMenu.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialMapIcon, MaterialAddLocationAltIcon, MaterialViewListIcon, MaterialCheckCircleIcon } from '../../components/shared/MaterialIcons';
import { Translations, CartografarioSubMenuOptionKey } from '../../types';

interface CartografarioSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onNavigateToAddMap: () => void;
  onNavigateToViewMaps: () => void;
  successMessage?: string | null;
  clearSuccessMessage?: () => void;
}

interface SubMenuOption {
  key: string;
  titleKey: string;
  descriptionKey: string;
  icon: React.FC<React.SVGProps<SVGSVGElement> & { className?: string; title?: string }>;
  iconColorClass?: string;
  action: () => void;
  disabled?: boolean;
}

const CartografarioSubMenu: React.FC<CartografarioSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onNavigateToAddMap,
  onNavigateToViewMaps,
  successMessage,
  clearSuccessMessage,
}) => {
  const [view, setView] = useState<'main' | 'maps'>('main');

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
    if (view === 'maps') {
      setView('main');
    } else {
      onGoBack();
    }
  };

  const mainOptions: SubMenuOption[] = [
    {
      key: 'maps',
      titleKey: 'cartografarioSubMenu.maps.title',
      descriptionKey: 'cartografarioSubMenu.maps.description',
      icon: MaterialMapIcon,
      iconColorClass: 'text-teal-500',
      action: () => setView('maps'),
    },
    // Future categories could be added here
  ];

  const mapSubMenuOptions: SubMenuOption[] = [
    {
      key: 'addMap',
      titleKey: 'cartografarioSubMenu.addMap.title',
      descriptionKey: 'cartografarioSubMenu.addMap.description',
      icon: MaterialAddLocationAltIcon,
      iconColorClass: 'text-green-500',
      action: onNavigateToAddMap,
      disabled: false, 
    },
    {
      key: 'viewMaps',
      titleKey: 'cartografarioSubMenu.viewMaps.title',
      descriptionKey: 'cartografarioSubMenu.viewMaps.description',
      icon: MaterialViewListIcon,
      iconColorClass: 'text-blue-500',
      action: onNavigateToViewMaps,
      disabled: false, 
    },
  ];

  const renderContent = () => {
    const optionsToRender = view === 'maps' ? mapSubMenuOptions : mainOptions;
    const gridCols = optionsToRender.length > 1 ? 'sm:grid-cols-2' : 'sm:grid-cols-1';

    return (
      <div className={`grid grid-cols-1 ${gridCols} gap-4`}>
        {optionsToRender.map((option) => (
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
  };

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
            <MaterialMapIcon className="w-4 h-4 mr-2"/>
            {translations['tomesSubMenu.cartografario.title'] || "Cartografário"}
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
          {translations['cartografarioSubMenu.description'] || "Crie e gerencie os mapas dos seus mundos."}
        </p>
        {renderContent()}
      </div>
    </div>
  );
};

export default CartografarioSubMenu;
