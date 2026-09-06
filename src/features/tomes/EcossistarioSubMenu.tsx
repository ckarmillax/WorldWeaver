// tomes_of_creation/EcossistarioSubMenu.tsx
import React from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialForestIcon, MaterialLanIcon } from '@/shared/components/MaterialIcons';
import { Translations } from '@/core/types';

interface EcossistarioSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void; // To TomesSubMenu
  onNavigateToBiomesSubMenu: () => void;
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

const EcossistarioSubMenu: React.FC<EcossistarioSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onNavigateToBiomesSubMenu,
}) => {
  
  const subMenuOptions: SubMenuOption[] = [
    {
      key: 'biomes',
      titleKey: 'ecossistarioSubMenu.biomes.title',
      descriptionKey: 'ecossistarioSubMenu.biomes.description',
      icon: MaterialForestIcon,
      iconColorClass: 'text-green-500',
      action: onNavigateToBiomesSubMenu,
      disabled: false,
    },
    {
      key: 'ecologicalInteractions',
      titleKey: 'ecossistarioSubMenu.ecologicalInteractions.title',
      descriptionKey: 'ecossistarioSubMenu.ecologicalInteractions.description',
      icon: MaterialLanIcon,
      iconColorClass: 'text-gray-500',
      action: () => {}, // No-op
      disabled: true,
    },
  ];

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
            <MaterialForestIcon className="w-4 h-4 mr-2"/>
            {translations['tomesSubMenu.ecossistario.title'] || "Ecossistário"}
        </h2>
        <button
          onClick={onGoBack}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['tomesSubMenu.title'] || "Voltar para Tomos da Criação"}
          title={translations['tomesSubMenu.title'] || "Voltar para Tomos da Criação"}
        >
          {translations['general.goBack'] || "Voltar"}
        </button>
      </div>
      <div className={`p-5 sm:p-6 ${currentThemeStyles.text} overflow-y-auto max-h-[calc(100vh-150px)]`}>
        <p className="mb-6 text-sm">
          {translations['ecossistarioSubMenu.description'] || "Explore os biomas e as complexas interações ecológicas que dão vida aos seus mundos."}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {subMenuOptions.map((option) => (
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
      </div>
    </div>
  );
};

export default EcossistarioSubMenu;