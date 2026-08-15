// tomes_of_creation/monetario/MonetarioSubMenu.tsx
import React, { useState } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialCoinsIcon, MaterialAddIcon, MaterialViewListIcon } from '../../components/shared/MaterialIcons';
import { Translations, MainApplicationView } from '../../types';

interface MonetarioSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onNavigate: (view: 'currencyCreator' | 'currencyViewer') => void;
}

interface SubMenuOption {
  key: string;
  titleKey: string;
  descriptionKey: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  iconColorClass?: string;
  action: () => void;
  disabled?: boolean;
}

const MonetarioSubMenu: React.FC<MonetarioSubMenuProps> = ({ currentThemeStyles, translations, onGoBack, onNavigate }) => {
  const [view, setView] = useState<'main' | 'currencies'>('main');

  const handleBack = () => {
    if (view === 'currencies') {
      setView('main');
    } else {
      onGoBack();
    }
  };
  
  const mainOptions: SubMenuOption[] = [
    {
      key: 'banknotesAndCoins',
      titleKey: 'monetarioSubMenu.banknotesAndCoins.title',
      descriptionKey: 'monetarioSubMenu.banknotesAndCoins.description',
      icon: MaterialCoinsIcon,
      iconColorClass: 'text-yellow-600',
      action: () => setView('currencies'),
    },
    // Future options can be added here
  ];

  const currencyOptions: SubMenuOption[] = [
    {
      key: 'addCurrency',
      titleKey: 'monetarioSubMenu.addCurrency.title',
      descriptionKey: 'monetarioSubMenu.addCurrency.description',
      icon: MaterialAddIcon,
      iconColorClass: 'text-green-500',
      action: () => onNavigate('currencyCreator'),
    },
    {
      key: 'viewCurrencies',
      titleKey: 'monetarioSubMenu.viewCurrencies.title',
      descriptionKey: 'monetarioSubMenu.viewCurrencies.description',
      icon: MaterialViewListIcon,
      iconColorClass: 'text-blue-500',
      action: () => onNavigate('currencyViewer'),
    },
  ];

  const renderContent = () => {
    const optionsToRender = view === 'currencies' ? currencyOptions : mainOptions;
    const gridCols = optionsToRender.length > 1 ? 'sm:grid-cols-2' : 'sm:grid-cols-1';

    return (
      <div className={`grid grid-cols-1 ${gridCols} gap-4`}>
        {optionsToRender.map((option) => (
          <button
            key={option.key}
            onClick={option.action}
            disabled={option.disabled}
            className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full disabled:opacity-50 disabled:cursor-not-allowed`}
            title={translations[option.descriptionKey] || option.descriptionKey}
          >
            <option.icon className={`w-7 h-7 flex-shrink-0 mt-1 ${option.iconColorClass || (currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : '')}`} style={!currentThemeStyles.text.startsWith('text-') && !option.iconColorClass ? { color: currentThemeStyles.text } : {}} />
            <div>
              <span className="font-semibold">{translations[option.titleKey] || option.titleKey}</span>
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
          <MaterialCoinsIcon className="w-4 h-4 mr-2"/>
          {translations['tomesSubMenu.monetario.title'] || "Monetário"}
        </h2>
        <button
          onClick={handleBack}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['tomesSubMenu.title']}
          title={translations['tomesSubMenu.title']}
        >
          {translations['general.goBack']}
        </button>
      </div>
      <div className={`p-5 sm:p-6 ${currentThemeStyles.text}`}>
        <p className="mb-6 text-sm">{translations['monetarioSubMenu.description']}</p>
        {renderContent()}
      </div>
    </div>
  );
};

export default MonetarioSubMenu;