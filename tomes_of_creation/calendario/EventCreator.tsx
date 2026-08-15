

// tomes_of_creation/calendario/EventCreator.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Event, World, Calendar, Translations } from '../../types';
import { useGetAllItems } from '../../app_data/crudHooks';
import { STORE_NAMES, getItemById, addItem, updateItem } from '../../utils/db';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialEventIcon, MaterialInfoIcon } from '../../components/shared/MaterialIcons';
import ConfirmationModal from '../../components/shared/ConfirmationModal';

interface EventCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingEventId?: number | null;
}

const initialFormState: Partial<Event> = {
  name: '',
  description: '',
  occurrenceDescription: '',
  dateString: '',
  worldId: undefined,
  associatedCalendarId: undefined,
};

const EventCreator: React.FC<EventCreatorProps> = ({
  currentThemeStyles, translations, onGoBack, activeUserId, editingEventId
}) => {
  const [formData, setFormData] = useState<Partial<Event>>(initialFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<Event> | null>(null);

  const { data: worlds, isLoading: isLoadingWorlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const { data: calendars, isLoading: isLoadingCalendars } = useGetAllItems<Calendar>(STORE_NAMES.CALENDARS, activeUserId);

  useEffect(() => {
    if (editingEventId && activeUserId) {
      setIsLoading(true);
      getItemById<Event>(STORE_NAMES.EVENTS, editingEventId)
        .then(event => {
          if (event && event.userId === activeUserId) {
            setFormData(event);
            setInitialFormStateForEdit(event);
          } else {
            setError(translations['eventCreator.error.notFound']);
            setFormData(initialFormState);
          }
        })
        .catch(err => setError((err as Error).message))
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialFormState);
      setInitialFormStateForEdit(initialFormState);
    }
  }, [editingEventId, activeUserId, translations]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: (name === 'worldId' || name === 'associatedCalendarId') ? (value ? parseInt(value) : undefined) : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) { setError(translations['general.noActiveProfileToSaveError']); return; }
    if (!formData.name?.trim()) { setError(translations['eventCreator.error.nameRequired']); return; }
    setError(null);
    setIsLoading(true);
    
    const payload = {
        name: formData.name!.trim(),
        description: formData.description || '',
        occurrenceDescription: formData.occurrenceDescription || '',
        dateString: formData.dateString,
        worldId: formData.worldId,
        associatedCalendarId: formData.associatedCalendarId,
    };
    
    try {
      if (editingEventId && formData.id) {
        await updateItem<Event>(STORE_NAMES.EVENTS, { ...formData, ...payload } as Event, activeUserId);
        onGoBack(translations['eventCreator.success.updated']);
      } else {
        await addItem<Event>(STORE_NAMES.EVENTS, payload, activeUserId);
        onGoBack(translations['eventCreator.success.created']);
      }
    } catch (err) {
      setError((err as Error).message);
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
          <h2 className="font-bold text-sm flex items-center"><MaterialEventIcon className="w-4 h-4 mr-2"/>{editingEventId ? translations['eventCreator.title.edit'] : translations['eventCreator.title.create']}</h2>
          <button onClick={attemptGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.cancel']}</button>
        </div>
        <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4`}>
          {error && <p className="text-red-500">{error}</p>}
           {!activeUserId ? ( 
            <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" />
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para continuar."}</p>
            </div>
           ) : (
          <>
            <div><label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['eventCreator.name.label']}<span className="text-red-500">*</span></label><input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required /></div>
            <div><label htmlFor="description" className={labelBaseClasses} style={labelColorStyle}>{translations['eventCreator.description.label']}</label><textarea name="description" id="description" value={formData.description || ''} onChange={handleInputChange} rows={4} className={inputBaseClasses} /></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label htmlFor="occurrenceDescription" className={labelBaseClasses} style={labelColorStyle}>{translations['eventCreator.occurrenceDescription.label']}</label><input type="text" name="occurrenceDescription" id="occurrenceDescription" value={formData.occurrenceDescription || ''} onChange={handleInputChange} className={inputBaseClasses} /></div>
              <div><label htmlFor="dateString" className={labelBaseClasses} style={labelColorStyle}>{translations['eventCreator.date.label']}</label><input type="text" name="dateString" id="dateString" value={formData.dateString || ''} onChange={handleInputChange} className={inputBaseClasses} placeholder={translations['eventCreator.date.placeholder']} /></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label htmlFor="worldId" className={labelBaseClasses} style={labelColorStyle}>{translations['eventCreator.world.label']}</label><select name="worldId" id="worldId" value={formData.worldId || ''} onChange={handleInputChange} className={inputBaseClasses} disabled={isLoadingWorlds}><option value="">{translations['general.selectOption']}</option>{worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>
              <div><label htmlFor="associatedCalendarId" className={labelBaseClasses} style={labelColorStyle}>{translations['eventCreator.calendar.label']}</label><select name="associatedCalendarId" id="associatedCalendarId" value={formData.associatedCalendarId || ''} onChange={handleInputChange} className={inputBaseClasses} disabled={isLoadingCalendars}><option value="">{translations['general.selectOption']}</option>{calendars?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}><button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>{translations['general.cancel']}</button><button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isLoading}>{isLoading ? translations['general.saving'] : translations['general.save']}</button></div>
          </>
          )}
        </form>
      </div>
      <ConfirmationModal isOpen={showCancelConfirmModal} title={translations['confirmationModal.unsavedChanges.title']} message={translations['confirmationModal.unsavedChanges.message']} confirmButtonText={translations['confirmationModal.unsavedChanges.confirm']} cancelButtonText={translations['confirmationModal.unsavedChanges.cancel']} onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }} onCancel={() => setShowCancelConfirmModal(false)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>
    </>
  );
};

export default EventCreator;
