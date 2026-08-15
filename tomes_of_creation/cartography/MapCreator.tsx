

// tomes_of_creation/cartography/MapCreator.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { MapItem, World, Translations } from '../../types';
import { addItem, getItemById, updateItem, getAllItems, STORE_NAMES } from '../../utils/db';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialMapIcon, MaterialFileUploadIcon, MaterialInfoIcon } from '../../components/shared/MaterialIcons';
import ConfirmationModal from '../../components/shared/ConfirmationModal';

interface MapCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingMapId?: number | null;
}

const initialFormState: Partial<MapItem> = {
  name: '',
  description: '',
  mapData: '',
  mapDataType: '',
  worldId: undefined,
};

const MapCreator: React.FC<MapCreatorProps> = ({
  currentThemeStyles, translations, onGoBack, activeUserId, editingMapId,
}) => {
  const [formData, setFormData] = useState<Partial<MapItem>>(initialFormState);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [worlds, setWorlds] = useState<World[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<MapItem> | null>(null);

  useEffect(() => {
    if (activeUserId) {
      getAllItems<World>(STORE_NAMES.WORLDS, activeUserId).then(setWorlds);
    }

    if (editingMapId && activeUserId) {
      setIsLoading(true);
      getItemById<MapItem>(STORE_NAMES.MAPS, editingMapId)
        .then(map => {
          if (map && map.userId === activeUserId) {
            setFormData(map);
            setInitialFormStateForEdit(map);
            if (map.mapData) setFilePreview(map.mapData);
          } else {
            setError(translations['mapCreator.error.mapNotFound'] || "Mapa não encontrado ou acesso negado.");
            setFormData(initialFormState);
            setInitialFormStateForEdit(initialFormState);
          }
        })
        .catch(err => setError(`${translations['mapCreator.error.loadFailed'] || "Erro ao carregar mapa:"} ${(err as Error).message}`))
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialFormState);
      setInitialFormStateForEdit(initialFormState);
      setFilePreview(null);
    }
  }, [editingMapId, activeUserId, translations]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const processedValue = name === 'worldId' ? (value ? parseInt(value, 10) : undefined) : value;
    setFormData(prev => ({ ...prev, [name]: processedValue }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!['image/jpeg', 'image/png', 'image/svg+xml', 'application/pdf'].includes(file.type)) {
        setError(translations['mapCreator.error.invalidFileType'] || "Tipo de arquivo inválido. Use JPG, PNG, SVG ou PDF.");
        return;
      }
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        setError(translations['mapCreator.error.fileTooLarge'] || "Arquivo muito grande. Máximo 10MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, mapData: reader.result as string, mapDataType: file.type }));
        if(file.type.startsWith('image/')) {
            setFilePreview(reader.result as string);
        } else {
            setFilePreview(null); // No preview for PDF
        }
        setError(null);
      };
      reader.onerror = () => setError(translations['mapCreator.error.fileReadFailed'] || "Erro ao ler o arquivo.");
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) { setError(translations['general.noActiveProfileToSaveError']); return; }
    if (!formData.name?.trim()) { setError(translations['mapCreator.error.nameRequired']); return; }
    if (!formData.mapData) { setError(translations['mapCreator.error.fileRequired']); return; }
    setError(null);
    setIsLoading(true);

    const payload = {
        name: formData.name.trim(),
        description: formData.description || '',
        mapData: formData.mapData,
        mapDataType: formData.mapDataType!,
        worldId: formData.worldId,
    };
    
    try {
      if (editingMapId && formData.id) {
        await updateItem<MapItem>(STORE_NAMES.MAPS, { ...(formData as MapItem), ...payload }, activeUserId);
        onGoBack(translations['mapCreator.success.updated']);
      } else {
        await addItem<MapItem>(STORE_NAMES.MAPS, payload, activeUserId);
        onGoBack(translations['mapCreator.success.created']);
      }
    } catch (err) {
      setError(`${translations['mapCreator.error.saveFailed']} ${(err as Error).message}`);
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
          <h2 className="font-bold text-sm flex items-center"><MaterialMapIcon className="w-4 h-4 mr-2"/>{editingMapId ? translations['mapCreator.title.edit'] : translations['mapCreator.title.create']}</h2>
          <button onClick={attemptGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.cancel'] || "Cancelar"}</button>
        </div>
        <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)]`}>
          {error && <p className="text-red-700 dark:text-red-200 p-2 rounded bg-red-100 dark:bg-red-900/60">{error}</p>}
          {!activeUserId ? (
            <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p>
            </div>
          ) : (
            <>
              <div><label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['mapCreator.mapName.label']}<span className="text-red-500">*</span></label><input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required /></div>
              <div><label htmlFor="worldId" className={labelBaseClasses} style={labelColorStyle}>{translations['mapCreator.world.label']}</label><select name="worldId" id="worldId" value={formData.worldId || ''} onChange={handleInputChange} className={inputBaseClasses}><option value="">{translations['mapCreator.world.noWorldOption']}</option>{worlds.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>
              <div><label htmlFor="description" className={labelBaseClasses} style={labelColorStyle}>{translations['mapCreator.description.label']}</label><textarea name="description" id="description" value={formData.description || ''} onChange={handleInputChange} rows={4} className={inputBaseClasses} /></div>
              <div><label className={labelBaseClasses} style={labelColorStyle}>{translations['mapCreator.mapFile.label']}<span className="text-red-500">*</span></label><div className="flex items-center space-x-4"><label htmlFor="map-upload" className={`${currentThemeStyles.secondaryButtonClasses} cursor-pointer inline-flex items-center`}><MaterialFileUploadIcon className="w-4 h-4 mr-2" /> {translations['worldCreator.photo.chooseFile']}</label><input type="file" name="mapData" id="map-upload" onChange={handleFileChange} accept=".png,.jpg,.jpeg,.svg,.pdf" className="hidden" />{filePreview && (<img src={filePreview} alt="Prévia do mapa" className="w-24 h-24 rounded-md object-cover border"/>)}</div></div>
              <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}><button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>{translations['general.cancel']}</button><button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isLoading}>{isLoading ? translations['general.saving'] : (editingMapId ? translations['mapCreator.updateButton'] : translations['mapCreator.addButton'])}</button></div>
            </>
          )}
        </form>
      </div>
      <ConfirmationModal isOpen={showCancelConfirmModal} title={translations['confirmationModal.unsavedChanges.title']} message={translations['confirmationModal.unsavedChanges.message']} confirmButtonText={translations['confirmationModal.unsavedChanges.confirm']} cancelButtonText={translations['confirmationModal.unsavedChanges.cancel']} onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }} onCancel={() => setShowCancelConfirmModal(false)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>
    </>
  );
};

export default MapCreator;
