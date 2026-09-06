// usermenu/UserMenuSubMenu.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import { Translations, UserMenuOptionKey } from '@/core/types'; 
import {
  MaterialPersonAddIcon,
  MaterialPersonSearchIcon,
  MaterialCheckCircleIcon, 
} from '@/shared/components/MaterialIcons';

interface UserMenuSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; 
  onGoBack: () => void;
  onSelectSubMenuOption: (optionKey: UserMenuOptionKey) => void;
  successMessage?: string | null; 
  clearSuccessMessage?: () => void;
  isEmbedded?: boolean; // Added prop to control chrome rendering
}

interface SubMenuOption {
  key: UserMenuOptionKey;
  titleKey: string; 
  descriptionKey: string; 
  icon: React.FC<React.SVGProps<SVGSVGElement> & { className?: string; title?: string }>;
  iconColorClass?: string;
}

const userMenuOptions: SubMenuOption[] = [
  {
    key: 'userCreator',
    titleKey: 'userMenuSubMenu.createNewUser.title',
    descriptionKey: 'userMenuSubMenu.createNewUser.description',
    icon: MaterialPersonAddIcon,
    iconColorClass: 'text-green-500',
  },
  {
    key: 'userSelector',
    titleKey: 'userMenuSubMenu.selectExistingUser.title',
    descriptionKey: 'userMenuSubMenu.selectExistingUser.description',
    icon: MaterialPersonSearchIcon,
    iconColorClass: 'text-blue-500',
  },
];

const UserMenuSubMenu: React.FC<UserMenuSubMenuProps> = ({
  currentThemeStyles,
  translations, 
  onGoBack,
  onSelectSubMenuOption,
  successMessage,
  clearSuccessMessage,
  isEmbedded = false,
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

  const content = (
    <div className={`p-5 sm:p-6 ${!isEmbedded ? currentThemeStyles.text : ''}`}>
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
        {translations['userMenuSubMenu.description'] || "Gerencie suas contas de usuário ou crie uma nova para começar."}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {userMenuOptions.map((option) => (
          <button
            key={option.key}
            onClick={() => onSelectSubMenuOption(option.key)}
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
  );
  
  if (isEmbedded) {
    return content;
  }

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">{translations['userMenuSubMenu.title'] || "Opções de Usuário"}</h2>
        <button
          onClick={() => onGoBack()}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['general.goBack'] || "Voltar"}
          title={translations['general.goBack'] || "Voltar"}
        >
          {translations['general.goBack'] || "Voltar"}
        </button>
      </div>
      {content}
    </div>
  );
};

export default UserMenuSubMenu;
