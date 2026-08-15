// tomes_of_creation/herbario/HerbariumCreator.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Herbarium, World, Translations } from '../../types';
import { useGetAllItems, useAddItem, useUpdateItem } from '../../app_data/crudHooks';
import { STORE_NAMES, getItemById } from '../../utils/db';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialGrassIcon, MaterialInfoIcon } from '../../components/shared/MaterialIcons';
import ConfirmationModal from '../../components/shared/ConfirmationModal';

interface HerbariumCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingHerbariumId?: number | null;
  setEditingHerbariumId: (id: number | null) => void;
}

const initialFormState: Partial<Herbarium> = {
  name: '',
  description: '',
  worldId: undefined,
};

const HerbariumCreator: React.FC<HerbariumCreatorProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  activeUserId,
  editingHerbariumId,
  setEditingHerbariumId
}) => {
  const [formData, setFormData] = useState<Partial<Herbarium>>(initialFormState);
  const { data: worlds, isLoading: isLoadingWorlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const [addHerbarium, { isLoading: isAdding }] = useAddItem<Herbarium>(STORE_NAMES.HERBARIA);
  const [updateHerbarium, { isLoading: isUpdating }] = useUpdateItem<Herbarium>(STORE_NAMES.HERBARIA);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<Herbarium> | null>(null);

  useEffect(() => {
    if (editingHerbariumId && activeUserId) {
      getItemById<Herbarium>(STORE_NAMES.HERBARIA, editingHerbariumId).then(data => {
        if (data && data.userId === activeUserId) {
          setFormData(data);
          setInitialFormStateForEdit(data);
        } else {
          setError(translations['herbario.herbariumCreator.error.notFound'] || 'Herbário não encontrado.');
        }
      });
    } else {
      setFormData(initialFormState);
      setInitialFormStateForEdit(initialFormState);
    }
  }, [editingHerbariumId, activeUserId, translations]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const processedValue = name === 'worldId' ? (value ? parseInt(value, 10) : undefined) : value;
    setFormData(prev => ({ ...prev, [name]: processedValue }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) { setError(translations['general.noActiveProfileToSaveError']); return; }
    if (!formData.name?.trim()) { setError(translations['herbario.herbariumCreator.error.nameRequired']); return; }
    
    setError(null);
    const payload = {
      name: formData.name.trim(),
      description: formData.description || '',
      worldId: formData.worldId,
    };

    try {
      if (editingHerbariumId && formData.id) {
        await updateHerbarium({ item: { ...(formData as Herbarium), ...payload }, activeUserId });
        onGoBack(translations['herbario.herbariumCreator.success.updated']);
      } else {
        await addHerbarium({ data: payload, activeUserId });
        onGoBack(translations['herbario.herbariumCreator.success.created']);
      }
    } catch (err) {
      setError((err as Error).message);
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
            <MaterialGrassIcon className="w-4 h-4 mr-2" />
            {editingHerbariumId ? translations['herbario.herbariumCreator.editTitle'] : translations['herbario.herbariumCreator.title']}
          </h2>
          <button onClick={attemptGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
            {translations['general.cancel']}
          </button>
        </div>
        <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4`}>
          {error && <p className="text-red-500">{error}</p>}
          {!activeUserId ? (
            <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`}><MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p></div>
          ) : (
            <>
              <div>
                <label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['herbario.herbariumCreator.name.label']}<span className="text-red-500">*</span></label>
                <input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required />
              </div>
              <div>
                <label htmlFor="description" className={labelBaseClasses} style={labelColorStyle}>{translations['herbario.herbariumCreator.description.label']}</label>
                <textarea name="description" id="description" value={formData.description || ''} onChange={handleInputChange} rows={4} className={inputBaseClasses} />
              </div>
              <div>
                <label htmlFor="worldId" className={labelBaseClasses} style={labelColorStyle}>{translations['herbario.herbariumCreator.world.label']}</label>
                <select name="worldId" id="worldId" value={formData.worldId || ''} onChange={handleInputChange} className={inputBaseClasses} disabled={isLoadingWorlds}>
                  <option value="">{translations['herbario.plantCreator.world.noWorld']}</option>
                  {worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t" style={{ borderColor: 'currentColor' }}>
                <button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>{translations['general.cancel']}</button>
                <button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isAdding || isUpdating}>{isAdding || isUpdating ? translations['general.saving'] : translations['general.save']}</button>
              </div>
            </>
          )}
        </form>
      </div>
      <ConfirmationModal isOpen={showCancelConfirmModal} title={translations['confirmationModal.unsavedChanges.title']} message={translations['confirmationModal.unsavedChanges.message']} confirmButtonText={translations['confirmationModal.unsavedChanges.confirm']} cancelButtonText={translations['confirmationModal.unsavedChanges.cancel']} onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }} onCancel={() => setShowCancelConfirmModal(false)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>
    </>
  );
};

export default HerbariumCreator;
