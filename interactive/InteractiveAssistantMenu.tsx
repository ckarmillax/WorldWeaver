// interative/InteractiveAssistantMenu.tsx
import React from 'react';
import { ThemeModeStyles } from '../themes/defaultTheme';
import { WindowControls } from '../components/shared/CommonControls';
import { MaterialSmartToyIcon } from '../components/shared/MaterialIcons';
import { Translations } from '../types';

interface InteractiveAssistantMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  // Removed activeThemeName, themeMode, onSetIntroActive, skipIntro as intro is removed
}

const InteractiveAssistantMenu: React.FC<InteractiveAssistantMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
}) => {
  // Intro phase logic removed

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
          <MaterialSmartToyIcon className="w-4 h-4 mr-2" />
          {translations['interactiveAssistantMenu.title'] || "Assistente Interativo"}
        </h2>
        <button
          onClick={() => onGoBack()}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['general.goBack'] || "Voltar"}
          title={translations['general.goBack'] || "Voltar"}
        >
          {translations['general.goBack'] || "Voltar"}
        </button>
      </div>
      <div className={`p-5 sm:p-6 ${currentThemeStyles.text}`}>
        <p className="text-center opacity-75 py-8">
          {translations['interactiveAssistantMenu.description'] || "O Assistente Interativo está em desenvolvimento. Volte em breve para funcionalidades!"}
        </p>
        {/* Placeholder for future content */}
      </div>
    </div>
  );
};

export default InteractiveAssistantMenu;