

import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { World, Translations } from '../../types';
import { addItem, getItemById, updateItem, getAllItems, STORE_NAMES } from '../../utils/db';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialFileUploadIcon, MaterialPublicIcon, MaterialInfoIcon } from '../../components/shared/MaterialIcons';
import ConfirmationModal from '../../components/shared/ConfirmationModal';

interface WorldCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingWorldId?: number | null;
  setEditingWorldId?: (id: number | null) => void;
}

const initialFormState: Partial<World> = {
  name: '',
  photo: undefined,
  mainLore: '',
  fundamentalLaws: '',
  uniqueElements: '',
};

const WorldCreator: React.FC<WorldCreatorProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  activeUserId,
  editingWorldId,
  setEditingWorldId,
}) => {
  const [formData, setFormData] = useState<Partial<World>>(initialFormState);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<World> | null>(null);

  useEffect(() => {
    if (editingWorldId && activeUserId !== null) {
      setIsLoading(true);
      setPhotoPreview(null);
      getItemById<World>(STORE_NAMES.WORLDS, editingWorldId)
        .then(world => {
          if (world && world.userId === activeUserId) {
            setFormData(world);
            setInitialFormStateForEdit(world);
            if (world.photo) setPhotoPreview(world.photo);
          } else {
            setError(translations['worldCreator.error.worldNotFound'] || "Mundo não encontrado ou acesso negado.");
            setFormData(initialFormState);
            setInitialFormStateForEdit(initialFormState);
          }
        })
        .catch(err => setError(`${translations['worldCreator.error.loadFailed'] || "Erro ao carregar mundo:"} ${(err as Error).message}`))
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialFormState);
      setInitialFormStateForEdit(initialFormState);
      setPhotoPreview(null);
    }
  }, [editingWorldId, activeUserId, translations]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!['image/jpeg', 'image/png', 'image/svg+xml'].includes(file.type)) {
        setError(translations['worldCreator.error.invalidPhotoType'] || "Tipo de arquivo inválido. Use JPG, PNG ou SVG.");
        return;
      }
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        setError(translations['worldCreator.error.photoTooLarge'] || "Arquivo de foto muito grande. Máximo 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo: reader.result as string }));
        setPhotoPreview(reader.result as string);
        setError(null);
      };
      reader.onerror = () => setError(translations['worldCreator.error.photoReadFailed'] || "Erro ao ler arquivo da foto.");
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) {
      setError(translations['general.noActiveProfileToSaveError'] || "Nenhum perfil ativo para salvar este mundo.");
      return;
    }
    if (!formData.name?.trim()) {
      setError(translations['worldCreator.error.nameRequired'] || "Nome do mundo é obrigatório.");
      return;
    }
    setError(null);
    setIsLoading(true);

    const worldDataPayload: Omit<World, 'id' | 'createdAt' | 'updatedAt' | 'userId'> = {
        name: formData.name.trim(),
        photo: formData.photo,
        mainLore: formData.mainLore || '',
        fundamentalLaws: formData.fundamentalLaws || '',
        uniqueElements: formData.uniqueElements || '',
    };
    
    try {
      if (editingWorldId && formData.id) {
        const worldToUpdate: World = {
            ...(formData as World), // Cast here assuming formData is complete enough for an update
            ...worldDataPayload,
        };
        await updateItem<World>(STORE_NAMES.WORLDS, worldToUpdate, activeUserId);
        if(setEditingWorldId) setEditingWorldId(null);
        onGoBack(translations['worldCreator.success.updated'] || "Mundo atualizado com sucesso!");
      } else {
        await addItem<World>(STORE_NAMES.WORLDS, worldDataPayload, activeUserId);
        onGoBack(translations['worldCreator.success.created'] || "Mundo criado com sucesso!");
      }
    } catch (err) {
      setError(`${translations['worldCreator.error.saveFailed'] || "Falha ao salvar mundo:"} ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  const attemptGoBack = () => {
    const hasChanges = JSON.stringify(formData) !== JSON.stringify(initialFormStateForEdit);
    if (hasChanges) {
      setShowCancelConfirmModal(true);
    } else {
      if(setEditingWorldId) setEditingWorldId(null);
      onGoBack();
    }
  };

  const inputBaseClasses = `${currentThemeStyles.searchInputClasses} !py-2 !pl-3`;
  const labelBaseClasses = `block text-sm font-medium mb-1 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;
  const labelColorStyle = !currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {};

  if (isLoading && editingWorldId) {
    return (
        <div className={currentThemeStyles.cardClasses}>
            <div className={currentThemeStyles.cardTitleBarClasses}><WindowControls /><h2 className="font-bold text-sm">{translations['worldCreator.loadingTitle'] || "Carregando Mundo..."}</h2></div>
            <div className={`p-5 sm:p-6 ${currentThemeStyles.text}`}>{translations['worldCreator.loadingData'] || "Carregando dados do mundo..."}</div>
        </div>
    );
  }

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
            <MaterialPublicIcon className="w-4 h-4 mr-2"/>
            {editingWorldId ? (translations['worldCreator.editTitle'] || "Editar Mundo") : (translations['worldCreator.createTitle'] || "Criar Novo Mundo")}
        </h2>
        <button onClick={attemptGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
          {translations['general.cancel'] || "Cancelar"}
        </button>
      </div>
      <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar`}>
        {error && <p className="text-red-700 dark:text-red-200 text-sm mb-4 p-2 rounded-md bg-red-100 dark:bg-red-900/60 border border-red-400 dark:border-red-600">{error}</p>}
        
        {!activeUserId && (
            <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" />
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para gerenciar mundos."}</p>
            </div>
        )}

        {activeUserId && (
            <>
            <div>
              <label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['worldCreator.name.label'] || "Nome do Mundo"} <span className="text-red-500">*</span></label>
              <input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required placeholder={translations['worldCreator.name.placeholder'] || "Ex: Eldoria, Neo-Kyoto"}/>
            </div>

            <div>
              <label className={labelBaseClasses} style={labelColorStyle}>{translations['worldCreator.photo.label'] || "Imagem Representativa (Opcional)"}</label>
              <div className="flex items-center space-x-4">
                  {photoPreview ? (
                  <img src={photoPreview} alt={translations['worldCreator.photo.previewAlt'] || "Prévia da imagem"} className="w-24 h-24 rounded-md object-cover border" style={{borderColor: currentThemeStyles.text === 'text-black' ? 'black' : 'rgba(255,255,255,0.3)'}}/>
                  ) : (
                  <div className="w-24 h-24 rounded-md bg-black/10 dark:bg-white/10 flex items-center justify-center border" style={{borderColor: currentThemeStyles.text === 'text-black' ? 'black' : 'rgba(255,255,255,0.3)'}}>
                      <MaterialPublicIcon className={`w-12 h-12 opacity-50 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? {color: currentThemeStyles.text} : {}}/>
                  </div>
                  )}
                  <label htmlFor="photo-upload" className={`${currentThemeStyles.secondaryButtonClasses} cursor-pointer inline-flex items-center`}>
                  <MaterialFileUploadIcon className="w-4 h-4 mr-2" /> {translations['worldCreator.photo.chooseFile'] || "Escolher Arquivo"}
                  </label>
                  <input type="file" name="photo" id="photo-upload" onChange={handlePhotoChange} accept=".png,.jpg,.jpeg,.svg" className="hidden" />
              </div>
              <p className="text-xs opacity-70 mt-1">{translations['worldCreator.photo.hint'] || "PNG, JPG, SVG. Máx 2MB."}</p>
            </div>

            <div>
              <label htmlFor="mainLore" className={labelBaseClasses} style={labelColorStyle}>{translations['worldCreator.mainLore.label'] || "Lore Principal"}</label>
              <textarea name="mainLore" id="mainLore" value={formData.mainLore || ''} onChange={handleInputChange} rows={6} className={inputBaseClasses} placeholder={translations['worldCreator.mainLore.placeholder'] || "Descreva a história, cosmologia, tom geral e temas centrais..."}/>
            </div>
            
             <div>
              <label htmlFor="fundamentalLaws" className={labelBaseClasses} style={labelColorStyle}>{translations['worldCreator.fundamentalLaws.label'] || "Leis Fundamentais"}</label>
              <textarea name="fundamentalLaws" id="fundamentalLaws" value={formData.fundamentalLaws || ''} onChange={handleInputChange} rows={4} className={inputBaseClasses} placeholder={translations['worldCreator.fundamentalLaws.placeholder'] || "Quais são as regras da física, magia, etc?"}/>
            </div>

            <div>
              <label htmlFor="uniqueElements" className={labelBaseClasses} style={labelColorStyle}>{translations['worldCreator.uniqueElements.label'] || "Elementos Únicos Notáveis"}</label>
              <textarea name="uniqueElements" id="uniqueElements" value={formData.uniqueElements || ''} onChange={handleInputChange} rows={4} className={`${inputBaseClasses} opacity-50 cursor-not-allowed`} placeholder={translations['worldCreator.uniqueElements.placeholder'] || "Raças, facções, locais chave (implementação futura)..."} disabled/>
            </div>
            
            <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}>
            <button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>
                {translations['general.cancel'] || "Cancelar"}
            </button>
            <button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isLoading}>
                {isLoading ? (translations['worldCreator.savingButton'] || 'Salvando...') : (editingWorldId ? (translations['worldCreator.updateButton'] || 'Atualizar Mundo') : (translations['worldCreator.createButton'] || 'Criar Mundo'))}
            </button>
            </div>
            </>
        )}
        <ConfirmationModal
            isOpen={showCancelConfirmModal}
            title={translations['confirmationModal.unsavedChanges.title'] || "Alterações Não Salvas"}
            message={translations['confirmationModal.unsavedChanges.message'] || "Você tem alterações não salvas. Deseja descartá-las e voltar?"}
            confirmButtonText={translations['confirmationModal.unsavedChanges.confirm'] || "Descartar e Voltar"}
            cancelButtonText={translations['confirmationModal.unsavedChanges.cancel'] || "Continuar Editando"}
            onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }}
            onCancel={() => setShowCancelConfirmModal(false)}
            themeStyles={currentThemeStyles}
            translations={translations}
            isDestructiveAction={true}
            titleIcon="warning"
        />
      </form>
    </div>
  );
};

export default WorldCreator;