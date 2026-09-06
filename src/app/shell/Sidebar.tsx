// components/Sidebar.tsx
import React from 'react';
import { UserProfile, ThemeMode, Translations } from '@/core/types';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { 
    MaterialAccountCircleIcon, 
    MaterialCloseIcon,
    MaterialLightModeIcon,
    MaterialDarkModeIcon,
    MaterialBrushIcon,
    MaterialSettingsIcon,
    MaterialSchoolIcon, 
    MaterialDiceIcon,
    MaterialRPGSystemIcon, // New icon
} from '@/shared/components/MaterialIcons';
import { tailwindColorToHex } from '@/core/utils/colorUtils';


interface SidebarProps {
  isOpen: boolean;
  onClose: () => void; // For the 'X' button click
  userProfile: UserProfile | null;
  themeStyles: ThemeModeStyles;
  translations: Translations; 
  toggleThemeMode: () => void;
  openAppearanceModal: () => void;
  openTutorialModal: () => void; 
  navigateToUserMenu: () => void;
  navigateToSettingsSubMenu: () => void;
  navigateToDiceRoller: () => void; 
  navigateToRPGSystem: () => void; // New prop
  currentThemeMode: ThemeMode;
  onMouseEnter?: () => void; // Added for hover logic
  onMouseLeave?: () => void; // Added for hover logic
}

const Sidebar: React.FC<SidebarProps> = ({ 
    isOpen, 
    onClose, 
    userProfile, 
    themeStyles,
    translations, 
    toggleThemeMode,
    openAppearanceModal,
    openTutorialModal, 
    navigateToUserMenu,
    navigateToSettingsSubMenu,
    navigateToDiceRoller,
    navigateToRPGSystem, // New prop
    currentThemeMode,
    onMouseEnter,
    onMouseLeave
}) => {
  let sidebarBgColorSource = themeStyles.cardClasses.match(/bg-\[?(#[0-9a-fA-F]{3,6})\]?/)?.[1] || 
                             themeStyles.cardClasses.match(/bg-([a-zA-Z]+-\d{2,3})/)?.[0] || 
                             themeStyles.bodyBg;

  let isTailwindBgClass = sidebarBgColorSource.startsWith('bg-') && !sidebarBgColorSource.startsWith('bg-[');
  let inlineBgStyle: React.CSSProperties = {};

  if (!isTailwindBgClass) {
    if (sidebarBgColorSource.startsWith('#') || sidebarBgColorSource.startsWith('rgb')) {
      inlineBgStyle.backgroundColor = sidebarBgColorSource;
      sidebarBgColorSource = ''; 
    } else if (sidebarBgColorSource === 'transparent') {
      inlineBgStyle.backgroundColor = 'transparent';
      sidebarBgColorSource = '';
    } else {
      sidebarBgColorSource = 'bg-gray-200 dark:bg-gray-800'; 
      isTailwindBgClass = true; 
    }
  }
  
  const finalSidebarStyle: React.CSSProperties = {
    transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
    transition: 'transform 0.3s ease-in-out',
    width: '280px',
    color: themeStyles.text.startsWith('text-') ? undefined : themeStyles.text,
    ...inlineBgStyle,
  };

  const buttonBaseClasses = `${themeStyles.secondaryButtonClasses} w-full flex items-center justify-start text-left space-x-3 py-2.5 px-3.5`;
  const userSectionBorderColorClass = themeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0] || 'border-gray-700/50';

  return (
    <div
      className={`fixed top-0 right-0 h-full z-[60] shadow-2xl flex flex-col
                  ${isTailwindBgClass ? sidebarBgColorSource : ''} 
                  ${themeStyles.text.startsWith('text-') ? themeStyles.text : ''}
                  ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      style={finalSidebarStyle}
      aria-hidden={!isOpen}
      role="complementary"
      id="app-sidebar"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className={`flex items-center justify-between p-4 border-b ${userSectionBorderColorClass}`}>
        <h2 className="text-lg font-semibold">{translations['sidebar.menuTitle'] || "Menu"}</h2>
        <button
          onClick={() => onClose()} // This onClose is specifically for the 'X' button
          className={`${themeStyles.secondaryButtonClasses} !p-1.5 !text-xs`}
          aria-label={translations['sidebar.closeMenu'] || "Fechar Menu Lateral"}
        >
          <MaterialCloseIcon className="w-4 h-4"/>
        </button>
      </div>

      <div className="p-4 flex-grow overflow-y-auto custom-scrollbar space-y-4">
        {userProfile ? (
          <div className={`text-center mb-4 pb-4 border-b ${userSectionBorderColorClass}`}>
            {/* Cover and Avatar Container */}
            <div className="relative h-24 rounded-lg overflow-hidden group mb-[-48px]" style={{ backgroundColor: themeStyles.bodyBg }}>
              {userProfile.coverPhoto ? (
                <div className="w-full h-full foil-effect-base foil-rainbow pattern-mask-hexagons">
                   <img src={userProfile.coverPhoto} alt={`${userProfile.name}'s cover photo`} className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-full h-full" style={{
                  backgroundColor: `color-mix(in srgb, ${tailwindColorToHex(themeStyles.cardClasses.match(/bg-([a-z]+-\d+)/)?.[1] || 'gray-500')} 70%, ${currentThemeMode === 'dark' ? '#000000' : '#FFFFFF'} 30%)`
                }}></div>
              )}
            </div>
            
            {/* Info Container */}
            <div className="relative z-10">
              <div
                className={`relative w-24 h-24 mx-auto user-avatar ${userProfile.isAvatarBorderEnabled ? 'glowing-border' : ''}`}
                style={userProfile.isAvatarBorderEnabled ? { 
                  '--glow-color': userProfile.avatarBorderColor || '#00FFFF',
                  '--glow-color-2': userProfile.avatarBorderColor2 || userProfile.avatarBorderColor || '#FF00FF'
                } as React.CSSProperties : {}}
              >
                {userProfile.avatar ? (
                  <img src={userProfile.avatar} alt={`${userProfile.name}'s avatar`} className="w-24 h-24 rounded-full object-cover mx-auto border-4 shadow-md" style={{ borderColor: themeStyles.bodyBg }} />
                ) : (
                  <div className="w-24 h-24 rounded-full object-cover mx-auto border-4 shadow-md flex items-center justify-center" style={{ backgroundColor: `color-mix(in srgb, ${tailwindColorToHex(themeStyles.cardClasses.match(/bg-([a-z]+-\d+)/)?.[1] || 'gray-500')} 70%, black)`, borderColor: themeStyles.bodyBg }}>
                    <MaterialAccountCircleIcon className={`w-20 h-20 opacity-50`} style={{ color: themeStyles.text.startsWith('text-') ? 'currentColor' : themeStyles.text }} />
                  </div>
                )}
              </div>
              <div className="mt-2">
                <h3 className="text-lg font-bold truncate" title={userProfile.name} style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }}>{userProfile.name}</h3>
                {userProfile.nickname && <p className="text-xs opacity-80 italic truncate" title={userProfile.nickname} style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}>"{userProfile.nickname}"</p>}
              </div>
            </div>
          </div>
        ) : (
          <div className={`text-center opacity-70 mb-4 pb-4 border-b ${userSectionBorderColorClass}`}>
            <MaterialAccountCircleIcon
              className={`w-24 h-24 mx-auto mb-3 opacity-50`}
              style={{ color: themeStyles.text.startsWith('text-') ? 'currentColor' : themeStyles.text }}
            />
            <p className="text-sm">{translations['sidebar.noActiveProfile'] || "Nenhum perfil ativo."}</p>
          </div>
        )}

        <div className="space-y-2">
            <button 
                onClick={() => navigateToUserMenu()} 
                className={buttonBaseClasses} 
                aria-label={translations['sidebar.userOptions'] || "Opções de Usuário"} 
                title={translations['sidebar.userOptions'] || "Opções de Usuário"} 
            >
                <MaterialAccountCircleIcon className="w-5 h-5"/>
                <span>{translations['sidebar.userOptions'] || "Opções de Usuário"}</span>
            </button>
            <button
                onClick={() => toggleThemeMode()}
                className={buttonBaseClasses}
                aria-label={translations['sidebar.toggleTheme'] || "Alternar tema claro/escuro"}
                title={currentThemeMode === 'light' ? (translations['sidebar.darkMode'] || "Modo Escuro") : (translations['sidebar.lightMode'] || "Modo Claro")}
              >
                {currentThemeMode === 'light' ? <MaterialDarkModeIcon className="w-5 h-5"/> : <MaterialLightModeIcon className="w-5 h-5"/>}
                <span>{currentThemeMode === 'light' ? (translations['sidebar.darkMode'] || "Modo Escuro") : (translations['sidebar.lightMode'] || "Modo Claro")}</span>
            </button>
            <button 
                onClick={() => openAppearanceModal()} 
                className={buttonBaseClasses}
                aria-label={translations['sidebar.changeAppearance'] || "Alterar Aparência"} 
                title={translations['sidebar.changeAppearance'] || "Alterar Aparência"}
              >
                <MaterialBrushIcon className="w-5 h-5"/>
                <span>{translations['sidebar.changeAppearance'] || "Alterar Aparência"}</span>
            </button>
             <button 
                onClick={() => navigateToDiceRoller()} 
                className={buttonBaseClasses}
                aria-label={translations['sidebar.rollDice'] || "Rolar Dados"} 
                title={translations['sidebar.rollDice'] || "Rolar Dados"}
              >
                <MaterialDiceIcon className="w-5 h-5"/>
                <span>{translations['sidebar.rollDice'] || "Rolar Dados"}</span>
            </button>
            <button 
                onClick={() => navigateToRPGSystem()} 
                className={buttonBaseClasses}
                aria-label={translations['sidebar.rpgSystem'] || "Sistema RPG"} 
                title={translations['sidebar.rpgSystem'] || "Sistema RPG"}
              >
                <MaterialRPGSystemIcon className="w-5 h-5"/>
                <span>{translations['sidebar.rpgSystem'] || "Sistema RPG"}</span>
            </button>
            <button 
                onClick={() => openTutorialModal()} 
                className={buttonBaseClasses}
                aria-label={translations['sidebar.tutorialMode'] || "Modo Tutorial"} 
                title={translations['sidebar.startTutorial'] || "Iniciar Modo Tutorial"}
              >
                <MaterialSchoolIcon className="w-5 h-5"/>
                <span>{translations['sidebar.tutorialMode'] || "Modo Tutorial"}</span>
            </button>
            <button 
                onClick={() => navigateToSettingsSubMenu()} 
                className={buttonBaseClasses} 
                aria-label={translations['sidebar.settings'] || "Configurações"} 
                title={translations['sidebar.settings'] || "Configurações"}
            >
                <MaterialSettingsIcon className="w-5 h-5"/>
                <span>{translations['sidebar.settings'] || "Configurações"}</span>
            </button>
        </div>
      </div>
      
      <div className={`p-3 border-t text-xs text-center opacity-60 ${userSectionBorderColorClass}`}>
        {translations['appName'] || "WorldWeaver"}
      </div>
    </div>
  );
};

export default Sidebar;