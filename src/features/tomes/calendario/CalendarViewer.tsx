// tomes_of_creation/calendario/CalendarViewer.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Calendar, World, Translations } from '@/core/types';
import { useGetAllItems, useDeleteItem } from '@/features/app-data/crudHooks';
import { STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialCalendarMonthIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon, MaterialOpenInFullIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import CalendarViewModal from '@/features/tomes/calendario/CalendarViewModal';

interface CalendarViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  onEditCalendar: (calendarId: number) => void;
  activeUserId: number | null;
}

const CalendarViewer: React.FC<CalendarViewerProps> = ({
  currentThemeStyles, translations, onGoBack, onEditCalendar, activeUserId,
}) => {
  const { data: calendars, isLoading: isLoadingCalendars, refresh: refreshCalendars } = useGetAllItems<Calendar>(STORE_NAMES.CALENDARS, activeUserId);
  const { data: worlds, isLoading: isLoadingWorlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const { performDelete, isLoading: isDeleting } = useDeleteItem(STORE_NAMES.CALENDARS);

  const [selectedWorldId, setSelectedWorldId] = useState<'all' | number | 'none'>('all');
  const [calendarToDelete, setCalendarToDelete] = useState<Calendar | null>(null);
  const [calendarToView, setCalendarToView] = useState<Calendar | null>(null);
  
  const filteredCalendars = React.useMemo(() => {
    if (!calendars) return [];
    if (selectedWorldId === 'all') return calendars;
    if (selectedWorldId === 'none') return calendars.filter(c => c.worldId === undefined || c.worldId === null);
    return calendars.filter(c => c.worldId === selectedWorldId);
  }, [calendars, selectedWorldId]);

  const confirmDeletion = async () => {
    if (!calendarToDelete || calendarToDelete.id === undefined) return;
    await performDelete(calendarToDelete.id);
    setCalendarToDelete(null);
    refreshCalendars(); // Refresh data after deletion
  };
  
  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center"><MaterialCalendarMonthIcon className="w-4 h-4 mr-2"/>{translations['calendarViewer.title'] || "Visualizador de Calendários"}</h2>
          <button onClick={() => onGoBack()} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.goBack']}</button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4`}>
          {isDeleting && <p>{translations['general.deleting'] || "Excluindo..."}</p>}
          
          <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3`}>
            <label htmlFor="worldFilter" className="block text-sm font-medium mb-1">{translations['cultureViewer.selectWorldPrompt']}</label>
            <select id="worldFilter" value={selectedWorldId} onChange={e => setSelectedWorldId(e.target.value === 'all' ? 'all' : (e.target.value === 'none' ? 'none' : parseInt(e.target.value)))} className={`${currentThemeStyles.searchInputClasses} w-full`}>
                <option value="all">{translations['cultureViewer.allWorldsOption']}</option>
                <option value="none">{translations['glossaryViewer.noWorldAssociatedOption']}</option>
                {worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          {!activeUserId ? ( <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`}><MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p></div>) : 
          isLoadingCalendars ? <p>{translations['calendarViewer.loading'] || "Carregando calendários..."}</p> : 
          !filteredCalendars || filteredCalendars.length === 0 ? <p className="text-center opacity-70 py-8">{translations['calendarViewer.noCalendars'] || "Nenhum calendário encontrado para esta seleção."}</p> : 
          (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredCalendars.map(calendar => (
                <div key={calendar.id} className={`${currentThemeStyles.dashboardSectionClasses} !p-3 flex flex-col text-center`}>
                  <div className="w-full h-32 bg-black/10 dark:bg-white/10 flex items-center justify-center mb-2 rounded-md"><MaterialCalendarMonthIcon className="w-16 h-16 opacity-30"/></div>
                  <p className="font-semibold text-sm w-full truncate" title={calendar.name}>{calendar.name}</p>
                  <div className="mt-auto pt-2 w-full flex space-x-1.5 justify-center">
                    <button onClick={() => setCalendarToView(calendar)} className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs flex-1`}><MaterialOpenInFullIcon className="w-3.5 h-3.5 mr-1"/>{translations['calendarViewer.viewButton'] || "Ver"}</button>
                    <button onClick={() => onEditCalendar(calendar.id!)} className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs flex-1`}><MaterialEditIcon className="w-3.5 h-3.5 mr-1"/>{translations['general.edit']}</button>
                    <button onClick={() => setCalendarToDelete(calendar)} className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-500 hover:!bg-red-600 !text-white !py-1 !px-2 text-xs`}><MaterialDeleteIcon className="w-3.5 h-3.5"/></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CalendarViewModal isOpen={!!calendarToView} onClose={() => setCalendarToView(null)} calendar={calendarToView} themeStyles={currentThemeStyles} translations={translations} />

      {calendarToDelete && <ConfirmationModal
        isOpen={!!calendarToDelete}
        title={translations['calendarViewer.deleteConfirm.title'] || "Excluir Calendário"}
        message={(translations['calendarViewer.deleteConfirm.message'] || "Tem certeza que deseja excluir o calendário '{calendarName}'?").replace('{calendarName}', calendarToDelete.name)}
        confirmButtonText={translations['general.confirmDeletion']}
        cancelButtonText={translations['general.cancel']}
        onConfirm={confirmDeletion}
        onCancel={() => setCalendarToDelete(null)}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction={true}
        titleIcon="warning"
      />}
    </>
  );
};

export default CalendarViewer;