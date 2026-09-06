

// tomes_of_creation/cultures/CultureCreator.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { World, Culture, Translations, CustomCulturalAttribute, CulturalCharacteristicKey } from '@/core/types';
import { useGetAllItems, useAddItem, useUpdateItem, useDeleteItem } from '@/features/app-data/crudHooks';
import { STORE_NAMES, getItemById } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialGroupsIcon, MaterialInfoIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import { ATTRIBUTE_DEFINITIONS, CULTURAL_CHARACTERISTIC_KEYS } from '@/features/tomes/cultures/constants';
import CustomAttributeModal from '@/features/tomes/cultures/CustomAttributeModal';
import CustomAttributeManager from '@/features/tomes/cultures/CustomAttributeManager';


interface UnifiedAttributeDefinition {
    key: string;
    label: string;
    gradientColors: [string, string];
    valueLabels: Record<string, string>;
}

interface CultureCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingCultureId?: number | null;
}

const AttributeSlider: React.FC<{
  definition: UnifiedAttributeDefinition;
  value: number;
  onChange: (key: string, value: number) => void;
  themeStyles: ThemeModeStyles;
}> = ({ definition, value, onChange, themeStyles }) => {
  const valueLabelText = definition.valueLabels[String(value)] || '...';
  const gradient = `linear-gradient(to right, ${definition.gradientColors[0]}, ${definition.gradientColors[1]})`;
  
  return (
    <div className="mb-3">
      <div className="flex justify-between items-baseline mb-1">
        <label className="text-sm font-semibold">{definition.label}</label>
        <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ color: themeStyles.text.startsWith('text-black') ? '#000' : '#fff', backgroundColor: `color-mix(in srgb, ${definition.gradientColors[0]} 40%, ${definition.gradientColors[1]} 60%)` }}>
          {valueLabelText}
        </span>
      </div>
      <input
        type="range" min="-3" max="3" step="1" value={value}
        onChange={(e) => onChange(definition.key, parseInt(e.target.value))}
        className="w-full h-2 rounded-lg appearance-none cursor-pointer"
        style={{ background: gradient }}
        aria-label={definition.label}
      />
    </div>
  );
};


const CultureCreator: React.FC<CultureCreatorProps> = ({
  currentThemeStyles, translations, onGoBack, activeUserId, editingCultureId,
}) => {
  
  const [formData, setFormData] = useState<Partial<Culture>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<Culture> | null>(null);
  
  // State for modals
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [isCreatorModalOpen, setIsCreatorModalOpen] = useState(false);
  const [editingAttribute, setEditingAttribute] = useState<CustomCulturalAttribute | null>(null);
  const [attributeToDelete, setAttributeToDelete] = useState<CustomCulturalAttribute | null>(null);

  // Hooks for DB operations
  const { data: worlds, isLoading: isLoadingWorlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const { data: customAttributes, isLoading: isLoadingCustomAttrs, refresh: refreshCustomAttributes } = useGetAllItems<CustomCulturalAttribute>(STORE_NAMES.CUSTOM_CULTURAL_ATTRIBUTES, activeUserId);
  const [addCulture, { isLoading: isAddingCulture }] = useAddItem<Culture>(STORE_NAMES.CULTURES);
  const [updateCulture, { isLoading: isUpdatingCulture }] = useUpdateItem<Culture>(STORE_NAMES.CULTURES);
  const [addCustomAttribute, { isLoading: isAddingAttr }] = useAddItem<CustomCulturalAttribute>(STORE_NAMES.CUSTOM_CULTURAL_ATTRIBUTES);
  const [updateCustomAttribute, { isLoading: isUpdatingAttr }] = useUpdateItem<CustomCulturalAttribute>(STORE_NAMES.CUSTOM_CULTURAL_ATTRIBUTES);
  const { performDelete: deleteCustomAttributeDB, isLoading: isDeletingAttr } = useDeleteItem(STORE_NAMES.CUSTOM_CULTURAL_ATTRIBUTES);


  const combinedAttributeDefinitions = useMemo((): UnifiedAttributeDefinition[] => {
    const predefined: UnifiedAttributeDefinition[] = ATTRIBUTE_DEFINITIONS.map(def => ({
      key: def.key,
      label: translations[`culture.attribute.${def.key}.label`] || def.key,
      gradientColors: def.gradientColors,
      valueLabels: {
        '-3': translations[`culture.attribute.${def.key}.value-3`] || '-3',
        '-2': translations[`culture.attribute.${def.key}.value-2`] || '-2',
        '-1': translations[`culture.attribute.${def.key}.value-1`] || '-1',
        '0': translations[`culture.attribute.${def.key}.value0`] || '0',
        '1': translations[`culture.attribute.${def.key}.value1`] || '1',
        '2': translations[`culture.attribute.${def.key}.value2`] || '2',
        '3': translations[`culture.attribute.${def.key}.value3`] || '3',
      }
    }));
    
    const custom: UnifiedAttributeDefinition[] = (customAttributes || []).map(attr => ({
        key: String(attr.id), // Use the DB id as the key
        label: attr.name,
        gradientColors: [attr.gradientStartColor, attr.gradientEndColor],
        valueLabels: attr.labels
    }));
    
    return [...predefined, ...custom];
  }, [customAttributes, translations]);
  
  const initialAttributes = useMemo(() => {
    return combinedAttributeDefinitions.reduce((acc, attr) => {
        acc[attr.key] = 0;
        return acc;
    }, {} as Record<string, number>);
  }, [combinedAttributeDefinitions]);

  useEffect(() => {
    const initialFormState: Partial<Culture> = {
      name: '',
      summary: '',
      worldId: undefined,
      attributes: initialAttributes,
      characteristics: {},
    };
    if (editingCultureId && activeUserId) {
      setIsLoading(true);
      getItemById<Culture>(STORE_NAMES.CULTURES, editingCultureId)
        .then(culture => {
          if (culture && culture.userId === activeUserId) {
            const mergedAttributes = { ...initialAttributes, ...(culture.attributes || {}) };
            setFormData({...culture, attributes: mergedAttributes});
            setInitialFormStateForEdit({...culture, attributes: mergedAttributes});
          } else { 
             setError(translations['cultureCreator.error.cultureNotFound']);
             setFormData(initialFormState);
             setInitialFormStateForEdit(initialFormState);
          }
        })
        .catch(err => setError(`${translations['cultureCreator.error.loadFailed']} ${(err as Error).message}`))
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialFormState);
      setInitialFormStateForEdit(initialFormState);
    }
  }, [editingCultureId, activeUserId, translations, initialAttributes]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const processedValue = name === 'worldId' ? (value ? parseInt(value, 10) : undefined) : value;
    setFormData(prev => ({ ...prev, [name]: processedValue }));
  };

  const handleCharacteristicChange = (key: CulturalCharacteristicKey, value: string) => {
    setFormData(prev => ({...prev, characteristics: {...(prev.characteristics || {}), [key]: value}}));
  };
  
  const handleAttributeChange = (key: string, value: number) => {
    setFormData(prev => ({...prev, attributes: {...(prev.attributes || initialAttributes), [key]: value}}));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) {
      setError(translations['general.noActiveProfileToSaveError']); return;
    }
    if (!formData.name?.trim()) {
      setError(translations['cultureCreator.error.nameRequired']); return;
    }
    setError(null);
    
    const payload = {
        name: formData.name.trim(),
        summary: formData.summary || '',
        worldId: formData.worldId,
        attributes: formData.attributes || {},
        characteristics: formData.characteristics || {},
        photo: formData.photo,
    };

    try {
      if (editingCultureId && formData.id) {
        await updateCulture({ item: { ...(formData as Culture), ...payload }, activeUserId });
        onGoBack(translations['cultureCreator.success.updated']);
      } else {
        await addCulture({ data: payload, activeUserId });
        onGoBack(translations['cultureCreator.success.created']);
      }
    } catch (err) {
      setError(`${translations['cultureCreator.error.saveFailed']} ${(err as Error).message}`);
    }
  };

  const handleSaveCustomAttribute = async (attributeData: Omit<CustomCulturalAttribute, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    if (!activeUserId) throw new Error("No active user");
    if (editingAttribute?.id) {
        await updateCustomAttribute({ item: { ...editingAttribute, ...attributeData }, activeUserId });
    } else {
        await addCustomAttribute({ data: attributeData, activeUserId });
    }
    await refreshCustomAttributes();
  };
  
  const handleDeleteCustomAttribute = (attr: CustomCulturalAttribute) => {
    if (attr.id) {
        setAttributeToDelete(attr);
    }
  };

  const confirmDeleteAttribute = async () => {
    if (attributeToDelete?.id) {
        await deleteCustomAttributeDB(attributeToDelete.id);
        setAttributeToDelete(null);
        await refreshCustomAttributes();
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
          <h2 className="font-bold text-sm flex items-center"><MaterialGroupsIcon className="w-4 h-4 mr-2"/>{editingCultureId ? translations['cultureCreator.editTitle'] : translations['cultureCreator.createTitle']}</h2>
          <button onClick={attemptGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.cancel'] || "Cancelar"}</button>
        </div>
        <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar`}>
          {error && <p className="text-red-700 dark:text-red-200 text-sm p-2 rounded bg-red-100 dark:bg-red-900/50">{error}</p>}
          {!activeUserId && !isLoading ? ( <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`}><MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p></div>) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['cultureCreator.name.label']}<span className="text-red-500">*</span></label><input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required /></div>
                <div><label htmlFor="worldId" className={labelBaseClasses} style={labelColorStyle}>{translations['glossaryCreator.associatedWorld.label']}</label><select name="worldId" id="worldId" value={formData.worldId || ''} onChange={handleInputChange} className={inputBaseClasses} disabled={isLoadingWorlds}><option value="">{translations['glossaryCreator.associatedWorld.selectPlaceholder']}</option>{worlds.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>
              </div>
              <div><label htmlFor="summary" className={labelBaseClasses} style={labelColorStyle}>{translations['cultureCreator.description.label']}</label><textarea name="summary" id="summary" value={formData.summary || ''} onChange={handleInputChange} rows={4} className={inputBaseClasses} /></div>

              <details open className="space-y-2">
                <summary className="font-semibold text-lg cursor-pointer flex justify-between items-center">
                  <span>{translations['cultureCreator.attributes.title']}</span>
                  <div className="flex space-x-2">
                      <button type="button" onClick={() => { setEditingAttribute(null); setIsCreatorModalOpen(true); }} className={`${currentThemeStyles.secondaryButtonClasses} !text-xs !py-1`}>{translations['cultureCreator.addAttribute']}</button>
                      <button type="button" onClick={() => setIsManagerOpen(true)} className={`${currentThemeStyles.secondaryButtonClasses} !text-xs !py-1`}>{translations['cultureCreator.manageAttributes']}</button>
                  </div>
                </summary>
                <div className={`${currentThemeStyles.dashboardSectionClasses} p-4`}>
                    {combinedAttributeDefinitions.map(def => (<AttributeSlider key={def.key} definition={def} value={formData.attributes?.[def.key] ?? 0} onChange={handleAttributeChange} themeStyles={currentThemeStyles}/>))}
                </div>
              </details>

              <details className="space-y-2"><summary className="font-semibold text-lg cursor-pointer">{translations['cultureCreator.characteristics.title']}</summary><div className={`${currentThemeStyles.dashboardSectionClasses} p-4`}><p className="text-xs opacity-70 mb-4">{translations['cultureCreator.characteristics.description']}</p><div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">{CULTURAL_CHARACTERISTIC_KEYS.map(key => (<div key={key}><label htmlFor={key} className="block text-xs font-medium mb-1" style={labelColorStyle}>{translations[`culture.characteristic.${key}`] || key}</label><input type="text" id={key} name={key} value={formData.characteristics?.[key] || ''} onChange={(e) => handleCharacteristicChange(key, e.target.value)} className={inputBaseClasses}/></div>))}</div></div></details>
              
              <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}><button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>{translations['general.cancel']}</button><button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isAddingCulture || isUpdatingCulture || isLoading}>{isAddingCulture || isUpdatingCulture || isLoading ? translations['general.saving'] : (editingCultureId ? translations['cultureCreator.updateButton'] : translations['cultureCreator.saveButton'])}</button></div>
            </>
          )}
        </form>
      </div>
      <CustomAttributeManager isOpen={isManagerOpen} onClose={() => setIsManagerOpen(false)} onEdit={(attr) => { setEditingAttribute(attr); setIsCreatorModalOpen(true); setIsManagerOpen(false); }} onDelete={handleDeleteCustomAttribute} themeStyles={currentThemeStyles} translations={translations} customAttributes={customAttributes} isLoading={isLoadingCustomAttrs}/>
      <CustomAttributeModal isOpen={isCreatorModalOpen} onClose={() => { setIsCreatorModalOpen(false); setEditingAttribute(null); }} onSave={handleSaveCustomAttribute} themeStyles={currentThemeStyles} translations={translations} initialData={editingAttribute}/>
      {attributeToDelete && <ConfirmationModal isOpen={true} title={translations['customAttributeManager.deleteConfirm.title']} message={translations['customAttributeManager.deleteConfirm.message']?.replace('{name}', attributeToDelete.name) || `Deseja excluir "${attributeToDelete.name}"?`} confirmButtonText={translations['general.delete']} cancelButtonText={translations['general.cancel']} onConfirm={confirmDeleteAttribute} onCancel={() => setAttributeToDelete(null)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction/>}
      <ConfirmationModal isOpen={showCancelConfirmModal} title={translations['confirmationModal.unsavedChanges.title']} message={translations['confirmationModal.unsavedChanges.message']} confirmButtonText={translations['confirmationModal.unsavedChanges.confirm']} cancelButtonText={translations['confirmationModal.unsavedChanges.cancel']} onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }} onCancel={() => setShowCancelConfirmModal(false)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>
    </>
  );
};

export default CultureCreator;
