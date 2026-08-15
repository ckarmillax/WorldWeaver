

// tomes_of_creation/calendario/CalendarCreator.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Calendar, World, Translations, Month } from '../../types';
import { useGetAllItems } from '../../app_data/crudHooks';
import { STORE_NAMES, getItemById, addItem, updateItem } from '../../utils/db';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialCalendarMonthIcon, MaterialInfoIcon, MaterialAddIcon, MaterialDeleteIcon } from '../../components/shared/MaterialIcons';
import ConfirmationModal from '../../components/shared/ConfirmationModal';

interface CalendarCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingCalendarId?: number | null;
}

const initialFormState: Partial<Calendar> = {
  name: '',
  description: '',
  months: [{ id: `month-${Date.now()}`, name: '', days: 30 }],
  daysPerWeek: 7,
  dayNames: ['Dia 1', 'Dia 2', 'Dia 3', 'Dia 4', 'Dia 5', 'Dia 6', 'Dia 7'],
  startDayOfWeek: 'Dia 1',
  worldId: undefined,
};

const CalendarCreator: React.FC<CalendarCreatorProps> = ({
  currentThemeStyles, translations, onGoBack, activeUserId, editingCalendarId
}) => {
  const [formData, setFormData] = useState<Partial<Calendar>>(initialFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<Calendar> | null>(null);
  
  const { data: worlds, isLoading: isLoadingWorlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);

  useEffect(() => {
    if (editingCalendarId && activeUserId) {
      setIsLoading(true);
      getItemById<Calendar>(STORE_NAMES.CALENDARS, editingCalendarId)
        .then(calendar => {
          if (calendar && calendar.userId === activeUserId) {
            setFormData(calendar);
            setInitialFormStateForEdit(calendar);
          } else {
            setError(translations['calendarCreator.error.notFound']);
            setFormData(initialFormState);
            setInitialFormStateForEdit(initialFormState);
          }
        })
        .catch(err => setError(`${translations['calendarCreator.error.loadFailed']} ${(err as Error).message}`))
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialFormState);
      setInitialFormStateForEdit(initialFormState);
    }
  }, [editingCalendarId, activeUserId, translations]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let processedValue: any = value;
    if (name === 'worldId' || name === 'daysPerWeek') {
        processedValue = value ? parseInt(value, 10) : undefined;
    }
    
    if(name === 'daysPerWeek') {
        const numDays = Math.max(1, processedValue || 1);
        const newDayNames = Array.from({ length: numDays }, (_, i) => formData.dayNames?.[i] || `Dia ${i + 1}`);
        setFormData(prev => ({ ...prev, daysPerWeek: numDays, dayNames: newDayNames, startDayOfWeek: newDayNames[0] }));
    } else {
        setFormData(prev => ({ ...prev, [name]: processedValue }));
    }
  };
  
  const handleMonthChange = (id: string, field: 'name' | 'days', value: string | number) => {
    setFormData(prev => ({...prev, months: (prev.months || []).map(m => m.id === id ? {...m, [field]: value} : m)}));
  };

  const addMonth = () => {
    const newMonth: Month = { id: `month-${Date.now()}`, name: '', days: 30 };
    setFormData(prev => ({...prev, months: [...(prev.months || []), newMonth]}));
  };

  const removeMonth = (id: string) => {
    setFormData(prev => ({...prev, months: (prev.months || []).filter(m => m.id !== id)}));
  };

  const handleDayNameChange = (index: number, newName: string) => {
    const newDayNames = [...(formData.dayNames || [])];
    const oldName = newDayNames[index];
    newDayNames[index] = newName;
    const newStartDay = formData.startDayOfWeek === oldName ? newName : formData.startDayOfWeek;
    setFormData(prev => ({ ...prev, dayNames: newDayNames, startDayOfWeek: newStartDay }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) { setError(translations['general.noActiveProfileToSaveError']); return; }
    if (!formData.name?.trim()) { setError(translations['calendarCreator.error.nameRequired']); return; }
    setError(null);
    setIsLoading(true);

    try {
      if (editingCalendarId && formData.id) {
        await updateItem<Calendar>(STORE_NAMES.CALENDARS, formData as Calendar, activeUserId);
        onGoBack(translations['calendarCreator.success.updated']);
      } else {
        await addItem<Calendar>(STORE_NAMES.CALENDARS, formData as Omit<Calendar, 'id' | 'createdAt' | 'updatedAt' | 'userId'>, activeUserId);
        onGoBack(translations['calendarCreator.success.created']);
      }
    } catch (err) {
      setError(`${translations['calendarCreator.error.saveFailed']} ${(err as Error).message}`);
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

  if (isLoading && editingCalendarId === null) { 
    return (
        <div className={currentThemeStyles.cardClasses}>
            <div className={currentThemeStyles.cardTitleBarClasses}><WindowControls /><h2 className="font-bold text-sm">{translations['biomeCreator.loadingTitle'] || "Carregando Bioma..."}</h2></div>
            <div className={`p-5 sm:p-6 ${currentThemeStyles.text}`}>{translations['biomeCreator.loadingData'] || "Carregando dados do bioma..."}</div>
        </div>
    );
  }

  return (
    <>
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
            <MaterialCalendarMonthIcon className="w-4 h-4 mr-2"/>
            {editingCalendarId ? (translations['calendarCreator.title.edit'] || "Editar Calendário") : (translations['calendarCreator.title.create'] || "Criar Novo Calendário")}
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
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para continuar."}</p>
            </div>
        ) : (
            <>
            <div>
            <label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['calendarCreator.name.label'] || "Nome do Calendário"} <span className="text-red-500">*</span></label>
            <input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required />
            </div>

            <div><label htmlFor="worldId" className={labelBaseClasses} style={labelColorStyle}>{translations['calendarCreator.world.label'] || "Mundo Associado"}</label><select name="worldId" id="worldId" value={formData.worldId || ''} onChange={handleInputChange} className={inputBaseClasses} disabled={isLoadingWorlds}><option value="">{translations['calendarCreator.world.noWorld'] || "Nenhum"}</option>{worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>

            <div>
            <label htmlFor="description" className={labelBaseClasses} style={labelColorStyle}>{translations['calendarCreator.description.label'] || "Descrição"}</label>
            <textarea name="description" id="description" value={formData.description || ''} onChange={handleInputChange} rows={3} className={inputBaseClasses} />
            </div>

            <fieldset className={`${currentThemeStyles.dashboardSectionClasses} p-3`}>
                <legend className="font-semibold text-base mb-2">{translations['calendarCreator.months.title'] || "Meses"}</legend>
                <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                    {(formData.months || []).map((month, index) => (
                        <div key={month.id} className="flex items-center space-x-2 p-2 bg-black/5 dark:bg-white/5 rounded">
                            <input type="text" value={month.name} onChange={e => handleMonthChange(month.id, 'name', e.target.value)} placeholder={translations['calendarCreator.months.namePlaceholder'] || `Mês ${index+1}`} className={`${inputBaseClasses} flex-grow`} />
                            <input type="number" min="1" value={month.days} onChange={e => handleMonthChange(month.id, 'days', parseInt(e.target.value, 10) || 1)} className={`${inputBaseClasses} w-24`} />
                            <button type="button" onClick={() => removeMonth(month.id)} className={`${currentThemeStyles.secondaryButtonClasses} !p-2 !bg-red-500 hover:!bg-red-600`}><MaterialDeleteIcon className="w-4 h-4 text-white"/></button>
                        </div>
                    ))}
                </div>
                <button type="button" onClick={addMonth} className={`${currentThemeStyles.secondaryButtonClasses} mt-2 text-sm w-full`}><MaterialAddIcon className="w-4 h-4 mr-1"/>{translations['calendarCreator.months.add']}</button>
            </fieldset>

            <fieldset className={`${currentThemeStyles.dashboardSectionClasses} p-3`}>
                <legend className="font-semibold text-base mb-2">{translations['calendarCreator.week.title'] || "Semana"}</legend>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label htmlFor="daysPerWeek" className={labelBaseClasses} style={labelColorStyle}>{translations['calendarCreator.week.daysInWeek']}</label><input type="number" min="1" name="daysPerWeek" id="daysPerWeek" value={formData.daysPerWeek || 1} onChange={handleInputChange} className={inputBaseClasses} /></div>
                    <div><label htmlFor="startDayOfWeek" className={labelBaseClasses} style={labelColorStyle}>{translations['calendarCreator.week.startDay']}</label><select name="startDayOfWeek" id="startDayOfWeek" value={formData.startDayOfWeek || ''} onChange={handleInputChange} className={inputBaseClasses}>{(formData.dayNames || []).map(day => <option key={day} value={day}>{day}</option>)}</select></div>
                </div>
                <div className="mt-3">
                    <label className={labelBaseClasses} style={labelColorStyle}>{translations['calendarCreator.week.dayNames']}</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {(formData.dayNames || []).map((day, index) => <input key={index} type="text" value={day} onChange={e => handleDayNameChange(index, e.target.value)} className={inputBaseClasses} />)}
                    </div>
                </div>
            </fieldset>
            
            <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}><button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>{translations['general.cancel']}</button><button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isLoading}>{isLoading ? translations['general.saving'] : (editingCalendarId ? translations['calendarCreator.updateButton'] : translations['calendarCreator.createButton'])}</button></div>
            </>
        )}
      </form>
    </div>
    <ConfirmationModal isOpen={showCancelConfirmModal} title={translations['confirmationModal.unsavedChanges.title']} message={translations['confirmationModal.unsavedChanges.message']} confirmButtonText={translations['confirmationModal.unsavedChanges.confirm']} cancelButtonText={translations['confirmationModal.unsavedChanges.cancel']} onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }} onCancel={() => setShowCancelConfirmModal(false)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>
    </>
  );
};

export default CalendarCreator;