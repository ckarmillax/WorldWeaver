

// usermenu/UserMenuApp.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Translations, UserMenuOptionKey, UserProfile } from '@/core/types';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialCloseIcon, MaterialKeyboardArrowDownIcon, MaterialAccountCircleIcon, MaterialArrowBackIcon } from '@/shared/components/MaterialIcons';
import UserMenuSubMenu from '@/features/usermenu/UserMenuSubMenu';
import UserCreator from '@/features/usermenu/UserCreator';
import { UserSelector } from '@/features/usermenu/UserSelector';
import { ThemeMode } from '@/core/types';

interface UserMenuAppProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onMinimize: () => void;
  onClose: () => void;
  activeUserProfileId: number | null;
  editingProfileId: number | null;
  onSetEditingProfileId: (id: number | null) => void;
  setActiveUserProfileId: (id: number | null) => void;
  themeMode: ThemeMode;
  initialView: 'submenu' | 'creator' | 'selector';
}

export const UserMenuApp: React.FC<UserMenuAppProps> = ({
  currentThemeStyles,
  translations,
  onMinimize,
  onClose,
  activeUserProfileId,
  editingProfileId,
  onSetEditingProfileId,
  setActiveUserProfileId,
  themeMode,
  initialView,
}) => {
  type InternalView = 'submenu' | 'creator' | 'selector';
  const [internalView, setInternalView] = useState<InternalView>(initialView);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (editingProfileId !== null) {
      setInternalView('creator');
    } else {
      setInternalView(initialView);
    }
  }, [editingProfileId, initialView]);

  const handleGoToSubMenu = (message?: string) => {
    setInternalView('submenu');
    if (message) {
      setSuccessMessage(message);
    }
    onSetEditingProfileId(null);
  };

  const handleEditProfile = (profileId: number) => {
    onSetEditingProfileId(profileId);
    setInternalView('creator');
  };

  const getTitle = () => {
    switch (internalView) {
      case 'creator':
        return editingProfileId 
          ? (translations['userCreator.editTitle'] || "Editar Perfil de Usuário")
          : (translations['userCreator.createTitle'] || "Criar Novo Perfil de Usuário");
      case 'selector':
        return translations['userSelector.title'] || "Selecionar Perfil de Usuário";
      case 'submenu':
      default:
        return translations['userMenuSubMenu.title'] || "Opções de Usuário";
    }
  };


  const renderContent = () => {
    switch (internalView) {
      case 'creator':
        return <UserCreator
                  currentThemeStyles={currentThemeStyles}
                  translations={translations}
                  onGoBack={handleGoToSubMenu}
                  editingProfileId={editingProfileId}
                  setEditingProfileId={onSetEditingProfileId}
                  setActiveUserProfileId={setActiveUserProfileId}
                  themeMode={themeMode}
                  isEmbedded={true}
               />;
      case 'selector':
        return <UserSelector
                  currentThemeStyles={currentThemeStyles}
                  translations={translations}
                  onGoBack={handleGoToSubMenu}
                  onEditProfile={handleEditProfile}
                  activeUserProfileId={activeUserProfileId}
                  onActivateProfile={setActiveUserProfileId}
                  themeMode={themeMode}
                  isEmbedded={true}
                />;
      case 'submenu':
      default:
        return <UserMenuSubMenu
                  currentThemeStyles={currentThemeStyles}
                  translations={translations}
                  onGoBack={onClose} // Go back from sub-menu closes the whole window
                  onSelectSubMenuOption={(option) => {
                    if (option === 'userCreator') {
                      onSetEditingProfileId(null);
                      setInternalView('creator');
                    } else if (option === 'userSelector') {
                      setInternalView('selector');
                    }
                  }}
                  isEmbedded={true}
                  successMessage={successMessage}
                  clearSuccessMessage={() => setSuccessMessage(null)}
                />;
    }
  };


  return (
    <div className={`${currentThemeStyles.cardClasses} flex flex-col h-screen max-h-screen overflow-hidden`}>
      <div className={`${currentThemeStyles.cardTitleBarClasses} flex-shrink-0 flex items-center justify-between`}>
        <div className="flex items-center">
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center ml-2 truncate">
            <MaterialAccountCircleIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate">{getTitle()}</span>
          </h2>
        </div>
        <div className="flex items-center space-x-1">
          {internalView !== 'submenu' && (
            <button
              onClick={() => handleGoToSubMenu()}
              className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
              aria-label={translations['general.goBack'] || "Voltar"}
              title={translations['general.goBack'] || "Voltar"}
            >
              <MaterialArrowBackIcon className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onMinimize}
            className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
            aria-label={translations['userMenu.minimizeWindow'] || "Minimizar Janela"}
            title={translations['userMenu.minimizeWindow'] || "Minimizar Janela"}
          >
            <MaterialKeyboardArrowDownIcon className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
            aria-label={translations['userMenu.closeWindowLabel'] || "Fechar Janela"}
            title={translations['userMenu.closeWindowTitle'] || "Fechar Janela"}
          >
            <MaterialCloseIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-grow overflow-y-auto custom-scrollbar" style={{backgroundColor: currentThemeStyles.bodyBg}}>
         {renderContent()}
      </div>
    </div>
  );
};
