// usermenu/UserSelector.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { UserProfile, Translations } from '@/core/types'; 
import { getAllItems, deleteItem, deleteAllDataForUser, STORE_NAMES } from '@/core/utils/db'; 
import { WindowControls } from '@/shared/components/CommonControls';
import ConfirmationModal from '@/shared/components/ConfirmationModal'; // Updated import
import { 
  MaterialAccountCircleIcon, 
  MaterialEditIcon, 
  MaterialDeleteIcon, 
  MaterialCheckCircleIcon, 
  MaterialPlayCircleOutlineIcon, 
  MaterialStopCircleOutlineIcon,
} from '@/shared/components/MaterialIcons'; 
// Locally defined hexToRgb and RGBColor interface if not globally available
interface RGBColor { r: number; g: number; b: number; }

const hexToRgb = (hex: string): RGBColor | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
};

// Helper function to check if a color string (hex or Tailwind class) is dark
const checkIsColorDark = (colorValue: string): boolean => {
  if (colorValue.startsWith('#')) {
    const rgb = hexToRgb(colorValue);
    if (rgb) {
      // Standard brightness formula
      const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
      return brightness < 128; // Threshold for dark
    }
    return true; // Default to dark if hex parsing fails
  }
  // Check for common dark Tailwind classes
  const darkClasses = [
    'black', 'gray-7', 'gray-8', 'gray-9',
    'slate-7', 'slate-8', 'slate-9',
    'zinc-7', 'zinc-8', 'zinc-9',
    'neutral-7', 'neutral-8', 'neutral-9',
    'stone-7', 'stone-8', 'stone-9',
    'red-7', 'red-8', 'red-9', // Add other dark color variants as needed
    'blue-7', 'blue-8', 'blue-9',
    'green-7', 'green-8', 'green-9',
    'purple-7', 'purple-8', 'purple-9',
    'indigo-7', 'indigo-8', 'indigo-9',
    'pink-7', 'pink-8', 'pink-9',
    'yellow-7', 'yellow-8', 'yellow-9', // Dark yellows/oranges
    'orange-7', 'orange-8', 'orange-9'
  ];
  return darkClasses.some(darkClass => colorValue.includes(darkClass));
};


interface UserSelectorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; 
  onGoBack: () => void;
  onEditProfile: (profileId: number) => void;
  onActivateProfile: (profileId: number | null) => void; 
  activeUserProfileId: number | null; 
  themeMode: 'light' | 'dark'; // Added themeMode prop
  isEmbedded?: boolean; // New prop
}

export const UserSelector: React.FC<UserSelectorProps> = ({ currentThemeStyles, translations, onGoBack, onEditProfile, onActivateProfile, activeUserProfileId, themeMode, isEmbedded = false }) => {
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [isLoadingProfiles, setIsLoadingProfiles] = useState(true);
  const [isDeletingProfileWithId, setIsDeletingProfileWithId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [profileToDelete, setProfileToDelete] = useState<UserProfile | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoadingProfiles(true);
    setError(null);
    try {
      const items = await getAllItems<UserProfile>(STORE_NAMES.USER_PROFILES);
      setProfiles(items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['userSelector.error.fetchProfiles'] || 'Falha ao buscar perfis de usuário:'} ${message}`);
    } finally {
      setIsLoadingProfiles(false);
    }
  }, [translations]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  const openDeleteConfirmation = (profile: UserProfile) => {
    setProfileToDelete(profile);
    setShowDeleteConfirmModal(true);
  };

  const confirmProfileDeletion = async () => {
    if (!profileToDelete || profileToDelete.id === undefined) return;

    const profileIdToDelete = profileToDelete.id;
    const profileName = profileToDelete.name;

    setShowDeleteConfirmModal(false);
    setError(null); 
    setIsDeletingProfileWithId(profileIdToDelete);
    try {
      await deleteAllDataForUser(profileIdToDelete);
      await deleteItem(STORE_NAMES.USER_PROFILES, profileIdToDelete);
      
      setProfiles(prevProfiles => prevProfiles.filter(p => p.id !== profileIdToDelete));
      
      if (activeUserProfileId === profileIdToDelete) {
          onActivateProfile(null); 
      }
      console.log(translations['userSelector.deleteSuccess']?.replace('{profileName}', profileName) || `Perfil '${profileName}' e todos os dados associados foram excluídos.`);

    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['userSelector.error.deleteProfile'] || 'Falha ao excluir perfil:'} ${message}`);
      fetchData();
    } finally {
      setIsDeletingProfileWithId(null);
      setProfileToDelete(null);
    }
  };

  const cardItemBaseClasses = `${currentThemeStyles.dashboardSectionClasses} !p-3 flex flex-col items-center justify-between text-center transition-all duration-150`;

  const getProfileNameStyle = (): React.CSSProperties => {
    const style: React.CSSProperties = {};
    const generalTextColorOnCard = currentThemeStyles.text;
    const isGeneralTextDark = checkIsColorDark(generalTextColorOnCard);
    if (themeMode === 'light') {
      if (isGeneralTextDark) {
        const bodyBgIsColorValue = !currentThemeStyles.bodyBg.startsWith('text-');
        const isBodyBgLight = bodyBgIsColorValue && !checkIsColorDark(currentThemeStyles.bodyBg);
        style.color = isBodyBgLight ? currentThemeStyles.bodyBg : '#FFFFFF';
      } else {
        const bodyBgIsColorValue = !currentThemeStyles.bodyBg.startsWith('text-');
        const isBodyBgDark = bodyBgIsColorValue && checkIsColorDark(currentThemeStyles.bodyBg);
        style.color = isBodyBgDark ? currentThemeStyles.bodyBg : '#000000';
      }
    } else { 
      if (!generalTextColorOnCard.startsWith('text-')) {
        style.color = generalTextColorOnCard;
      }
    }
    return style;
  };

  const content = (
    <div className={`p-5 sm:p-6 ${!isEmbedded ? currentThemeStyles.text : ''}`}>
      {error && (
        <p className="text-red-500 dark:text-red-400 text-sm mb-4 p-2 rounded-md bg-red-100 dark:bg-red-900/50 border border-red-300 dark:border-red-600" role="alert">
          {translations['general.errorPrefix'] || "Erro:"} {error}
        </p>
      )}

      {(isLoadingProfiles && profiles.length === 0) ? ( 
        <p>{translations['userSelector.loadingProfiles'] || "Carregando perfis..."}</p>
      ) : !isLoadingProfiles && profiles.length === 0 && !error ? (
        <p className="text-center opacity-70 py-8">{translations['userSelector.noProfiles'] || "Nenhum perfil de usuário encontrado. Crie um novo!"}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {profiles.map((profile) => {
            const isActive = activeUserProfileId === profile.id;
            const isCurrentlyBeingDeleted = isDeletingProfileWithId === profile.id;
            const profileNameStyle = getProfileNameStyle();
            
            return (
              <div
                key={profile.id}
                className={`${cardItemBaseClasses} ${isActive ? currentThemeStyles.primaryButtonClasses + ' border-2 scale-105' : currentThemeStyles.cardClasses + ' hover:shadow-lg'} ${isCurrentlyBeingDeleted ? 'opacity-50 pointer-events-none' : ''}`}
                style={isActive ? {borderColor: 'currentColor'} : {borderColor: 'transparent'}} 
              >
                {profile.avatar ? (
                  <img src={profile.avatar} alt={`${profile.name}'s avatar`} className="w-20 h-20 rounded-full object-cover mb-2 border-2" style={{borderColor: 'currentColor'}} />
                ) : (
                  <MaterialAccountCircleIcon className="w-20 h-20 mb-2 opacity-60" style={{ color: 'currentColor' }}/>
                )}
                <p 
                  className="font-semibold text-sm break-words w-full px-1 truncate" 
                  title={profile.name}
                  style={Object.keys(profileNameStyle).length > 0 ? profileNameStyle : undefined}
                >
                  {profile.name}
                </p>
                {profile.nickname && <p className="text-xs opacity-70 mt-0.5 italic truncate" title={profile.nickname}>"{profile.nickname}"</p>}
                
                {isActive && (
                    <div className="absolute top-1 right-1 p-0.5 rounded-full bg-green-500 text-white">
                        <MaterialCheckCircleIcon className="w-3.5 h-3.5"/>
                    </div>
                )}

                <div className="mt-auto pt-3 w-full flex flex-col space-y-1.5">
                  {isCurrentlyBeingDeleted ? (
                       <span className="text-xs italic">{translations['userSelector.deletingProfile'] || "Excluindo..."}</span>
                  ) : isActive ? (
                    <button
                      onClick={() => onActivateProfile(null)}
                      className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 !text-xs w-full flex items-center justify-center`}
                      aria-label={translations['userSelector.button.deactivate'] || "Desativar perfil"}
                      disabled={isLoadingProfiles || !!isDeletingProfileWithId} 
                    >
                      <MaterialStopCircleOutlineIcon className="w-3.5 h-3.5 mr-1"/>
                      {translations['userSelector.button.deactivate'] || "Desativar"}
                    </button>
                  ) : (
                    <button
                      onClick={() => onActivateProfile(profile.id!)}
                      className={`${currentThemeStyles.primaryButtonClasses} !py-1 !px-2 !text-xs w-full flex items-center justify-center`}
                      aria-label={`${translations['userSelector.activateProfileAriaLabelPrefix'] || 'Ativar perfil de'} ${profile.name}`}
                      disabled={isLoadingProfiles || !!isDeletingProfileWithId}
                    >
                       <MaterialPlayCircleOutlineIcon className="w-3.5 h-3.5 mr-1"/>
                      {translations['userSelector.button.activate'] || "Ativar"}
                    </button>
                  )}
                  {!isCurrentlyBeingDeleted && (
                    <div className="flex justify-center space-x-1 w-full">
                      <button
                        onClick={(e) => { e.stopPropagation(); if (profile.id !== undefined) onEditProfile(profile.id); }}
                        className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs flex-1 min-w-0 flex items-center justify-center`}
                        aria-label={`${translations['userSelector.editProfileAriaLabelPrefix'] || 'Editar perfil de'} ${profile.name}`}
                        title={translations['userSelector.editProfileTitle'] || "Editar Perfil"}
                        disabled={isLoadingProfiles || !!isDeletingProfileWithId}
                      >
                        <MaterialEditIcon className="w-3.5 h-3.5 mr-1" /> {translations['general.edit'] || "Editar"}
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); openDeleteConfirmation(profile); }}
                        className={`${currentThemeStyles.secondaryButtonClasses.split(' ').filter(c => !c.startsWith('bg-') && !c.startsWith('text-') && !c.startsWith('hover:bg-') && !c.startsWith('active:bg-') && !c.startsWith('border-')).join(' ')} !bg-red-600 hover:!bg-red-700 !text-white !border-red-700 hover:!border-red-800 !py-1 !px-2 text-xs flex-1 min-w-0 flex items-center justify-center`}
                        aria-label={`${translations['userSelector.deleteProfileAriaLabelPrefix'] || 'Excluir perfil de'} ${profile.name}`}
                        title={translations['userSelector.deleteProfileTitle'] || "Excluir Perfil"}
                        disabled={isLoadingProfiles || !!isDeletingProfileWithId}
                      >
                        <MaterialDeleteIcon className="w-3.5 h-3.5 mr-1 text-white" /> {translations['general.delete'] || "Excluir"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
       {isLoadingProfiles && profiles.length > 0 && !isDeletingProfileWithId && <p className="mt-4 text-center">{translations['userSelector.updatingList'] || "Atualizando lista..."}</p>}
    </div>
  );

  const modal = (
      <ConfirmationModal
        isOpen={showDeleteConfirmModal}
        title={translations['userSelector.confirmDeleteTitle'] || "Confirmar Exclusão de Perfil"}
        message={(translations['userSelector.confirmDeleteDataMessage'] || "Tem certeza que deseja excluir o perfil '{profileName}'? TODAS as suas criações (Tomos, Personagens, etc.) associadas a este perfil serão PERMANENTEMENTE APAGADAS.").replace('{profileName}', profileToDelete?.name || '')}
        confirmButtonText={translations['general.confirmDeletion'] || "Confirmar Exclusão"}
        cancelButtonText={translations['general.cancel'] || "Cancelar"}
        onConfirm={confirmProfileDeletion}
        onCancel={() => { setShowDeleteConfirmModal(false); setProfileToDelete(null); }}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction={true}
        titleIcon="warning"
      />
  );
  
  if (isEmbedded) {
    return <>{content}{modal}</>;
  }

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">{translations['userSelector.title'] || "Selecionar Perfil de Usuário"}</h2>
        <button
          onClick={() => onGoBack()}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['userSelector.goBackAriaLabel'] || "Voltar para Opções de Usuário"}
          title={translations['userSelector.goBackTitle'] || "Voltar para Opções de Usuário"}
        >
          {translations['general.goBack'] || "Voltar"}
        </button>
      </div>
      {content}
      {modal}
    </div>
  );
};
