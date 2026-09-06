// usermenu/UserCreator.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { UserProfile, MoralAlignment, Translations, ThemeMode } from '@/core/types'; 
import { addItem, updateItem, getItemById, STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialAccountCircleIcon, MaterialFileUploadIcon } from '@/shared/components/MaterialIcons';
import { MORAL_ALIGNMENT_VALUES } from '@/features/usermenu/constants';

interface UserCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; 
  onGoBack: (message?: string) => void;
  editingProfileId?: number | null;
  setEditingProfileId: (id: number | null) => void;
  setActiveUserProfileId: (id: number | null) => void;
  themeMode: ThemeMode;
  isEmbedded?: boolean; // New prop
}

const initialFormState: Partial<UserProfile> = {
  name: '',
  nickname: '',
  avatar: undefined,
  coverPhoto: undefined,
  isAvatarBorderEnabled: true,
  avatarBorderColor: '#00FFFF',
  avatarBorderColor2: '#FF00FF',
  moralAlignment: '',
  age: '',
  gender: '',
  pronouns: '',
  profession: '',
  bio: '',
};

const UserCreator: React.FC<UserCreatorProps> = ({ currentThemeStyles, translations, onGoBack, editingProfileId, setEditingProfileId, setActiveUserProfileId, themeMode, isEmbedded = false }) => {
  const [formData, setFormData] = useState<Partial<UserProfile>>(initialFormState);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverPhotoPreview, setCoverPhotoPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [isCustomGender, setIsCustomGender] = useState(false);
  const [isCustomPronouns, setIsCustomPronouns] = useState(false);

  const genderOptions = useMemo(() => [
    { value: '', label: translations['userProfile.gender.select'] || 'Selecione...' },
    { value: 'Travesti', label: translations['userProfile.gender.travesti'] || 'Travesti' },
    { value: 'Mulher Trans', label: translations['userProfile.gender.womantrans'] || 'Mulher Trans' },
    { value: 'Mulher Cis', label: translations['userProfile.gender.womancis'] || 'Mulher Cis' },
    { value: 'Não-Binárie', label: translations['userProfile.gender.nonbinary'] || 'Não-Binárie' },
    { value: 'Homem Trans', label: translations['userProfile.gender.mantrans'] || 'Homem Trans' },
    { value: 'Homem Cis', label: translations['userProfile.gender.mancis'] || 'Homem Cis' },
  ], [translations]);

  const pronounOptions = useMemo(() => [
    { value: '', label: translations['userProfile.pronouns.select'] || 'Selecione...' },
    { value: 'Ela/Dela', label: translations['userProfile.pronouns.sheher'] || 'Ela/Dela' },
    { value: 'Elu/Delu', label: translations['userProfile.pronouns.theythemneutral'] || 'Elu/Delu' },
    { value: 'Ele/Dele', label: translations['userProfile.pronouns.hehim'] || 'Ele/Dele' },
  ], [translations]);


  useEffect(() => {
    if (editingProfileId) {
      setIsLoading(true);
      setAvatarPreview(null);
      setCoverPhotoPreview(null);
      getItemById<UserProfile>(STORE_NAMES.USER_PROFILES, editingProfileId)
        .then(profile => {
          if (profile) {
            setFormData({ ...initialFormState, ...profile });
            if (profile.avatar) setAvatarPreview(profile.avatar);
            if (profile.coverPhoto) setCoverPhotoPreview(profile.coverPhoto);
            
            const genderIsPredefined = genderOptions.some(opt => opt.value === profile.gender && opt.value !== '');
            setIsCustomGender(!!profile.gender && !genderIsPredefined);

            const pronounsArePredefined = pronounOptions.some(opt => opt.value === profile.pronouns && opt.value !== '');
            setIsCustomPronouns(!!profile.pronouns && !pronounsArePredefined);

          } else {
            setError(translations['userCreator.error.profileNotFound'] || "Perfil não encontrado para edição.");
            setFormData(initialFormState); 
          }
        })
        .catch(err => {
          setError(`${translations['userCreator.error.loadProfileFailed'] || 'Erro ao carregar perfil:'} ${(err instanceof Error ? err.message : String(err))}`);
          setFormData(initialFormState); 
        })
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialFormState);
      setAvatarPreview(null);
      setCoverPhotoPreview(null);
      setIsCustomGender(false);
      setIsCustomPronouns(false);
    }
  }, [editingProfileId, translations, genderOptions, pronounOptions]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
        setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) { 
        setError(translations['userCreator.error.avatarTooLarge'] || "O arquivo de avatar é muito grande. Máximo 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
        setAvatarPreview(reader.result as string);
        setError(null); 
      };
      reader.onerror = () => {
        setError(translations['userCreator.error.avatarReadFailed'] || "Erro ao ler o arquivo de avatar.");
      }
      reader.readAsDataURL(file);
    }
  };

  const handleCoverPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) {
        setError(translations['userCreator.error.avatarTooLarge'] || "O arquivo de capa é muito grande. Máximo 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, coverPhoto: reader.result as string }));
        setCoverPhotoPreview(reader.result as string);
        setError(null);
      };
      reader.onerror = () => {
        setError(translations['userCreator.error.avatarReadFailed'] || "Erro ao ler o arquivo de capa.");
      }
      reader.readAsDataURL(file);
    }
  };

  const handleGoBackAndClear = (message?: string) => {
    if (setEditingProfileId) {
      setEditingProfileId(null);
    }
    onGoBack(message);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setError(translations['userCreator.error.nameRequired'] || "O campo 'Seu Nome' é obrigatório.");
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      if (editingProfileId && formData.id) { 
        const profileToUpdate: UserProfile = { 
            ...initialFormState, 
            ...formData, 
            id: editingProfileId, 
            createdAt: formData.createdAt || new Date().toISOString(), 
        } as UserProfile; 
        await updateItem<UserProfile>(STORE_NAMES.USER_PROFILES, profileToUpdate); 
        handleGoBackAndClear(translations['userCreator.success.profileUpdated'] || "Perfil atualizado com sucesso!");
      } else {
        const profileToCreate: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'> = {
            name: formData.name!,
            nickname: formData.nickname || '',
            avatar: formData.avatar,
            coverPhoto: formData.coverPhoto,
            isAvatarBorderEnabled: formData.isAvatarBorderEnabled,
            avatarBorderColor: formData.avatarBorderColor || '#00FFFF',
            avatarBorderColor2: formData.avatarBorderColor2 || '#FF00FF',
            moralAlignment: formData.moralAlignment || '',
            age: formData.age || '',
            gender: formData.gender || '',
            pronouns: formData.pronouns || '',
            profession: formData.profession || '',
            bio: formData.bio || '',
        };
        const newProfileId = await addItem<UserProfile>(STORE_NAMES.USER_PROFILES, profileToCreate);
        setActiveUserProfileId(newProfileId); 
        handleGoBackAndClear(translations['userCreator.success.profileCreatedAndActive'] || "Usuário Criado e Ativado: Agora Disponível em Selecionar Usuário");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['userCreator.error.saveFailed'] || 'Falha ao salvar perfil:'} ${message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  const inputBaseClasses = `${currentThemeStyles.searchInputClasses} !py-2 !pl-3`;
  const labelBaseClasses = `block text-sm font-medium mb-1 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;
  const labelColorStyle = !currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {};

  const moralAlignmentOptions = MORAL_ALIGNMENT_VALUES.map(alignValue => ({
    value: alignValue,
    label: translations[`userProfile.moralAlignments.${alignValue ? alignValue.replace(/\s+/g, '').toLowerCase() : 'unselected'}`] || alignValue || (alignValue === '' ? (translations['userProfile.moralAlignments.select'] || 'Selecione...') : alignValue)
  }));


  if (isLoading && editingProfileId && !formData.name) {
    return (
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}><WindowControls /><h2 className="font-bold text-sm">{translations['userCreator.loadingProfile'] || "Carregando Perfil..."}</h2></div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text}`}>{translations['userCreator.loadingProfileData'] || "Carregando dados do perfil..."}</div>
      </div>
    );
  }

  const formContent = (
     <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${!isEmbedded ? currentThemeStyles.text : ''} space-y-4`}>
        {error && <p className="text-red-500 dark:text-red-400 text-sm p-2 rounded-md bg-red-100 dark:bg-red-900/50 border border-red-300 dark:border-red-600">{error}</p>}
        
        <h3 className={`text-lg font-semibold border-b pb-2 mb-3 ${currentThemeStyles.dashboardSectionHeaderTextClasses.split(' ').filter(c => !c.startsWith('text-')).join(' ')}`} style={{borderColor: 'currentColor', opacity: 0.7}}>{translations['userCreator.basicInfo'] || "Informações Básicas do Perfil"}</h3>
        
        <div>
          <label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.name.label'] || "Seu Nome"} <span className="text-red-500">*</span></label>
          <input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required />
        </div>

        <div>
          <label htmlFor="nickname" className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.nickname.label'] || "Sua Alcunha / Apelido"}</label>
          <input type="text" name="nickname" id="nickname" value={formData.nickname || ''} onChange={handleInputChange} className={inputBaseClasses} placeholder={translations['userProfile.nickname.placeholder'] || "Ex: O Viajante, Mestre das Runas"} />
        </div>

        <div>
          <label className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.avatar.label'] || "Seu Avatar"}</label>
          <div className="flex items-center space-x-4">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Avatar Preview" className="w-20 h-20 rounded-full object-cover border border-gray-300" />
            ) : (
              <MaterialAccountCircleIcon className={`w-20 h-20 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''} opacity-50`} style={!currentThemeStyles.text.startsWith('text-') ? {color: currentThemeStyles.text, opacity: 0.5} : {}}/>
            )}
            <label htmlFor="avatar-upload" className={`${currentThemeStyles.secondaryButtonClasses} cursor-pointer inline-flex items-center`}>
              <MaterialFileUploadIcon className="w-4 h-4 mr-2" /> {translations['userProfile.avatar.chooseFile'] || "Escolher Arquivo"}
            </label>
            <input type="file" name="avatar" id="avatar-upload" onChange={handleAvatarChange} accept=".png,.jpg,.jpeg,.svg,.gif,.webp" className="hidden" />
          </div>
           <p className="text-xs opacity-70 mt-1">{translations['userProfile.avatar.hint'] || "PNG, JPG, SVG, GIF, WEBP. Máx 2MB."}</p>
        </div>
        
        <div>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              name="isAvatarBorderEnabled"
              checked={!!formData.isAvatarBorderEnabled}
              onChange={handleInputChange}
              className={`form-checkbox h-4 w-4 rounded focus:ring-opacity-50 ${currentThemeStyles.primaryButtonClasses.match(/focus:ring-(.+?)(?:\s|$|\[)/)?.[0] || 'focus:ring-indigo-500'} ${themeMode === 'dark' ? 'text-indigo-400 bg-gray-600 border-gray-500' : 'text-indigo-600 border-gray-300'}`}
            />
            <span className={`${labelBaseClasses} mb-0`} style={labelColorStyle}>{translations['userProfile.avatar.activateBorder'] || "Ativar borda brilhante"}</span>
          </label>
        </div>
        
        {formData.isAvatarBorderEnabled && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="avatarBorderColor" className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.avatarBorderColor.label'] || "Cor da Borda 1"}</label>
              <div className="flex items-center space-x-3">
                <input 
                  type="color" 
                  name="avatarBorderColor" 
                  id="avatarBorderColor" 
                  value={formData.avatarBorderColor || '#00FFFF'} 
                  onChange={handleInputChange} 
                  className="w-10 h-10 p-0 border-none rounded-md cursor-pointer bg-transparent"
                />
                <input 
                  type="text" 
                  value={formData.avatarBorderColor || '#00FFFF'}
                  onChange={handleInputChange}
                  name="avatarBorderColor"
                  className={`${inputBaseClasses} !w-32`}
                  placeholder="#00FFFF"
                />
              </div>
            </div>
             <div>
              <label htmlFor="avatarBorderColor2" className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.avatarBorderColor2.label'] || "Cor da Borda 2"}</label>
              <div className="flex items-center space-x-3">
                <input 
                  type="color" 
                  name="avatarBorderColor2" 
                  id="avatarBorderColor2" 
                  value={formData.avatarBorderColor2 || '#FF00FF'} 
                  onChange={handleInputChange} 
                  className="w-10 h-10 p-0 border-none rounded-md cursor-pointer bg-transparent"
                />
                <input 
                  type="text" 
                  value={formData.avatarBorderColor2 || '#FF00FF'}
                  onChange={handleInputChange}
                  name="avatarBorderColor2"
                  className={`${inputBaseClasses} !w-32`}
                  placeholder="#FF00FF"
                />
              </div>
            </div>
          </div>
        )}


        <div>
            <label className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.coverPhoto.label'] || "Sua Capa (Opcional)"}</label>
            <div className="flex items-center space-x-4">
              {coverPhotoPreview ? (
                <img src={coverPhotoPreview} alt="Cover photo preview" className="w-48 h-24 rounded-md object-cover border" style={{borderColor: 'currentColor', opacity: 0.8}} />
              ) : (
                <div className="w-48 h-24 rounded-md bg-black/10 dark:bg-white/10 flex items-center justify-center border" style={{borderColor: 'currentColor', opacity: 0.8}}>
                  <MaterialFileUploadIcon className={`w-10 h-10 opacity-50 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? {color: currentThemeStyles.text} : {}}/>
                </div>
              )}
              <label htmlFor="cover-photo-upload" className={`${currentThemeStyles.secondaryButtonClasses} cursor-pointer inline-flex items-center`}>
                <MaterialFileUploadIcon className="w-4 h-4 mr-2" /> {translations['userProfile.coverPhoto.chooseFile'] || "Escolher Capa"}
              </label>
              <input type="file" name="coverPhoto" id="cover-photo-upload" onChange={handleCoverPhotoChange} accept=".png,.jpg,.jpeg,.svg" className="hidden" />
            </div>
            <p className="text-xs opacity-70 mt-1">{translations['userProfile.avatar.hint'] || "PNG, JPG, SVG. Máx 2MB."}</p>
        </div>

        <div>
          <label htmlFor="moralAlignment" className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.moralAlignment.label'] || "Seu Alinhamento Moral"}</label>
          <select name="moralAlignment" id="moralAlignment" value={formData.moralAlignment || ''} onChange={handleInputChange} className={inputBaseClasses}>
            {moralAlignmentOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="age" className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.age.label'] || "Sua Idade"}</label>
                <input type="number" name="age" id="age" value={formData.age || ''} onChange={handleInputChange} className={inputBaseClasses} placeholder={translations['userProfile.age.placeholder'] || "Ex: 30"} />
            </div>
            <div>
                <label htmlFor="profession" className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.profession.label'] || "Sua Profissão"}</label>
                <input type="text" name="profession" id="profession" value={formData.profession || ''} onChange={handleInputChange} className={inputBaseClasses} placeholder={translations['userProfile.profession.placeholder'] || "Ex: Aventureiro, Comerciante"} />
            </div>
        </div>

        <div>
          <label htmlFor="gender" className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.gender.label'] || "Seu Gênero"}</label>
          {!isCustomGender && (
              <select name="gender" id="gender-select" value={formData.gender || ''} onChange={handleInputChange} className={inputBaseClasses}>
                  {genderOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
          )}
          <div className="flex items-center space-x-2 mt-2">
              <input
                  type="checkbox"
                  id="isCustomGender"
                  checked={isCustomGender}
                  onChange={(e) => {
                      setIsCustomGender(e.target.checked);
                      setFormData(prev => ({ ...prev, gender: '' }));
                  }}
                  className={`form-checkbox h-4 w-4 rounded focus:ring-opacity-50 ${currentThemeStyles.primaryButtonClasses.match(/focus:ring-(.+?)(?:\s|$|\[)/)?.[0] || 'focus:ring-indigo-500'} ${themeMode === 'dark' ? 'text-indigo-400 bg-gray-600 border-gray-500' : 'text-indigo-600 border-gray-300'}`}
              />
              <label htmlFor="isCustomGender" className="text-xs cursor-pointer">{translations['userProfile.gender.unlisted'] || "Gênero não listado"}</label>
              {isCustomGender && (
                  <input 
                      type="text" 
                      name="gender" 
                      id="customGender" 
                      value={formData.gender || ''} 
                      onChange={handleInputChange} 
                      className={`${inputBaseClasses} !py-1 !w-auto flex-grow`}
                      placeholder={translations['userProfile.gender.customPlaceholder'] || "Especifique seu gênero"}
                  />
              )}
          </div>
        </div>
        
        <div>
          <label htmlFor="pronouns" className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.pronouns.label'] || "Seus Pronomes"}</label>
          {!isCustomPronouns && (
              <select name="pronouns" id="pronouns-select" value={formData.pronouns || ''} onChange={handleInputChange} className={inputBaseClasses}>
                  {pronounOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
          )}
          <div className="flex items-center space-x-2 mt-2">
              <input
                  type="checkbox"
                  id="isCustomPronouns"
                  checked={isCustomPronouns}
                  onChange={(e) => {
                      setIsCustomPronouns(e.target.checked);
                      setFormData(prev => ({ ...prev, pronouns: '' }));
                  }}
                  className={`form-checkbox h-4 w-4 rounded focus:ring-opacity-50 ${currentThemeStyles.primaryButtonClasses.match(/focus:ring-(.+?)(?:\s|$|\[)/)?.[0] || 'focus:ring-indigo-500'} ${themeMode === 'dark' ? 'text-indigo-400 bg-gray-600 border-gray-500' : 'text-indigo-600 border-gray-300'}`}
              />
              <label htmlFor="isCustomPronouns" className="text-xs cursor-pointer">{translations['userProfile.pronouns.unlisted'] || "Pronomes não listados"}</label>
              {isCustomPronouns && (
                  <input 
                      type="text" 
                      name="pronouns" 
                      id="customPronouns" 
                      value={formData.pronouns || ''} 
                      onChange={handleInputChange} 
                      className={`${inputBaseClasses} !py-1 !w-auto flex-grow`}
                      placeholder={translations['userProfile.pronouns.customPlaceholder'] || "Especifique seus pronomes"}
                  />
              )}
          </div>
        </div>

        <div>
          <label htmlFor="bio" className={labelBaseClasses} style={labelColorStyle}>{translations['userProfile.bio.label'] || "Sobre Mim / Bio (Opcional)"}</label>
          <textarea name="bio" id="bio" value={formData.bio || ''} onChange={handleInputChange} rows={3} className={inputBaseClasses} placeholder={translations['userProfile.bio.placeholder'] || "Uma breve descrição sua para os personagens (opcional). Ex: Adoro ficção científica e gatos."} />
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}>
          <button type="button" onClick={() => handleGoBackAndClear()} className={`${currentThemeStyles.secondaryButtonClasses}`}>
            {translations['general.cancel'] || "Cancelar"}
          </button>
          <button type="submit" className={`${currentThemeStyles.primaryButtonClasses}`} disabled={isLoading}>
            {isLoading ? (editingProfileId ? (translations['userCreator.button.updating'] || 'Atualizando...') : (translations['userCreator.button.saving'] || 'Salvando...')) : (editingProfileId ? (translations['userCreator.button.updateProfile'] || 'Atualizar Perfil') : (translations['userCreator.button.saveProfile'] || 'Salvar Perfil'))}
          </button>
        </div>
      </form>
  );

  if (isEmbedded) {
    return formContent;
  }

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">{editingProfileId ? (translations['userCreator.editTitle'] || "Editar Perfil de Usuário") : (translations['userCreator.createTitle'] || "Criar Novo Perfil de Usuário")}</h2>
        <button
            onClick={() => handleGoBackAndClear()}
            className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
            aria-label={translations['general.cancel'] || "Cancelar"}
            title={translations['general.cancel'] || "Cancelar"}
          >
            {translations['general.cancel'] || "Cancelar"}
        </button>
      </div>
      {formContent}
    </div>
  );
};

export default UserCreator;
