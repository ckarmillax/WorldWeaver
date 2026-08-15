// tomes_of_creation/literario/LiterarioSubMenu.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialHistoryEduIcon, MaterialNoteAddIcon, MaterialViewListIcon, MaterialCheckCircleIcon } from '../../components/shared/MaterialIcons';
import { Translations, LiterarioSubMenuOptionKey } from '../../types';

interface LiterarioSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onNavigate: (view: 'obraCreator' | 'obraViewer') => void;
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

const LiterarioSubMenu: React.FC<LiterarioSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onNavigate,
  successMessage,
  clearSuccessMessage,
}) => {
  const [view, setView] = useState<'main' | 'obras'>('main');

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

  const mainOptions: SubMenuOption[] = [
    {
      key: 'obrasLiterarias',
      titleKey: 'literarioSubMenu.obrasLiterarias.title',
      descriptionKey: 'literarioSubMenu.obrasLiterarias.description',
      icon: MaterialHistoryEduIcon,
      iconColorClass: 'text-teal-600',
      action: () => setView('obras'),
    },
    // Future categories like "Scripts", "Songs" could be added here
  ];

  const obraOptions: SubMenuOption[] = [
    {
      key: 'addObra',
      titleKey: 'literarioSubMenu.addObra.title',
      descriptionKey: 'literarioSubMenu.addObra.description',
      icon: MaterialNoteAddIcon,
      iconColorClass: 'text-green-500',
      action: () => onNavigate('obraCreator'),
    },
    {
      key: 'viewObras',
      titleKey: 'literarioSubMenu.viewObras.title',
      descriptionKey: 'literarioSubMenu.viewObras.description',
      icon: MaterialViewListIcon,
      iconColorClass: 'text-blue-500',
      action: () => onNavigate('obraViewer'),
    },
  ];

  const handleBack = () => {
    if (view === 'obras') {
      setView('main');
    } else {
      onGoBack();
    }
  };

  const renderContent = () => {
    if (view === 'obras') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {obraOptions.map((option) => (
            <button
              key={option.key}
              onClick={option.action}
              className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
              title={translations[option.descriptionKey] || option.descriptionKey}
            >
              <option.icon className={`w-7 h-7 flex-shrink-0 mt-1 ${option.iconColorClass}`} />
              <div>
                <span className="font-semibold text-base">{translations[option.titleKey] || option.titleKey}</span>
                <p className="text-xs opacity-80 leading-tight">{translations[option.descriptionKey] || option.descriptionKey}</p>
              </div>
            </button>
          ))}
        </div>
      );
    }

    // Default to 'main' view
    return (
      <div className="grid grid-cols-1 gap-4">
        {mainOptions.map((option) => (
          <button
            key={option.key}
            onClick={option.action}
            className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
            title={translations[option.descriptionKey] || option.descriptionKey}
          >
            <option.icon className={`w-7 h-7 flex-shrink-0 mt-1 ${option.iconColorClass}`} />
            <div>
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
          <MaterialHistoryEduIcon className="w-4 h-4 mr-2" />
          {translations['tomesSubMenu.literario.title'] || "Literário"}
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
          <div className={`mb-4 p-3 rounded-md flex items-center text-sm ${currentThemeStyles.dashboardSectionClasses} !bg-green-200 dark:!bg-green-800/70 !border-green-400 dark:!border-green-600 text-green-800 dark:text-green-200`} role="alert">
            <MaterialCheckCircleIcon className="w-5 h-5 mr-2" />
            {successMessage}
          </div>
        )}
        <p className="mb-6 text-sm">{translations['literarioSubMenu.description']}</p>
        {renderContent()}
      </div>
    </div>
  );
};

export default LiterarioSubMenu;