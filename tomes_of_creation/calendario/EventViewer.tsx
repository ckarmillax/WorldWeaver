// tomes_of_creation/calendario/EventViewer.tsx
import React, { useState, useMemo } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Event, World, Translations } from '../../types';
import { useGetAllItems, useDeleteItem } from '../../app_data/crudHooks';
import { STORE_NAMES } from '../../utils/db';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialEventIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon } from '../../components/shared/MaterialIcons';
import ConfirmationModal from '../../components/shared/ConfirmationModal';

interface EventViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  onEdit: (id: number) => void;
  activeUserId: number | null;
}

const EventViewer: React.FC<EventViewerProps> = ({ currentThemeStyles, translations, onGoBack, onEdit, activeUserId }) => {
  const { data: events, isLoading, refresh } = useGetAllItems<Event>(STORE_NAMES.EVENTS, activeUserId);
  const { data: worlds, isLoading: isLoadingWorlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const { performDelete, isLoading: isDeleting } = useDeleteItem(STORE_NAMES.EVENTS);
  const [selectedWorldId, setSelectedWorldId] = useState<'all' | number | 'none'>('all');
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);

  const confirmDeletion = async () => {
    if (!eventToDelete?.id) return;
    await performDelete(eventToDelete.id);
    setEventToDelete(null);
    refresh();
  };
  
  const filteredEvents = React.useMemo(() => {
    if (!events) return [];
    if (selectedWorldId === 'all') return events;
    if (selectedWorldId === 'none') return events.filter(e => !e.worldId);
    return events.filter(e => e.worldId === selectedWorldId);
  }, [events, selectedWorldId]);

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center"><MaterialEventIcon className="w-4 h-4 mr-2"/>{translations['eventViewer.title'] || 'Lista de Eventos'}</h2>
          <button onClick={() => onGoBack(undefined)} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.goBack']}</button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4`}>
            <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3`}>
                <label htmlFor="worldFilter" className="block text-sm font-medium mb-1">{translations['cultureViewer.selectWorldPrompt']}</label>
                <select id="worldFilter" value={selectedWorldId} onChange={e => setSelectedWorldId(e.target.value === 'all' ? 'all' : (e.target.value === 'none' ? 'none' : parseInt(e.target.value)))} className={`${currentThemeStyles.searchInputClasses} w-full`}>
                    <option value="all">{translations['cultureViewer.allWorldsOption']}</option>
                    <option value="none">{translations['glossaryViewer.noWorldAssociatedOption']}</option>
                    {worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
            </div>
            {!activeUserId ? ( <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`}><MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p></div>) : 
            isLoading ? <p>{translations['general.loadingData']}</p> : 
            !filteredEvents || filteredEvents.length === 0 ? <p className="text-center opacity-70 py-8">{translations['eventViewer.noEvents']}</p> : 
            (
                <ul className="space-y-3">
                    {filteredEvents.map(event => (
                        <li key={event.id} className={`${currentThemeStyles.dashboardSectionClasses} !p-3`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-bold">{event.name}</p>
                                    <p className="text-sm italic opacity-80">{event.occurrenceDescription} {event.dateString && `(${event.dateString})`}</p>
                                </div>
                                <div className="flex space-x-1">
                                    <button onClick={() => onEdit(event.id!)} className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`}><MaterialEditIcon className="w-4 h-4"/></button>
                                    <button onClick={() => setEventToDelete(event)} className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-500 hover:!bg-red-600 !text-white !p-1.5 !text-xs`}><MaterialDeleteIcon className="w-4 h-4"/></button>
                                </div>
                            </div>
                            <p className="text-xs mt-1">{event.description}</p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
      </div>
      {eventToDelete && <ConfirmationModal isOpen={true} title={translations['eventViewer.deleteConfirm.title']} message={translations['eventViewer.deleteConfirm.message']?.replace('{name}', eventToDelete.name) || ''} confirmButtonText={translations['general.delete']} cancelButtonText={translations['general.cancel']} onConfirm={confirmDeletion} onCancel={() => setEventToDelete(null)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction />}
    </>
  );
};

export default EventViewer;
