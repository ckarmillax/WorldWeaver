

import React, { useState, useEffect, useRef } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import {
  MaterialAssignmentIcon, 
  MaterialPaletteIcon,    
  MaterialInfoIcon,
} from '@/shared/components/MaterialIcons';
import { CharacterIntroPhaseType, ThemeName, ThemeMode, Translations } from '@/core/types'; // Added Translations
import CharacterIntroScreen from '@/features/character/CharacterIntroScreen';
import SimpleTooltip from '@/shared/components/SimpleTooltip';

interface CharacterSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; // Added
  onGoBack: () => void;
  onSelectSubMenuOption: (optionKey: 'characterCreator' | 'characterStudio') => void;
  activeThemeName: ThemeName; 
  themeMode: ThemeMode;
  onSetCharacterIntroActive: (isActive: boolean) => void; 
  skipIntro?: boolean;
  activeUserId: number | null;
}

const CharacterSubMenu: React.FC<CharacterSubMenuProps> = ({
  currentThemeStyles,
  translations, // Consumed
  onGoBack,
  onSelectSubMenuOption,
  activeThemeName,
  themeMode,
  onSetCharacterIntroActive,
  skipIntro,
  activeUserId,
}) => {
  const [characterIntroPhase, setCharacterIntroPhase] = useState<CharacterIntroPhaseType>(
    skipIntro ? CharacterIntroPhaseType.ShowModuleContent : CharacterIntroPhaseType.Initial
  );
  
  const [tooltipText, setTooltipText] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const pressTimerRef = useRef<number | undefined>(undefined);
  const longPressTriggeredRef = useRef(false);
  const touchMoveDetectedRef = useRef(false);
  const currentTooltipTargetIdRef = useRef<string | null>(null);

  useEffect(() => {
    onSetCharacterIntroActive(characterIntroPhase < CharacterIntroPhaseType.ShowModuleContent);
  }, [characterIntroPhase, onSetCharacterIntroActive]);

  useEffect(() => {
    if (characterIntroPhase === CharacterIntroPhaseType.ShowModuleContent) {
      return;
    }
    let timerId: number | undefined;
    switch (characterIntroPhase) {
      case CharacterIntroPhaseType.Initial:
        timerId = window.setTimeout(() => setCharacterIntroPhase(CharacterIntroPhaseType.ShowName), 50);
        break;
      case CharacterIntroPhaseType.ShowName:
        timerId = window.setTimeout(() => setCharacterIntroPhase(CharacterIntroPhaseType.ShowSlogan), 2000);
        break;
      case CharacterIntroPhaseType.ShowSlogan:
        timerId = window.setTimeout(() => setCharacterIntroPhase(CharacterIntroPhaseType.FadeOut), 6000); 
        break;
      case CharacterIntroPhaseType.FadeOut:
        timerId = window.setTimeout(() => setCharacterIntroPhase(CharacterIntroPhaseType.ShowModuleContent), 1500);
        break;
    }
    return () => {
      if (timerId) window.clearTimeout(timerId);
    };
  }, [characterIntroPhase]);

  const showTooltip = (text: string, event: React.MouseEvent | React.FocusEvent | React.TouchEvent<HTMLButtonElement>) => {
    let x = 0, y = 0;
    const targetId = (event.currentTarget as HTMLElement)?.id || null;
    currentTooltipTargetIdRef.current = targetId;

    if ('clientX' in event) {
      x = event.clientX;
      y = event.clientY;
    } else if ('touches' in event && event.touches.length > 0) {
      x = event.touches[0].clientX;
      y = event.touches[0].clientY;
    } else if ('getBoundingClientRect' in event.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      x = rect.left; 
      y = rect.top - 10;
      if (y < 0) y = rect.bottom + 10;
    }
    setTooltipText(text);
    setTooltipPosition({ x, y });
    setIsTooltipVisible(true);
  };

  const hideTooltip = () => {
    setIsTooltipVisible(false);
    setTooltipText(null);
    currentTooltipTargetIdRef.current = null;
  };

  const handlePressStart = (event: React.MouseEvent<HTMLButtonElement> | React.TouchEvent<HTMLButtonElement>, descriptionKey: string) => {
    if ((event as React.MouseEvent<HTMLButtonElement>).button && (event as React.MouseEvent<HTMLButtonElement>).button !== 0) return; 
    
    touchMoveDetectedRef.current = false;
    longPressTriggeredRef.current = false;
    if (pressTimerRef.current) window.clearTimeout(pressTimerRef.current);

    const text = translations[descriptionKey] || descriptionKey;
    pressTimerRef.current = window.setTimeout(() => { 
      if (!touchMoveDetectedRef.current) {
        showTooltip(text, event);
        longPressTriggeredRef.current = true;
      }
    }, 500); 
  };

  const handlePressEnd = () => {
    if (pressTimerRef.current) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = undefined;
    }
  };

  const handleTouchMove = () => {
    touchMoveDetectedRef.current = true;
    if (pressTimerRef.current) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = undefined;
    }
    hideTooltip();
  };
  
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>, optionKey: 'characterCreator' | 'characterStudio') => {
    if (longPressTriggeredRef.current) {
      event.preventDefault(); 
      longPressTriggeredRef.current = false; 
      return;
    }
    onSelectSubMenuOption(optionKey);
  };

  const subMenuOptions = [
    {
      key: 'characterCreator' as 'characterCreator' | 'characterStudio',
      titleKey: 'characterCreator.title',
      descriptionKey: 'characterCreator.description',
      icon: MaterialAssignmentIcon,
      iconColorClass: 'text-sky-500',
    },
    {
      key: 'characterStudio' as 'characterCreator' | 'characterStudio',
      titleKey: 'characterStudio.title',
      descriptionKey: 'characterStudio.description',
      icon: MaterialPaletteIcon,
      iconColorClass: 'text-pink-500',
    },
  ];
  
  if (characterIntroPhase < CharacterIntroPhaseType.ShowModuleContent) {
    return <CharacterIntroScreen 
              currentPhase={characterIntroPhase} 
              themeStyles={currentThemeStyles}
              activeThemeName={activeThemeName}
              themeMode={themeMode}
              translations={translations}
            />;
  }

  const infoBox = (
    <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
        <MaterialInfoIcon className="w-8 h-8 mb-3" />
        <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para continuar."}</p>
    </div>
  );

  return (
    <>
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">{translations['dashboard.characters.title'] || "Forja das Almas"}</h2>
        <button
          onClick={() => onGoBack()}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['general.goBack'] || "Voltar"}
          title={translations['general.goBack'] || "Voltar"}
        >
          {translations['general.goBack'] || "Voltar"}
        </button>
      </div>
      <div className={`p-5 sm:p-6 ${currentThemeStyles.text} overflow-y-auto max-h-[calc(100vh-150px)]`}>
        {activeUserId === null ? infoBox : (
          <>
            <p className="mb-6 text-sm">
              {translations['characterSubMenu.description'] || "Escolha como você deseja criar ou gerenciar seus personagens."}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {subMenuOptions.map((option) => {
                const tooltipId = `tooltip-char-${option.key}`;
                const descriptionText = translations[option.descriptionKey] || option.descriptionKey;
                return (
                  <button
                    id={`char-option-${option.key}`}
                    key={option.key}
                    onClick={(e) => handleClick(e, option.key)}
                    onMouseEnter={(e) => showTooltip(descriptionText, e)}
                    onMouseLeave={hideTooltip}
                    onFocus={(e) => showTooltip(descriptionText, e)}
                    onBlur={hideTooltip}
                    onMouseDown={(e) => handlePressStart(e, option.descriptionKey)}
                    onMouseUp={handlePressEnd}
                    onTouchStart={(e) => handlePressStart(e, option.descriptionKey)}
                    onTouchEnd={handlePressEnd}
                    onTouchMove={handleTouchMove}
                    className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
                    aria-label={translations[option.titleKey] || option.titleKey}
                    aria-describedby={isTooltipVisible && currentTooltipTargetIdRef.current === `char-option-${option.key}` ? tooltipId : undefined}
                  >
                    <option.icon className={`w-7 h-7 flex-shrink-0 mt-1 ${option.iconColorClass || (currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : '') }`} style={!currentThemeStyles.text.startsWith('text-') && !option.iconColorClass ? { color: currentThemeStyles.text } : {}} />
                    <span className="flex flex-col">
                      <span className="font-semibold text-base">{translations[option.titleKey] || option.titleKey}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
    <SimpleTooltip
        id={currentTooltipTargetIdRef.current ? `tooltip-char-${currentTooltipTargetIdRef.current.replace('char-option-', '')}` : undefined}
        isVisible={isTooltipVisible}
        text={tooltipText}
        position={tooltipPosition}
        themeStyles={currentThemeStyles}
      />
    </>
  );
};

export default CharacterSubMenu;