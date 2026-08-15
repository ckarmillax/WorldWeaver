

// tomes_of_creation/calendario/TimeCreator.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { TimeSetting, Calendar, World, Translations } from '../../types';
import { useGetAllItems } from '../../app_data/crudHooks';
import { STORE_NAMES, getItemById, addItem, updateItem } from '../../utils/db';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialScheduleIcon, MaterialInfoIcon } from '../../components/shared/MaterialIcons';
import ConfirmationModal from '../../components/shared/ConfirmationModal';

interface TimeCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingTimeSettingId?: number | null;
}

const initialFormState: Partial<TimeSetting> = {
  name: '',
  associatedCalendarId: undefined,
  worldId: undefined,
  yearsPerEra: 1000,
  monthsPerYear: 12,
  daysPerMonth: 30,
  hoursPerDay: 24,
  minutesPerHour: 60,
  secondsPerMinute: 60,
  additionalInfo: '',
};

const TimeCreator: React.FC<TimeCreatorProps> = ({
  currentThemeStyles, translations, onGoBack, activeUserId, editingTimeSettingId
}) => {
  const [formData, setFormData] = useState<Partial<TimeSetting>>(initialFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<TimeSetting> | null>(null);
  
  const { data: worlds, isLoading: isLoadingWorlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const { data: calendars, isLoading: isLoadingCalendars } = useGetAllItems<Calendar>(STORE_NAMES.CALENDARS, activeUserId);

  useEffect(() => {
    if (editingTimeSettingId && activeUserId) {
      setIsLoading(true);
      getItemById<TimeSetting>(STORE_NAMES.TIME_SETTINGS, editingTimeSettingId)
        .then(setting => {
          if (setting && setting.userId === activeUserId) {
            setFormData(setting);
            setInitialFormStateForEdit(setting);
          } else {
            setError(translations['timeCreator.error.notFound']);
            setFormData(initialFormState);
          }
        })
        .catch(err => setError((err as Error).message))
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialFormState);
      setInitialFormStateForEdit(initialFormState);
    }
  }, [editingTimeSettingId, activeUserId, translations]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    let processedValue: any = value;

    if (name === 'associatedCalendarId' || name === 'worldId' || name === 'yearsPerEra' || name === 'monthsPerYear' || name === 'daysPerMonth' || name === 'hoursPerDay' || name === 'minutesPerHour' || name === 'secondsPerMinute') {
        processedValue = value ? parseInt(value, 10) : undefined;
    }

    if (name === 'worldId') {
      setFormData(prev => ({ ...prev, worldId: processedValue, associatedCalendarId: undefined }));
    } else {
      setFormData(prev => ({ ...prev, [name]: processedValue }));
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) { setError(translations['general.noActiveProfileToSaveError']); return; }
    if (!formData.name?.trim()) { setError(translations['timeCreator.error.nameRequired']); return; }
    if (!formData.associatedCalendarId && !formData.worldId) { setError(translations['timeCreator.error.calendarRequired']); return; }
    setError(null);
    setIsLoading(true);

    const payload: Omit<TimeSetting, 'id'|'createdAt'|'updatedAt'|'userId'> = {
        name: formData.name!.trim(),
        worldId: formData.worldId,
        associatedCalendarId: formData.associatedCalendarId,
        yearsPerEra: formData.yearsPerEra || 1000,
        monthsPerYear: formData.monthsPerYear || 12,
        daysPerMonth: formData.daysPerMonth || 30,
        hoursPerDay: formData.hoursPerDay || 24,
        minutesPerHour: formData.minutesPerHour || 60,
        secondsPerMinute: formData.secondsPerMinute || 60,
        additionalInfo: formData.additionalInfo || '',
    };
    
    try {
      if (editingTimeSettingId && formData.id) {
        await updateItem<TimeSetting>(STORE_NAMES.TIME_SETTINGS, { ...formData, ...payload } as TimeSetting, activeUserId);
        onGoBack(translations['timeCreator.success.updated']);
      } else {
        await addItem<TimeSetting>(STORE_NAMES.TIME_SETTINGS, payload, activeUserId);
        onGoBack(translations['timeCreator.success.created']);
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
  
  const filteredCalendars = useMemo(() => {
    if (!calendars) return [];
    if (!formData.worldId) return calendars.filter(c => !c.worldId);
    return calendars.filter(c => c.worldId === formData.worldId);
  }, [calendars, formData.worldId]);

  const inputBaseClasses = `${currentThemeStyles.searchInputClasses} !py-2 !pl-3`;
  const labelBaseClasses = `block text-sm font-medium mb-1 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;
  const labelColorStyle = !currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {};

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center"><MaterialScheduleIcon className="w-4 h-4 mr-2"/>{editingTimeSettingId ? translations['timeCreator.title.edit'] : translations['timeCreator.title.create']}</h2>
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
            <div><label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['timeCreator.name.label']}<span className="text-red-500">*</span></label><input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required /></div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="worldId" className={labelBaseClasses} style={labelColorStyle}>{translations['timeCreator.world.label']}</label>
                <select name="worldId" id="worldId" value={formData.worldId || ''} onChange={handleInputChange} className={inputBaseClasses} disabled={isLoadingWorlds}><option value="">{translations['calendarCreator.world.noWorld']}</option>{worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
              </div>
              <div>
                <label htmlFor="associatedCalendarId" className={labelBaseClasses} style={labelColorStyle}>{translations['timeCreator.calendar.label']}<span className="text-red-500">*</span></label>
                <select name="associatedCalendarId" id="associatedCalendarId" value={formData.associatedCalendarId || ''} onChange={handleInputChange} className={inputBaseClasses} required disabled={isLoadingCalendars}>
                  <option value="">{translations['general.selectOption']}</option>
                  {filteredCalendars?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div><label htmlFor="yearsPerEra" className={labelBaseClasses} style={labelColorStyle}>{translations['timeCreator.yearsPerEra']}</label><input type="number" name="yearsPerEra" id="yearsPerEra" value={formData.yearsPerEra ?? ''} onChange={handleInputChange} className={inputBaseClasses} min="1" /></div>
              <div><label htmlFor="monthsPerYear" className={labelBaseClasses} style={labelColorStyle}>{translations['timeCreator.monthsPerYear']}</label><input type="number" name="monthsPerYear" id="monthsPerYear" value={formData.monthsPerYear ?? ''} onChange={handleInputChange} className={inputBaseClasses} min="1" /></div>
              <div><label htmlFor="daysPerMonth" className={labelBaseClasses} style={labelColorStyle}>{translations['timeCreator.daysPerMonth']}</label><input type="number" name="daysPerMonth" id="daysPerMonth" value={formData.daysPerMonth ?? ''} onChange={handleInputChange} className={inputBaseClasses} min="1" /></div>
              <div><label htmlFor="hoursPerDay" className={labelBaseClasses} style={labelColorStyle}>{translations['timeCreator.hoursPerDay']}</label><input type="number" name="hoursPerDay" id="hoursPerDay" value={formData.hoursPerDay ?? ''} onChange={handleInputChange} className={inputBaseClasses} min="1" /></div>
              <div><label htmlFor="minutesPerHour" className={labelBaseClasses} style={labelColorStyle}>{translations['timeCreator.minutesPerHour']}</label><input type="number" name="minutesPerHour" id="minutesPerHour" value={formData.minutesPerHour ?? ''} onChange={handleInputChange} className={inputBaseClasses} min="1" /></div>
              <div><label htmlFor="secondsPerMinute" className={labelBaseClasses} style={labelColorStyle}>{translations['timeCreator.secondsPerMinute']}</label><input type="number" name="secondsPerMinute" id="secondsPerMinute" value={formData.secondsPerMinute ?? ''} onChange={handleInputChange} className={inputBaseClasses} min="1" /></div>
            </div>
            
            <div><label htmlFor="additionalInfo" className={labelBaseClasses} style={labelColorStyle}>{translations['timeCreator.additionalInfo']}</label><textarea name="additionalInfo" id="additionalInfo" value={formData.additionalInfo || ''} onChange={handleInputChange} rows={4} className={inputBaseClasses} /></div>
            <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}><button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>{translations['general.cancel']}</button><button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isLoading}>{isLoading ? translations['general.saving'] : translations['general.save']}</button></div>
          </>
          )}
        </form>
      </div>
      <ConfirmationModal isOpen={showCancelConfirmModal} title={translations['confirmationModal.unsavedChanges.title']} message={translations['confirmationModal.unsavedChanges.message']} confirmButtonText={translations['confirmationModal.unsavedChanges.confirm']} cancelButtonText={translations['confirmationModal.unsavedChanges.cancel']} onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }} onCancel={() => setShowCancelConfirmModal(false)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>
    </>
  );
};

export default TimeCreator;
