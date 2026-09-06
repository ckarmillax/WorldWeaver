

import React, { useState, useEffect, useCallback } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Biome, BiomeRarity, DegradationResistanceLevel, Translations } from '@/core/types';
import { addItem, getItemById, updateItem, STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialFileUploadIcon, MaterialNaturePeopleIcon, MaterialTerrainIcon, MaterialInfoIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';


interface BiomeCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingBiomeId?: number | null;
}

const BIOME_RARITIES: BiomeRarity[] = ['Comum', 'Incomum', 'Raro', 'Muito Raro', 'Lendário', 'Único'];
const DEGRADATION_RESISTANCE_LEVELS: DegradationResistanceLevel[] = ['Muito Baixa', 'Baixa', 'Média', 'Alta', 'Muito Alta', 'Imune'];

const initialFormState: Partial<Biome> = {
  name: '',
  photo: undefined,
  characteristics: '',
  buff: 0,
  debuff: 0,
  colonizationCapacity: 0,
  degradationResistance: 'Média',
  rarity: 'Comum',
  races: [], // Placeholder for future integration
};

const BiomeCreator: React.FC<BiomeCreatorProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  activeUserId,
  editingBiomeId,
}) => {
  const [formData, setFormData] = useState<Partial<Biome>>(initialFormState);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);

  useEffect(() => {
    if (editingBiomeId && activeUserId !== null) {
      setIsLoading(true);
      setPhotoPreview(null);
      getItemById<Biome>(STORE_NAMES.BIOMES, editingBiomeId)
        .then(biome => {
          if (biome && biome.userId === activeUserId) {
            setFormData(biome);
            if (biome.photo) setPhotoPreview(biome.photo);
          } else {
            setError(translations['biomeCreator.error.biomeNotFound'] || "Bioma não encontrado para edição ou não pertence ao usuário ativo.");
            setFormData(initialFormState);
          }
        })
        .catch(err => setError(`${translations['biomeCreator.error.loadFailed'] || "Erro ao carregar bioma:"} ${(err as Error).message}`))
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialFormState);
      setPhotoPreview(null);
    }
  }, [editingBiomeId, activeUserId, translations]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let processedValue: string | number | string[] | DegradationResistanceLevel | BiomeRarity = value;

    if (type === 'number') {
      const numValue = parseInt(value, 10);
      if (name === 'buff' || name === 'debuff' || name === 'colonizationCapacity') {
        processedValue = Math.max(-10, Math.min(10, numValue || 0));
      } else {
        processedValue = numValue || 0;
      }
    } else if (name === 'rarity') {
      processedValue = value as BiomeRarity;
    } else if (name === 'degradationResistance') {
      processedValue = value as DegradationResistanceLevel;
    }

    setFormData(prev => ({ ...prev, [name]: processedValue }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!['image/jpeg', 'image/png', 'image/svg+xml'].includes(file.type)) {
        setError(translations['biomeCreator.error.invalidPhotoType'] || "Tipo de arquivo inválido. Use JPG, PNG ou SVG.");
        return;
      }
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        setError(translations['biomeCreator.error.photoTooLarge'] || "Arquivo de foto muito grande. Máximo 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo: reader.result as string }));
        setPhotoPreview(reader.result as string);
        setError(null);
      };
      reader.onerror = () => setError(translations['biomeCreator.error.photoReadFailed'] || "Erro ao ler arquivo da foto.");
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) {
      setError(translations['general.noActiveProfileToSaveError'] || "Nenhum perfil ativo para salvar este bioma.");
      return;
    }
    if (!formData.name?.trim()) {
      setError(translations['biomeCreator.error.nameRequired'] || "Nome do bioma é obrigatório.");
      return;
    }
    setError(null);
    setIsLoading(true);

    const biomeDataPayload: Partial<Biome> = {
      ...initialFormState, // Ensure all fields from initial state are present even if undefined
      ...formData,
      name: formData.name!.trim(), // Name is guaranteed by check above
    };


    try {
      if (editingBiomeId && formData.id) {
        const biomeToUpdate: Biome = {
            ...initialFormState, // Base with all fields
            ...biomeDataPayload, // Overwrite with current form data
            id: editingBiomeId, // Ensure ID is correct
            userId: activeUserId, // Ensure userId is correct
            createdAt: formData.createdAt || new Date().toISOString(), // Keep original or set new
        } as Biome; // Type assertion
        await updateItem<Biome>(STORE_NAMES.BIOMES, biomeToUpdate, activeUserId);
        onGoBack(translations['biomeCreator.success.updated'] || "Bioma atualizado com sucesso!");
      } else {
         const newBiome: Omit<Biome, 'id' | 'createdAt' | 'updatedAt' | 'userId'> = {
            name: biomeDataPayload.name!,
            photo: biomeDataPayload.photo,
            characteristics: biomeDataPayload.characteristics!,
            buff: biomeDataPayload.buff!,
            debuff: biomeDataPayload.debuff!,
            colonizationCapacity: biomeDataPayload.colonizationCapacity!,
            degradationResistance: biomeDataPayload.degradationResistance!,
            rarity: biomeDataPayload.rarity!,
            races: [], // Will always be empty for now as per requirement
        };
        await addItem<Biome>(STORE_NAMES.BIOMES, newBiome, activeUserId);
        onGoBack(translations['biomeCreator.success.created'] || "Bioma criado com sucesso!");
      }
    } catch (err) {
      setError(`${translations['biomeCreator.error.saveFailed'] || "Falha ao salvar bioma:"} ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  const attemptGoBack = () => {
    const currentFormState = {name: formData.name, characteristics: formData.characteristics, buff: formData.buff, debuff: formData.debuff, photo: formData.photo};
    const initialDataForComparison = {name: '', characteristics: '', buff: 0, debuff: 0, photo: undefined};
    const hasChanges = JSON.stringify(currentFormState) !== JSON.stringify(initialDataForComparison) && editingBiomeId === null;

    if(hasChanges){
        setShowCancelConfirmModal(true);
    } else {
        onGoBack();
    }
  };


  const inputBaseClasses = `${currentThemeStyles.searchInputClasses} !py-2 !pl-3`;
  const labelBaseClasses = `block text-sm font-medium mb-1 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;
  const labelColorStyle = !currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {};

  if (isLoading && editingBiomeId === null) { 
    return (
        <div className={currentThemeStyles.cardClasses}>
            <div className={currentThemeStyles.cardTitleBarClasses}><WindowControls /><h2 className="font-bold text-sm">{translations['biomeCreator.loadingTitle'] || "Carregando Bioma..."}</h2></div>
            <div className={`p-5 sm:p-6 ${currentThemeStyles.text}`}>{translations['biomeCreator.loadingData'] || "Carregando dados do bioma..."}</div>
        </div>
    );
  }

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
            <MaterialTerrainIcon className="w-4 h-4 mr-2"/>
            {editingBiomeId ? (translations['biomeCreator.editTitle'] || "Editar Bioma") : (translations['biomeCreator.createTitle'] || "Criar Novo Bioma")}
        </h2>
        <button onClick={attemptGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
          {translations['general.cancel'] || "Cancelar"}
        </button>
      </div>
      <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar`}>
        {error && <p className="text-red-700 dark:text-red-200 text-sm mb-4 p-2 rounded-md bg-red-100 dark:bg-red-900/60 border border-red-400 dark:border-red-600">{error}</p>}
        
        {!activeUserId && !isLoading ? (
             <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" />
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para gerenciar biomas."}</p>
            </div>
        ) : (
            <>
            <div>
            <label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['biomeCreator.name.label'] || "Nome do Bioma"} <span className="text-red-500">*</span></label>
            <input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required />
            </div>

            <div>
            <label className={labelBaseClasses} style={labelColorStyle}>{translations['biomeCreator.photo.label'] || "Foto Representativa"}</label>
            <div className="flex items-center space-x-4">
                {photoPreview ? (
                <img src={photoPreview} alt={translations['biomeCreator.photo.previewAlt'] || "Prévia da foto"} className="w-24 h-24 rounded-md object-cover border" style={{borderColor: currentThemeStyles.text === 'text-black' ? 'black' : 'rgba(255,255,255,0.3)'}}/>
                ) : (
                <div className="w-24 h-24 rounded-md bg-black/10 dark:bg-white/10 flex items-center justify-center border" style={{borderColor: currentThemeStyles.text === 'text-black' ? 'black' : 'rgba(255,255,255,0.3)'}}>
                    <MaterialNaturePeopleIcon className={`w-12 h-12 opacity-50 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? {color: currentThemeStyles.text} : {}}/>
                </div>
                )}
                <label htmlFor="photo-upload" className={`${currentThemeStyles.secondaryButtonClasses} cursor-pointer inline-flex items-center`}>
                <MaterialFileUploadIcon className="w-4 h-4 mr-2" /> {translations['biomeCreator.photo.chooseFile'] || "Escolher Arquivo"}
                </label>
                <input type="file" name="photo" id="photo-upload" onChange={handlePhotoChange} accept=".png,.jpg,.jpeg,.svg" className="hidden" />
            </div>
            <p className="text-xs opacity-70 mt-1">{translations['biomeCreator.photo.hint'] || "PNG, JPG, SVG. Máx 2MB."}</p>
            </div>

            <div>
            <label htmlFor="characteristics" className={labelBaseClasses} style={labelColorStyle}>{translations['biomeCreator.characteristics.label'] || "Características"}</label>
            <textarea name="characteristics" id="characteristics" value={formData.characteristics || ''} onChange={handleInputChange} rows={4} className={inputBaseClasses} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="buff" className={labelBaseClasses} style={labelColorStyle}>{translations['biomeCreator.buff.label'] || "Buff (-10 a +10)"}</label>
                <input type="number" name="buff" id="buff" value={formData.buff ?? 0} onChange={handleInputChange} min="-10" max="10" className={inputBaseClasses} />
            </div>
            <div>
                <label htmlFor="debuff" className={labelBaseClasses} style={labelColorStyle}>{translations['biomeCreator.debuff.label'] || "Debuff (-10 a +10)"}</label>
                <input type="number" name="debuff" id="debuff" value={formData.debuff ?? 0} onChange={handleInputChange} min="-10" max="10" className={inputBaseClasses} />
            </div>
            </div>
            
            <div>
                <label htmlFor="races" className={labelBaseClasses} style={labelColorStyle}>{translations['biomeCreator.races.label'] || "Raças que Vivem Nele"}</label>
                <select name="races" id="races" value="" disabled className={`${inputBaseClasses} opacity-50 cursor-not-allowed`}>
                    <option value="">{translations['biomeCreator.races.placeholderFuture'] || "Nenhuma raça vinculada (Integração futura)"}</option>
                </select>
            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="colonizationCapacity" className={labelBaseClasses} style={labelColorStyle}>{translations['biomeCreator.colonizationCapacity.label'] || "Capacidade Colonizacional (-10 a +10)"}</label>
                <input type="number" name="colonizationCapacity" id="colonizationCapacity" value={formData.colonizationCapacity ?? 0} onChange={handleInputChange} min="-10" max="10" className={inputBaseClasses} />
            </div>
            <div>
                <label htmlFor="degradationResistance" className={labelBaseClasses} style={labelColorStyle}>{translations['biomeCreator.degradationResistance.label'] || "Resistência à Degradação"}</label>
                <select name="degradationResistance" id="degradationResistance" value={formData.degradationResistance || 'Média'} onChange={handleInputChange} className={inputBaseClasses}>
                {DEGRADATION_RESISTANCE_LEVELS.map(level => <option key={level} value={level}>{translations[`biomeCreator.degradationResistance.${level.toLowerCase().replace(/\s+/g, '')}`] || level}</option>)}
                </select>
            </div>
            </div>

            <div>
            <label htmlFor="rarity" className={labelBaseClasses} style={labelColorStyle}>{translations['biomeCreator.rarity.label'] || "Raridade"}</label>
            <select name="rarity" id="rarity" value={formData.rarity || 'Comum'} onChange={handleInputChange} className={inputBaseClasses}>
                {BIOME_RARITIES.map(rarity => <option key={rarity} value={rarity}>{translations[`biomeCreator.rarity.${rarity.toLowerCase().replace(/\s+/g, '')}`] || rarity}</option>)}
            </select>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}>
            <button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>
                {translations['general.cancel'] || "Cancelar"}
            </button>
            <button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isLoading}>
                {isLoading ? (translations['biomeCreator.savingButton'] || 'Salvando...') : (editingBiomeId ? (translations['biomeCreator.updateButton'] || 'Atualizar Bioma') : (translations['biomeCreator.addButton'] || 'Adicionar Bioma'))}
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

export default BiomeCreator;