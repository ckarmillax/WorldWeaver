// tomes_of_creation/herbario/PlantCreator.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Plant, World, Translations, Herbarium, PlantType } from '@/core/types';
import { addItem, getItemById, updateItem, STORE_NAMES } from '@/core/utils/db';
import { useGetAllItems } from '@/features/app-data/crudHooks';
import { Concoction } from '@/features/tomes/apoteca/types';
import { normalizeLinkRef, linkKey } from '@/features/tomes/shared/linkRefs';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialFileUploadIcon, MaterialSpaIcon, MaterialInfoIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';


interface PlantCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingPlantId?: number | null;
}

const PLANT_TYPES: PlantType[] = ['Planta', 'Fungo', 'Alga'];

const initialFormState: Partial<Plant> = {
  name: '',
  type: 'Planta',
  photo: undefined,
  characteristics: '',
  worldId: undefined,
  herbariumId: undefined,
  isPoisonous: false,
  poisonLink: undefined,
  hasMedicinalProperties: false,
  potionLink: undefined,
};

const PlantCreator: React.FC<PlantCreatorProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  activeUserId,
  editingPlantId,
}) => {
  const [formData, setFormData] = useState<Partial<Plant>>(initialFormState);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<Plant> | null>(null);

  const { data: worlds, isLoading: isLoadingWorlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const { data: herbaria, isLoading: isLoadingHerbaria } = useGetAllItems<Herbarium>(STORE_NAMES.HERBARIA, activeUserId);
  const { data: concoctions } = useGetAllItems<Concoction>(STORE_NAMES.CONCOCTIONS, activeUserId);

  // Concoctions do Boticário que pertencem ao MESMO mundo desta planta (nada de outros mundos).
  const linkedConcoctions = useMemo(
    () => (concoctions || []).filter((c) => (formData.worldId == null || c.worldId === formData.worldId)),
    [concoctions, formData.worldId],
  );
  const poisonOptions = useMemo(() => linkedConcoctions.filter((c) => c.tipo === 'veneno'), [linkedConcoctions]);
  const potionOptions = useMemo(() => linkedConcoctions.filter((c) => ['poção', 'elixir', 'antídoto', 'tônico', 'filtro'].includes(c.tipo)), [linkedConcoctions]);


  useEffect(() => {
    if (editingPlantId && activeUserId !== null) {
      setIsLoading(true);
      setPhotoPreview(null);
      getItemById<Plant>(STORE_NAMES.PLANTS, editingPlantId)
        .then(plant => {
          if (plant && plant.userId === activeUserId) {
            const legacy = plant as unknown as Partial<Plant> & { poisonId?: number; potionId?: number };
            const migrated: Partial<Plant> = {
              ...plant,
              poisonLink: plant.poisonLink ?? (legacy.poisonId != null ? { id: legacy.poisonId, nome: "" } : undefined),
              potionLink: plant.potionLink ?? (legacy.potionId != null ? { id: legacy.potionId, nome: "" } : undefined),
            };
            setFormData(migrated);
            setInitialFormStateForEdit(migrated);
            if (plant.photo) setPhotoPreview(plant.photo);
          } else {
            setError("Planta não encontrada ou acesso negado.");
            setFormData(initialFormState);
          }
        })
        .catch(err => setError(`Erro ao carregar planta: ${(err as Error).message}`))
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialFormState);
      setInitialFormStateForEdit(initialFormState);
      setPhotoPreview(null);
    }
  }, [editingPlantId, activeUserId, translations]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
        const processedValue = (name === 'worldId' || name === 'herbariumId') ? (value ? parseInt(value, 10) : undefined) : value;
        setFormData(prev => ({ ...prev, [name]: processedValue }));
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!['image/jpeg', 'image/png', 'image/svg+xml'].includes(file.type)) {
        setError(translations['herbario.plantCreator.error.invalidPhotoType'] || "Tipo de arquivo inválido. Use JPG, PNG ou SVG.");
        return;
      }
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        setError(translations['herbario.plantCreator.error.photoTooLarge'] || "Arquivo de foto muito grande. Máximo 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo: reader.result as string }));
        setPhotoPreview(reader.result as string);
        setError(null);
      };
      reader.onerror = () => setError(translations['herbario.plantCreator.error.photoReadFailed'] || "Erro ao ler arquivo.");
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) { setError(translations['general.noActiveProfileToSaveError']); return; }
    if (!formData.name?.trim()) { setError(translations['herbario.plantCreator.error.nameRequired']); return; }
    setError(null);
    setIsLoading(true);

    const payload: Omit<Plant, 'id' | 'createdAt' | 'updatedAt' | 'userId'> = {
      name: formData.name!.trim(),
      type: formData.type || 'Planta',
      photo: formData.photo,
      characteristics: formData.characteristics || '',
      worldId: formData.worldId,
      herbariumId: formData.herbariumId,
      isPoisonous: formData.isPoisonous || false,
      poisonLink: normalizeLinkRef(formData.poisonLink),
      hasMedicinalProperties: formData.hasMedicinalProperties || false,
      potionLink: normalizeLinkRef(formData.potionLink),
    };
    
    try {
      if (editingPlantId && formData.id) {
        await updateItem<Plant>(STORE_NAMES.PLANTS, { ...(formData as Plant), ...payload }, activeUserId);
        onGoBack(translations['herbario.plantCreator.success.updated']);
      } else {
        await addItem<Plant>(STORE_NAMES.PLANTS, payload, activeUserId);
        onGoBack(translations['herbario.plantCreator.success.created']);
      }
    } catch (err) {
      setError(`${translations['herbario.plantCreator.error.saveFailed']} ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const attemptGoBack = () => {
    const hasChanges = JSON.stringify(formData) !== JSON.stringify(initialFormStateForEdit);
    if (hasChanges) setShowCancelConfirmModal(true); else onGoBack();
  };

  const inputBaseClasses = `${currentThemeStyles.searchInputClasses} !py-2 !pl-3`;
  const labelBaseClasses = `block text-sm font-medium mb-1 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;
  const labelColorStyle = !currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {};
  
  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center">
            <MaterialSpaIcon className="w-4 h-4 mr-2"/>
            {editingPlantId ? translations['herbario.plantCreator.editTitle'] : translations['herbario.plantCreator.title']}
          </h2>
          <button onClick={attemptGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
            {translations['general.cancel']}
          </button>
        </div>
        <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar`}>
          {error && <p className="text-red-700 dark:text-red-200 text-sm p-2 rounded bg-red-100 dark:bg-red-900/60">{error}</p>}
          {!activeUserId ? (
            <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p>
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['herbario.plantCreator.name.label']} <span className="text-red-500">*</span></label>
                <input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required />
              </div>
              
              <div>
                <label className={labelBaseClasses} style={labelColorStyle}>{translations['herbario.plantCreator.photo.label']}</label>
                <div className="flex items-center space-x-4">
                  {photoPreview ? <img src={photoPreview} alt={translations['herbario.plantCreator.photo.previewAlt']} className="w-24 h-24 rounded-md object-cover border"/> : <div className="w-24 h-24 rounded-md bg-black/10 dark:bg-white/10 flex items-center justify-center border"><MaterialSpaIcon className={`w-12 h-12 opacity-50 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? {color: currentThemeStyles.text} : {}}/></div>}
                  <label htmlFor="photo-upload" className={`${currentThemeStyles.secondaryButtonClasses} cursor-pointer inline-flex items-center`}><MaterialFileUploadIcon className="w-4 h-4 mr-2" /> {translations['worldCreator.photo.chooseFile']}</label>
                  <input type="file" name="photo" id="photo-upload" onChange={handlePhotoChange} accept=".png,.jpg,.jpeg,.svg" className="hidden" />
                </div>
                <p className="text-xs opacity-70 mt-1">{translations['herbario.plantCreator.photo.hint']}</p>
              </div>

              <div>
                <label htmlFor="type" className={labelBaseClasses} style={labelColorStyle}>{translations['herbario.plantCreator.type.label'] || "Tipo"}</label>
                <select name="type" id="type" value={formData.type || 'Planta'} onChange={handleInputChange} className={inputBaseClasses}>
                  {PLANT_TYPES.map(type => (
                    <option key={type} value={type}>
                      {translations[`herbario.plantCreator.type.${type.toLowerCase()}`] || type}
                    </option>
                  ))}
                </select>
              </div>

              <div><label htmlFor="characteristics" className={labelBaseClasses} style={labelColorStyle}>{translations['herbario.plantCreator.characteristics.label']}</label><textarea name="characteristics" id="characteristics" value={formData.characteristics || ''} onChange={handleInputChange} rows={4} className={inputBaseClasses} /></div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label htmlFor="worldId" className={labelBaseClasses} style={labelColorStyle}>{translations['herbario.plantCreator.world.label']}</label><select name="worldId" id="worldId" value={formData.worldId || ''} onChange={handleInputChange} className={inputBaseClasses} disabled={isLoadingWorlds}><option value="">{translations['herbario.plantCreator.world.noWorld']}</option>{worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>
                <div><label htmlFor="herbariumId" className={labelBaseClasses} style={labelColorStyle}>{translations['herbario.plantCreator.herbarium.label']}</label><select name="herbariumId" id="herbariumId" value={formData.herbariumId || ''} onChange={handleInputChange} className={inputBaseClasses} disabled={isLoadingHerbaria}><option value="">{translations['herbario.plantCreator.world.noWorld'] || 'Nenhum'}</option>{herbaria?.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}</select></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <label className="flex items-center space-x-2 cursor-pointer">
                      <input type="checkbox" name="hasMedicinalProperties" checked={!!formData.hasMedicinalProperties} onChange={handleInputChange} className={`form-checkbox h-4 w-4 rounded focus:ring-opacity-50 ${currentThemeStyles.primaryButtonClasses.match(/focus:ring-(.+?)(?:\s|$|\[)/)?.[0] || 'focus:ring-indigo-500'}`} />
                      <span className={`${labelBaseClasses} mb-0`} style={labelColorStyle}>{translations['herbario.plantCreator.hasMedicinalProperties.label'] || 'Possui Propriedades Medicinais?'}</span>
                  </label>
                  <div>
                      <label htmlFor="potionLink" className={`${labelBaseClasses} ${!formData.hasMedicinalProperties ? 'opacity-50' : ''}`} style={labelColorStyle}>{translations['herbario.plantCreator.potion.label'] || 'Poção/Elixir Associado'}</label>
                      <select name="potionLink" id="potionLink" value={linkKey(formData.potionLink)} onChange={(e) => { const pick = potionOptions.find((c) => String(c.id) === e.target.value); setFormData(prev => ({ ...prev, potionLink: pick ? { id: pick.id!, nome: pick.name } : undefined })); }} className={`${inputBaseClasses} ${!formData.hasMedicinalProperties ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={!formData.hasMedicinalProperties}>
                          <option value="">{potionOptions.length ? (translations['herbario.plantCreator.potion.placeholder'] || 'Selecione a poção/elixir (Boticário)') : 'Sem poções no Boticário deste mundo'}</option>
                          {potionOptions.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.tipo})</option>)}
                      </select>
                  </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <label className="flex items-center space-x-2 cursor-pointer">
                      <input type="checkbox" name="isPoisonous" checked={!!formData.isPoisonous} onChange={handleInputChange} className={`form-checkbox h-4 w-4 rounded focus:ring-opacity-50 ${currentThemeStyles.primaryButtonClasses.match(/focus:ring-(.+?)(?:\s|$|\[)/)?.[0] || 'focus:ring-indigo-500'}`} />
                      <span className={`${labelBaseClasses} mb-0`} style={labelColorStyle}>{translations['herbario.plantCreator.isPoisonous.label']}</span>
                  </label>
                  <div>
                      <label htmlFor="poisonLink" className={`${labelBaseClasses} ${!formData.isPoisonous ? 'opacity-50' : ''}`} style={labelColorStyle}>{translations['herbario.plantCreator.poison.label']}</label>
                      <select name="poisonLink" id="poisonLink" value={linkKey(formData.poisonLink)} onChange={(e) => { const pick = poisonOptions.find((c) => String(c.id) === e.target.value); setFormData(prev => ({ ...prev, poisonLink: pick ? { id: pick.id!, nome: pick.name } : undefined })); }} className={`${inputBaseClasses} ${!formData.isPoisonous ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={!formData.isPoisonous}>
                          <option value="">{poisonOptions.length ? (translations['herbario.plantCreator.poison.placeholder'] || 'Selecione o veneno (Boticário)') : 'Sem venenos no Boticário deste mundo'}</option>
                          {poisonOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                  </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}>
                <button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>{translations['general.cancel']}</button>
                <button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isLoading}>{isLoading ? translations['herbario.plantCreator.savingButton'] : (editingPlantId ? translations['herbario.plantCreator.updateButton'] : translations['herbario.plantCreator.addButton'])}</button>
              </div>
            </>
          )}
        </form>
      </div>
      <ConfirmationModal isOpen={showCancelConfirmModal} title={translations['confirmationModal.unsavedChanges.title']} message={translations['confirmationModal.unsavedChanges.message']} confirmButtonText={translations['confirmationModal.unsavedChanges.confirm']} cancelButtonText={translations['confirmationModal.unsavedChanges.cancel']} onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }} onCancel={() => setShowCancelConfirmModal(false)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>
    </>
  );
};

export default PlantCreator;