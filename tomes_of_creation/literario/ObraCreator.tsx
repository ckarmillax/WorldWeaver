// tomes_of_creation/literario/ObraCreator.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Obra, World, Translations } from '../../types';
import { useGetAllItems, useAddItem, useUpdateItem } from '../../app_data/crudHooks';
import { STORE_NAMES, getItemById } from '../../utils/db';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialHistoryEduIcon, MaterialInfoIcon, MaterialCloseIcon } from '../../components/shared/MaterialIcons';
import ConfirmationModal from '../../components/shared/ConfirmationModal';

interface ObraCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingObraId?: number | null;
}

const obraTypes = ['poema', 'conto', 'crônica', 'épico', 'romance', 'biografia'];
const literaryGenres = ['Fantasia', 'Ficção Científica', 'Horror', 'Mistério', 'Suspense', 'Aventura', 'Drama', 'Comédia', 'Sátira', 'Tragédia'];

const ObraCreator: React.FC<ObraCreatorProps> = ({
  currentThemeStyles, translations, onGoBack, activeUserId, editingObraId,
}) => {
  const [formData, setFormData] = useState<Partial<Obra>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<Obra> | null>(null);
  const [isPagesModalOpen, setIsPagesModalOpen] = useState(false);
  const [tempPagesContent, setTempPagesContent] = useState('');

  const { data: worlds, isLoading: isLoadingWorlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const [addObra, { isLoading: isAdding }] = useAddItem<Obra>(STORE_NAMES.LITERARY_WORKS);
  const [updateObra, { isLoading: isUpdating }] = useUpdateItem<Obra>(STORE_NAMES.LITERARY_WORKS);

  const initialAttributes = useMemo(() => ({
    name: '', type: 'conto', genre: 'Fantasia', isCustomGenre: false, description: '', worldId: undefined, pages: '',
  }), []);

  useEffect(() => {
    if (editingObraId && activeUserId) {
      setIsLoading(true);
      getItemById<Obra>(STORE_NAMES.LITERARY_WORKS, editingObraId)
        .then(data => {
          if (data && data.userId === activeUserId) {
            setFormData(data);
            setInitialFormStateForEdit(data);
          } else {
            setError('Obra não encontrada ou acesso negado.');
            setFormData(initialAttributes);
          }
        })
        .catch(err => setError((err as Error).message))
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialAttributes);
      setInitialFormStateForEdit(initialAttributes);
    }
  }, [editingObraId, activeUserId, initialAttributes]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setFormData(prev => ({...prev, [name]: checked, genre: checked ? '' : 'Fantasia' }));
    } else {
        const processedValue = name === 'worldId' ? (value ? parseInt(value) : undefined) : value;
        setFormData(prev => ({ ...prev, [name]: processedValue }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) { setError(translations['general.noActiveProfileToSaveError']); return; }
    if (!formData.name?.trim()) { setError(translations['obraCreator.error.nameRequired']); return; }
    
    setError(null);
    const payload = {
        name: formData.name.trim(),
        type: formData.type || 'conto',
        genre: formData.genre || '',
        isCustomGenre: formData.isCustomGenre || false,
        description: formData.description || '',
        worldId: formData.worldId,
        pages: formData.pages || '',
    };

    try {
      if (editingObraId && formData.id) {
        await updateObra({ item: { ...(formData as Obra), ...payload }, activeUserId });
        onGoBack(translations['obraCreator.success.updated']);
      } else {
        await addObra({ data: payload, activeUserId });
        onGoBack(translations['obraCreator.success.created']);
      }
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const attemptGoBack = () => {
    if (JSON.stringify(formData) !== JSON.stringify(initialFormStateForEdit)) {
      setShowCancelConfirmModal(true);
    } else {
      onGoBack();
    }
  };

  const handleOpenPagesModal = () => {
    setTempPagesContent(formData.pages || '');
    setIsPagesModalOpen(true);
  };
  
  const handleSavePages = () => {
    setFormData(prev => ({ ...prev, pages: tempPagesContent }));
    setIsPagesModalOpen(false);
  };

  const handleRemoveContent = () => {
    setFormData(prev => ({...prev, pages: ''}));
  };

  const inputBaseClasses = `${currentThemeStyles.searchInputClasses} !py-2 !pl-3`;
  const labelBaseClasses = `block text-sm font-medium mb-1 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;
  const labelColorStyle = !currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {};

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center"><MaterialHistoryEduIcon className="w-4 h-4 mr-2"/>{editingObraId ? translations['obraCreator.editTitle'] : translations['obraCreator.createTitle']}</h2>
          <button onClick={attemptGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.cancel']}</button>
        </div>
        <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)]`}>
          {error && <p className="text-red-500">{error}</p>}
          {!activeUserId ? ( <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`}><MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p></div>) : (
            <>
              <div><label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['obraCreator.name.label']}<span className="text-red-500">*</span></label><input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required /></div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label htmlFor="type" className={labelBaseClasses} style={labelColorStyle}>{translations['obraCreator.type.label']}</label><select name="type" id="type" value={formData.type || 'conto'} onChange={handleInputChange} className={inputBaseClasses}>{obraTypes.map(t => <option key={t} value={t}>{translations[`obraCreator.type.${t.replace('ô','o')}`] || t}</option>)}</select></div>
                <div><label htmlFor="genre" className={labelBaseClasses} style={labelColorStyle}>{translations['obraCreator.genre.label']}</label>
                  {formData.isCustomGenre ? (
                     <input type="text" name="genre" id="genre" value={formData.genre || ''} onChange={handleInputChange} className={inputBaseClasses} placeholder={translations['obraCreator.genre.customPlaceholder']}/>
                  ) : (
                    <select name="genre" id="genre" value={formData.genre || 'Fantasia'} onChange={handleInputChange} className={inputBaseClasses}>{literaryGenres.map(g => <option key={g} value={g}>{g}</option>)}</select>
                  )}
                  <label className="flex items-center space-x-2 mt-1"><input type="checkbox" name="isCustomGenre" checked={!!formData.isCustomGenre} onChange={handleInputChange} className="form-checkbox"/><span className="text-xs">{translations['obraCreator.genre.unlisted']}</span></label>
                </div>
              </div>

              <div><label htmlFor="worldId" className={labelBaseClasses} style={labelColorStyle}>{translations['obraCreator.world.label']}</label><select name="worldId" id="worldId" value={formData.worldId || ''} onChange={handleInputChange} className={inputBaseClasses} disabled={isLoadingWorlds}><option value="">{translations['obraCreator.world.noWorld']}</option>{worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>
              <div><label htmlFor="description" className={labelBaseClasses} style={labelColorStyle}>{translations['obraCreator.description.label']}</label><textarea name="description" id="description" value={formData.description || ''} onChange={handleInputChange} rows={3} className={inputBaseClasses} /></div>

              <div><label className={labelBaseClasses} style={labelColorStyle}>{translations['obraCreator.pages.label']}</label>
                  <button type="button" onClick={handleOpenPagesModal} className={`${currentThemeStyles.secondaryButtonClasses} w-full`}>{translations['obraCreator.pages.editButton']}</button>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}><button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>{translations['general.cancel']}</button><button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isAdding || isUpdating}>{isAdding || isUpdating ? translations['general.saving'] : translations['general.save']}</button></div>
            </>
          )}
        </form>
      </div>

      {isPagesModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-[120]" onClick={() => setIsPagesModalOpen(false)}>
          <div className={`${currentThemeStyles.cardClasses} w-full max-w-2xl max-h-[90vh] flex flex-col`} onClick={e => e.stopPropagation()}>
            <div className={currentThemeStyles.cardTitleBarClasses}><h3 className="font-bold">{translations['obraCreator.pagesModal.title']}</h3><button type="button" onClick={() => setIsPagesModalOpen(false)} className={`${currentThemeStyles.secondaryButtonClasses} !p-1`}><MaterialCloseIcon /></button></div>
            <div className="p-4 flex-grow min-h-0"><textarea value={tempPagesContent} onChange={e => setTempPagesContent(e.target.value)} className={`${inputBaseClasses} w-full h-full resize-none`} /></div>
            <div className="p-3 flex justify-end space-x-2 border-t" style={{borderColor: 'currentColor'}}><button type="button" onClick={() => setIsPagesModalOpen(false)} className={currentThemeStyles.secondaryButtonClasses}>{translations['general.cancel']}</button><button type="button" onClick={handleSavePages} className={currentThemeStyles.primaryButtonClasses}>{translations['general.save']}</button></div>
          </div>
        </div>
      )}

      <ConfirmationModal isOpen={showCancelConfirmModal} title={translations['confirmationModal.unsavedChanges.title']} message={translations['confirmationModal.unsavedChanges.message']} confirmButtonText={translations['confirmationModal.unsavedChanges.confirm']} cancelButtonText={translations['confirmationModal.unsavedChanges.cancel']} onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }} onCancel={() => setShowCancelConfirmModal(false)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>
    </>
  );
};

export default ObraCreator;
