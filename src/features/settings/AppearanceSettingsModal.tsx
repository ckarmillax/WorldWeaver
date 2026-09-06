


import React, { useEffect, useState } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import { 
  MaterialDesktopWindowsIcon, 
  MaterialCloseIcon, 
  MaterialWaterDropIcon,
  MaterialOpacityIcon, 
  MaterialAutoAwesomeIcon,
  MaterialMenuBookIcon,
  MaterialCelebrationIcon,
  MaterialSpaIcon,
  MaterialFlashOnIcon,
  MaterialSkullIcon,
  MaterialDeveloperBoardIcon
} from '@/shared/components/MaterialIcons';
import { ThemeName, ThemeMode, Translations } from '@/core/types';

interface AppearanceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeStyles: ThemeModeStyles; 
  translations: Translations;
  onSelectTheme: (themeName: string) => void;
  activeThemeName: ThemeName; 
  themeMode: ThemeMode; 
}

const ANIMATION_DURATION = 300; // ms, should match CSS

const AppearanceSettingsModal: React.FC<AppearanceSettingsModalProps> = ({
  isOpen,
  onClose,
  themeStyles,
  translations,
  onSelectTheme,
  activeThemeName, 
  themeMode, 
}) => {
  const [isRendered, setIsRendered] = useState(false);
  const [animationClasses, setAnimationClasses] = useState({ backdrop: '', modal: '' });

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      requestAnimationFrame(() => {
        setAnimationClasses({ backdrop: 'animate-backdrop-open', modal: 'animate-modal-open' });
      });
    } else if (isRendered) {
      setAnimationClasses({ backdrop: 'animate-backdrop-close', modal: 'animate-modal-close' });
      setTimeout(() => {
        setIsRendered(false);
      }, ANIMATION_DURATION);
    }
  }, [isOpen, isRendered]);

  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose(); // This will trigger the closing animation via the isOpen prop change
      }
    };

    if (isOpen) { // Only add listener when modal is intended to be open
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose]);

  if (!isRendered && !isOpen) {
    return null;
  }

  const isKawaiiLight = activeThemeName === 'kawaiiDreams' && themeMode === 'light';
  const isComicStoryModal = activeThemeName === 'comicStory';
  
  let modalSpecificBgClass = isKawaiiLight ? 'bg-[#FFFACD]' : '';
  let modalSpecificTextClass = '';

  if (isComicStoryModal && themeMode === 'light' && themeStyles.cardTitleBarClasses.includes("bg-black")) {
    // Potentially adjust text if needed
  } else if (isComicStoryModal && themeMode === 'dark' && themeStyles.cardTitleBarClasses.includes("text-red-500")) {
    // Potentially adjust text if needed
  }

  const modalTitle = translations['appearanceSettings.title'] || "Configurações de Aparência";
  const modalDescription = translations['appearanceSettings.description'] || "Selecione um tema para personalizar a aparência do WorldWeaver:";
  const closeButtonAriaLabel = translations['general.close'] || "Fechar";


  return (
    <div 
      className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 ${animationClasses.backdrop}`}
      onClick={onClose} 
      role="dialog"
      aria-modal="true"
      aria-labelledby="appearance-settings-title"
    >
      <div
        className={`${themeStyles.cardClasses} ${modalSpecificBgClass} ${animationClasses.modal} w-full max-w-md flex flex-col max-h-[75vh] md:max-h-[400px]`}
        onClick={(e) => e.stopPropagation()} 
      >
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
          <WindowControls /> 
          <h3 id="appearance-settings-title" className="font-bold text-sm">{modalTitle}</h3>
          <button
            onClick={onClose}
            className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
            aria-label={closeButtonAriaLabel}
            title={closeButtonAriaLabel}
          >
            <MaterialCloseIcon className="w-4 h-4" />
          </button>
        </div>
        <div className={`p-5 sm:p-6 flex-grow ${themeStyles.text} ${modalSpecificTextClass} overflow-y-auto`}>
          <p className="mb-4 text-sm">{modalDescription}</p>
          
          <div className="space-y-3">
            <button
              className={`${themeStyles.secondaryButtonClasses} w-full flex items-center justify-start text-left space-x-2.5 py-2.5 px-3.5`}
              onClick={() => onSelectTheme('oldScroll')}
              aria-label={translations['appearanceSettings.theme.oldScroll.ariaLabel'] || "Selecionar tema Old Scroll"}
            >
              <MaterialMenuBookIcon className="w-5 h-5 flex-shrink-0 text-yellow-700" />
              <span className="flex flex-col">
                <span className="font-semibold">{translations['appearanceSettings.theme.oldScroll.name'] || "Old Scroll"}</span>
                <span className="text-xs opacity-80">{translations['appearanceSettings.theme.oldScroll.description'] || "Vermelho sangue e bege, estilo pergaminho."}</span>
              </span>
            </button>

            <button
              className={`${themeStyles.secondaryButtonClasses} w-full flex items-center justify-start text-left space-x-2.5 py-2.5 px-3.5`}
              onClick={() => onSelectTheme('default')}
              aria-label={translations['appearanceSettings.theme.default.ariaLabel'] || "Selecionar tema Retro OS"}
            >
              <MaterialDesktopWindowsIcon className="w-5 h-5 flex-shrink-0 text-orange-500" />
              <span className="flex flex-col">
                <span className="font-semibold">{translations['appearanceSettings.theme.default.name'] || "Retro OS"}</span>
                <span className="text-xs opacity-80">{translations['appearanceSettings.theme.default.description'] || "O visual clássico e nostálgico."}</span>
              </span>
            </button>
            
            <button
              className={`${themeStyles.secondaryButtonClasses} w-full flex items-center justify-start text-left space-x-2.5 py-2.5 px-3.5`}
              onClick={() => onSelectTheme('vampire')}
              aria-label={translations['appearanceSettings.theme.vampire.ariaLabel'] || "Selecionar tema Vampire Glass"}
            >
              <MaterialWaterDropIcon className="w-5 h-5 flex-shrink-0 text-red-500" /> 
              <span className="flex flex-col">
                <span className="font-semibold">{translations['appearanceSettings.theme.vampire.name'] || "Vampire Glass"}</span>
                <span className="text-xs opacity-80">{translations['appearanceSettings.theme.vampire.description'] || "Estética Aero sombria com tons vermelhos."}</span>
              </span>
            </button>

            <button
              className={`${themeStyles.secondaryButtonClasses} w-full flex items-center justify-start text-left space-x-2.5 py-2.5 px-3.5`}
              onClick={() => onSelectTheme('acid')}
              aria-label={translations['appearanceSettings.theme.acid.ariaLabel'] || "Selecionar tema Acid Slime"}
            >
              <MaterialOpacityIcon className="w-5 h-5 flex-shrink-0 text-lime-500" /> 
              <span className="flex flex-col">
                <span className="font-semibold">{translations['appearanceSettings.theme.acid.name'] || "Acid Slime"}</span>
                <span className="text-xs opacity-80">{translations['appearanceSettings.theme.acid.description'] || "Visual vibrante com verdes ácidos e roxos."}</span>
              </span>
            </button>

            <button
              className={`${themeStyles.secondaryButtonClasses} w-full flex items-center justify-start text-left space-x-2.5 py-2.5 px-3.5`}
              onClick={() => onSelectTheme('purpleWitch')}
              aria-label={translations['appearanceSettings.theme.purpleWitch.ariaLabel'] || "Selecionar tema Purple Witch"}
            >
              <MaterialAutoAwesomeIcon className="w-5 h-5 flex-shrink-0 text-purple-500" /> 
              <span className="flex flex-col">
                <span className="font-semibold">{translations['appearanceSettings.theme.purpleWitch.name'] || "Purple Witch"}</span>
                <span className="text-xs opacity-80">{translations['appearanceSettings.theme.purpleWitch.description'] || "Encantamento púrpura com um toque místico."}</span>
              </span>
            </button>

            <button
              className={`${themeStyles.secondaryButtonClasses} w-full flex items-center justify-start text-left space-x-2.5 py-2.5 px-3.5`}
              onClick={() => onSelectTheme('kawaiiDreams')}
              aria-label={translations['appearanceSettings.theme.kawaiiDreams.ariaLabel'] || "Selecionar tema Kawaii Dreams"}
            >
              <MaterialCelebrationIcon className="w-5 h-5 flex-shrink-0 text-pink-400" />
              <span className="flex flex-col">
                <span className="font-semibold">{translations['appearanceSettings.theme.kawaiiDreams.name'] || "Kawaii Dreams"}</span>
                <span className="text-xs opacity-80">{translations['appearanceSettings.theme.kawaiiDreams.description'] || "Sonhos em tons pastel, fofura e magia."}</span>
              </span>
            </button>

            <button
              className={`${themeStyles.secondaryButtonClasses} w-full flex items-center justify-start text-left space-x-2.5 py-2.5 px-3.5`}
              onClick={() => onSelectTheme('pumpkinVines')}
              aria-label={translations['appearanceSettings.theme.pumpkinVines.ariaLabel'] || "Selecionar tema Pumpkin Vines"}
            >
              <MaterialSpaIcon className="w-5 h-5 flex-shrink-0 text-orange-600" />
              <span className="flex flex-col">
                <span className="font-semibold">{translations['appearanceSettings.theme.pumpkinVines.name'] || "Pumpkin Vines"}</span>
                <span className="text-xs opacity-80">{translations['appearanceSettings.theme.pumpkinVines.description'] || "Charme outonal com abóboras e vinhas."}</span>
              </span>
            </button>

            <button
              className={`${themeStyles.secondaryButtonClasses} w-full flex items-center justify-start text-left space-x-2.5 py-2.5 px-3.5`}
              onClick={() => onSelectTheme('comicStory')}
              aria-label={translations['appearanceSettings.theme.comicStory.ariaLabel'] || "Selecionar tema Comic Story"}
            >
              <MaterialFlashOnIcon className="w-5 h-5 flex-shrink-0 text-red-500" />
              <span className="flex flex-col">
                <span className="font-semibold">{translations['appearanceSettings.theme.comicStory.name'] || "Comic Story"}</span>
                <span className="text-xs opacity-80">{translations['appearanceSettings.theme.comicStory.description'] || "Estilo Persona 5: vermelho, preto e atitude!"}</span>
              </span>
            </button>

            <button
              className={`${themeStyles.secondaryButtonClasses} w-full flex items-center justify-start text-left space-x-2.5 py-2.5 px-3.5`}
              onClick={() => onSelectTheme('necroIce')}
              aria-label={translations['appearanceSettings.theme.necroIce.ariaLabel'] || "Selecionar tema Necro Ice"}
            >
              <MaterialSkullIcon className="w-5 h-5 flex-shrink-0 text-cyan-400" /> 
              <span className="flex flex-col">
                <span className="font-semibold">{translations['appearanceSettings.theme.necroIce.name'] || "Necro Ice"}</span>
                <span className="text-xs opacity-80">{translations['appearanceSettings.theme.necroIce.description'] || "Gélido e etéreo, com tons de azul e cinza."}</span>
              </span>
            </button>

            <button
              className={`${themeStyles.secondaryButtonClasses} w-full flex items-center justify-start text-left space-x-2.5 py-2.5 px-3.5`}
              onClick={() => onSelectTheme('cyberpunkWorld')}
              aria-label={translations['appearanceSettings.theme.cyberpunkWorld.ariaLabel'] || "Selecionar tema Cyberpunk World"}
            >
              <MaterialDeveloperBoardIcon className="w-5 h-5 flex-shrink-0 text-[#0A1931]" /> 
              <span className="flex flex-col">
                <span className="font-semibold">{translations['appearanceSettings.theme.cyberpunkWorld.name'] || "Cyberpunk World"}</span>
                <span className="text-xs opacity-80">{translations['appearanceSettings.theme.cyberpunkWorld.description'] || "Neon-drenched cityscapes and high-tech interfaces."}</span>
              </span>
            </button>

          </div>

        </div>
      </div>
    </div>
  );
};

export default AppearanceSettingsModal;