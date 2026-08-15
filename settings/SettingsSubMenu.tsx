

import React, { useState, useEffect, useRef } from 'react';
import { ThemeModeStyles } from '../themes/defaultTheme';
import { WindowControls } from '../components/shared/CommonControls';
import {
  MaterialPaletteIcon,
  MaterialAccountCircleIcon,
  MaterialStorageIcon,
  MaterialTranslateIcon,
  MaterialInfoIcon,
  MaterialBuildIcon, 
  MaterialMenuBookIcon, 
  MaterialDataObjectIcon, 
  MaterialSchoolIcon,
  MaterialChatbubblesOutlineIcon,
  MaterialPlayCircleOutlineIcon,
  MaterialStopCircleOutlineIcon,
  MaterialHeartIcon,
} from '../components/shared/MaterialIcons';
import { SettingsOptionKey, Translations } from '../types';
import SimpleTooltip from '../components/shared/SimpleTooltip';
import CreditsModal from '../components/shared/CreditsModal';


interface SettingsSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; 
  onGoBack: () => void;
  onSelectSubMenuOption: (optionKey: SettingsOptionKey | 'tutorialMode' | 'userManual' | 'credits') => void;
  onOpenLanguageModal: () => void; 
  isDevModeActive: boolean;
  toggleDevModeActive: () => void;
  areIntrosEnabled: boolean;
  toggleIntrosEnabled: () => void;
  appVersion: string;
}

interface SubMenuOption {
  key: SettingsOptionKey | 'tutorialMode' | 'userManual' | 'credits';
  titleKey: string; 
  descriptionKey: string; 
  icon: React.FC<React.SVGProps<SVGSVGElement> & { className?: string; title?: string }>;
  iconColorClass?: string;
}

const allSettingsOptionsList: SubMenuOption[] = [
  {
    key: 'appearance',
    titleKey: 'settingsSubMenu.appearance.title',
    descriptionKey: 'settingsSubMenu.appearance.description',
    icon: MaterialPaletteIcon,
    iconColorClass: 'text-pink-500',
  },
  {
    key: 'account',
    titleKey: 'settingsSubMenu.account.title',
    descriptionKey: 'settingsSubMenu.account.description',
    icon: MaterialAccountCircleIcon,
    iconColorClass: 'text-blue-500',
  },
  {
    key: 'dataManagement',
    titleKey: 'settingsSubMenu.dataManagement.title',
    descriptionKey: 'settingsSubMenu.dataManagement.description',
    icon: MaterialStorageIcon,
    iconColorClass: 'text-green-500',
  },
  {
    key: 'generateCompleteSheet',
    titleKey: 'settingsSubMenu.generateCompleteSheet.title',
    descriptionKey: 'settingsSubMenu.generateCompleteSheet.description',
    icon: MaterialDataObjectIcon,
    iconColorClass: 'text-cyan-500',
  },
  {
    key: 'language',
    titleKey: 'settingsSubMenu.language.title',
    descriptionKey: 'settingsSubMenu.language.description',
    icon: MaterialTranslateIcon,
    iconColorClass: 'text-purple-500',
  },
  {
    key: 'interactiveAssistant',
    titleKey: 'settingsSubMenu.interactiveAssistant.title',
    descriptionKey: 'settingsSubMenu.interactiveAssistant.description',
    icon: MaterialChatbubblesOutlineIcon,
    iconColorClass: 'text-indigo-500',
  },
  { 
    key: 'userManual',
    titleKey: 'settingsSubMenu.userManual.title',
    descriptionKey: 'settingsSubMenu.userManual.description',
    icon: MaterialMenuBookIcon,
    iconColorClass: 'text-yellow-700',
  },
  {
    key: 'tutorialMode',
    titleKey: 'settingsSubMenu.tutorialMode.title',
    descriptionKey: 'settingsSubMenu.tutorialMode.description',
    icon: MaterialSchoolIcon,
    iconColorClass: 'text-orange-500',
  },
  {
    key: 'credits',
    titleKey: 'settingsSubMenu.credits.title',
    descriptionKey: 'settingsSubMenu.credits.description',
    icon: MaterialHeartIcon,
    iconColorClass: 'text-red-500',
  },
  {
    key: 'about',
    titleKey: 'settingsSubMenu.about.title',
    descriptionKey: 'settingsSubMenu.about.description',
    icon: MaterialInfoIcon,
    iconColorClass: 'text-teal-500',
  },
];

// Filter out options not shown directly on this sub-menu if needed, or adjust logic
const settingsOptionsList = allSettingsOptionsList.filter(
  option => option.key !== 'appearance' && option.key !== 'account' // These are handled differently (modals or user menu)
);


type DevButtonVisibility = 'default' | 'user_shown' | 'user_hidden';

const SettingsSubMenu: React.FC<SettingsSubMenuProps> = ({
  currentThemeStyles,
  translations, 
  onGoBack,
  onSelectSubMenuOption,
  onOpenLanguageModal, 
  isDevModeActive,
  toggleDevModeActive,
  areIntrosEnabled,
  toggleIntrosEnabled,
  appVersion,
}) => {
  const [aboutClickCount, setAboutClickCount] = useState(0);
  const [devButtonVisibility, setDevButtonVisibility] = useState<DevButtonVisibility>(() => {
    return (localStorage.getItem('worldweaver-devbutton-visibility') as DevButtonVisibility) || 'default';
  });
  
  const [isCreditsModalOpen, setIsCreditsModalOpen] = useState(false);
  const [tooltipText, setTooltipText] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const pressTimerRef = useRef<number | undefined>(undefined);
  const longPressTriggeredRef = useRef(false);
  const touchMoveDetectedRef = useRef(false);
  const currentTooltipTargetIdRef = useRef<string | null>(null);

  useEffect(() => {
    localStorage.setItem('worldweaver-devbutton-visibility', devButtonVisibility);
  }, [devButtonVisibility]);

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
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);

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
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = undefined;
    }
  };

  const handleTouchMove = () => {
    touchMoveDetectedRef.current = true;
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = undefined;
    }
    hideTooltip();
  };

  const handleAboutButtonClick = () => {
    const newClickCount = aboutClickCount + 1;
    if (newClickCount >= 9) {
      setAboutClickCount(0); 

      const isCurrentlyEffectivelyVisible = 
        (isDevModeActive && devButtonVisibility !== 'user_hidden') || 
        devButtonVisibility === 'user_shown';

      if (isCurrentlyEffectivelyVisible) {
        setDevButtonVisibility('user_hidden');
      } else {
        setDevButtonVisibility('user_shown');
      }
    } else {
      setAboutClickCount(newClickCount);
    }
    onSelectSubMenuOption('about'); 
  };

  const handleOptionClick = (event: React.MouseEvent<HTMLButtonElement>, option: SubMenuOption) => {
    if (longPressTriggeredRef.current) {
      event.preventDefault(); 
      longPressTriggeredRef.current = false; 
      return;
    }

    if (option.key === 'about') {
        handleAboutButtonClick();
    } else if (option.key === 'language') {
        onOpenLanguageModal();
    } else if (option.key === 'credits') {
        setIsCreditsModalOpen(true);
    } else {
        onSelectSubMenuOption(option.key);
    }
  };

  const handleSimpleClick = (event: React.MouseEvent<HTMLButtonElement>, action: () => void) => {
    if (longPressTriggeredRef.current) {
      event.preventDefault();
      longPressTriggeredRef.current = false;
      return;
    }
    action();
  };

  const devModeToggleVisible = (isDevModeActive && devButtonVisibility !== 'user_hidden') || devButtonVisibility === 'user_shown';

  return (
    <>
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">{translations['settingsSubMenu.title'] || "Configurações"}</h2>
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
        <p className="mb-6 text-sm">
          {translations['settingsSubMenu.description'] || "Ajuste as configurações do WorldWeaver para uma experiência personalizada."}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {settingsOptionsList.map((option) => {
            const tooltipId = `tooltip-setting-${option.key}`;
            const isAboutButton = option.key === 'about';
            const descriptionText = isAboutButton && appVersion ? appVersion : (translations[option.descriptionKey] || option.descriptionKey);
            const pressStartDesc = isAboutButton && appVersion ? appVersion : option.descriptionKey;
            
            return (
              <button
                id={`setting-option-${option.key}`}
                key={option.key}
                onClick={(e) => handleOptionClick(e, option)}
                onMouseEnter={(e) => showTooltip(descriptionText, e)}
                onMouseLeave={hideTooltip}
                onFocus={(e) => showTooltip(descriptionText, e)}
                onBlur={hideTooltip}
                onMouseDown={(e) => handlePressStart(e, pressStartDesc)}
                onMouseUp={handlePressEnd}
                onTouchStart={(e) => handlePressStart(e, pressStartDesc)}
                onTouchEnd={handlePressEnd}
                onTouchMove={handleTouchMove}
                className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}
                aria-label={translations[option.titleKey] || option.titleKey}
                aria-describedby={isTooltipVisible && currentTooltipTargetIdRef.current === `setting-option-${option.key}` ? tooltipId : undefined}
              >
                <option.icon className={`w-7 h-7 flex-shrink-0 mt-1 ${option.iconColorClass || (currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : '') }`} style={!currentThemeStyles.text.startsWith('text-') && !option.iconColorClass ? { color: currentThemeStyles.text } : {}} />
                <span className="flex flex-col">
                  <span className="font-semibold text-base">{translations[option.titleKey] || option.titleKey}</span>
                </span>
              </button>
            )
          })}
          {devModeToggleVisible && (
            <button
              id="setting-option-devmode"
              onClick={(e) => handleSimpleClick(e, toggleDevModeActive)}
              onMouseEnter={(e) => showTooltip(translations[isDevModeActive ? 'settingsSubMenu.devMode.on.description' : 'settingsSubMenu.devMode.off.description'], e)}
              onMouseLeave={hideTooltip}
              onFocus={(e) => showTooltip(translations[isDevModeActive ? 'settingsSubMenu.devMode.on.description' : 'settingsSubMenu.devMode.off.description'], e)}
              onBlur={hideTooltip}
              onMouseDown={(e) => handlePressStart(e, isDevModeActive ? 'settingsSubMenu.devMode.on.description' : 'settingsSubMenu.devMode.off.description')}
              onMouseUp={handlePressEnd}
              onTouchStart={(e) => handlePressStart(e, isDevModeActive ? 'settingsSubMenu.devMode.on.description' : 'settingsSubMenu.devMode.off.description')}
              onTouchEnd={handlePressEnd}
              onTouchMove={handleTouchMove}
              className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full ${isDevModeActive ? '!bg-green-500 hover:!bg-green-600 !text-white' : '!bg-red-500 hover:!bg-red-600 !text-white'}`}
              aria-label={isDevModeActive ? (translations['settingsSubMenu.devMode.aria.on'] || "Desativar Modo Desenvolvedor") : (translations['settingsSubMenu.devMode.aria.off'] || "Ativar Modo Desenvolvedor")}
              aria-describedby={isTooltipVisible && currentTooltipTargetIdRef.current === `setting-option-devmode` ? 'tooltip-setting-devmode' : undefined}
            >
              <MaterialBuildIcon className={`w-7 h-7 flex-shrink-0 mt-1 ${isDevModeActive ? 'text-white' : 'text-white'}`} />
              <span className="flex flex-col">
                <span className="font-semibold text-base">
                  {isDevModeActive ? (translations['settingsSubMenu.devMode.on.title'] || "Modo Dev On") : (translations['settingsSubMenu.devMode.off.title'] || "Modo Dev Off")}
                </span>
              </span>
            </button>
          )}
          <button
              id="setting-option-intros"
              onClick={(e) => handleSimpleClick(e, toggleIntrosEnabled)}
              onMouseEnter={(e) => showTooltip(translations[areIntrosEnabled ? 'settingsSubMenu.introsOnOff.on.description' : 'settingsSubMenu.introsOnOff.off.description'], e)}
              onMouseLeave={hideTooltip}
              onFocus={(e) => showTooltip(translations[areIntrosEnabled ? 'settingsSubMenu.introsOnOff.on.description' : 'settingsSubMenu.introsOnOff.off.description'], e)}
              onBlur={hideTooltip}
              onMouseDown={(e) => handlePressStart(e, areIntrosEnabled ? 'settingsSubMenu.introsOnOff.on.description' : 'settingsSubMenu.introsOnOff.off.description')}
              onMouseUp={handlePressEnd}
              onTouchStart={(e) => handlePressStart(e, areIntrosEnabled ? 'settingsSubMenu.introsOnOff.on.description' : 'settingsSubMenu.introsOnOff.off.description')}
              onTouchEnd={handlePressEnd}
              onTouchMove={handleTouchMove}
              className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full ${areIntrosEnabled ? '!bg-green-500 hover:!bg-green-600 !text-white' : '!bg-red-500 hover:!bg-red-600 !text-white'}`}
              aria-label={areIntrosEnabled ? (translations['settingsSubMenu.introsOnOff.aria.on'] || "Desativar introduções") : (translations['settingsSubMenu.introsOnOff.aria.off'] || "Ativar introduções")}
              aria-describedby={isTooltipVisible && currentTooltipTargetIdRef.current === `setting-option-intros` ? 'tooltip-setting-intros' : undefined}
          >
              {areIntrosEnabled ? <MaterialPlayCircleOutlineIcon className="w-7 h-7 flex-shrink-0 mt-1 text-white" /> : <MaterialStopCircleOutlineIcon className="w-7 h-7 flex-shrink-0 mt-1 text-white" />}
              <span className="flex flex-col">
                  <span className="font-semibold text-base">
                      {areIntrosEnabled ? (translations['settingsSubMenu.introsOnOff.on.title'] || "Intros Ativadas") : (translations['settingsSubMenu.introsOnOff.off.title'] || "Intros Desativadas")}
                  </span>
              </span>
          </button>
        </div>
      </div>
    </div>
    <SimpleTooltip
      id={currentTooltipTargetIdRef.current ? `tooltip-setting-${currentTooltipTargetIdRef.current.replace('setting-option-', '')}` : undefined}
      isVisible={isTooltipVisible}
      text={tooltipText}
      position={tooltipPosition}
      themeStyles={currentThemeStyles}
    />
     <CreditsModal
        isOpen={isCreditsModalOpen}
        onClose={() => setIsCreditsModalOpen(false)}
        themeStyles={currentThemeStyles}
        translations={translations}
      />
    </>
  );
};

export default SettingsSubMenu;