
// tomes_of_creation/calendario/ChronologicalEventViewer.tsx
import React, { useState, useMemo } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Event, World, Translations } from '../../types';
import { useGetAllItems } from '../../app_data/crudHooks';
import { STORE_NAMES } from '../../utils/db';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialEventIcon, MaterialInfoIcon } from '../../components/shared/MaterialIcons';

interface ChronologicalEventViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  activeUserId: number | null;
}

const ChronologicalEventViewer: React.FC<ChronologicalEventViewerProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  activeUserId,
}) => {
  const { data: events, isLoading: isLoadingEvents } = useGetAllItems<Event>(STORE_NAMES.EVENTS, activeUserId);
  const { data: worlds, isLoading: isLoadingWorlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const [selectedWorldId, setSelectedWorldId] = useState<'all' | number | 'none'>('all');

  const parseDate = (dateStr?: string): Date | null => {
    if (!dateStr || !/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(dateStr)) return null;
    const parts = dateStr.split('/');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed in JS Date
    let year = parseInt(parts[2], 10);
    if (year < 100) {
      // Basic heuristic for 2-digit years, might need adjustment for ancient dates
      year += year < 50 ? 2000 : 1900;
    }
    const date = new Date(year, month, day);
    // Check if the date is valid (e.g., handles 31/02/2023)
    if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) {
        return date;
    }
    return null;
  };

  const sortedEvents = useMemo(() => {
    if (!events) return [];
    
    let filtered = events;
    if (selectedWorldId !== 'all') {
        if (selectedWorldId === 'none') {
            filtered = events.filter(e => e.worldId === undefined || e.worldId === null);
        } else {
            filtered = events.filter(e => e.worldId === selectedWorldId);
        }
    }

    return filtered.sort((a, b) => {
      const dateA = parseDate(a.dateString);
      const dateB = parseDate(b.dateString);

      if (dateA && dateB) return dateA.getTime() - dateB.getTime();
      if (dateA) return -1; // Events with valid dates come before those without
      if (dateB) return 1;
      return 0; // Keep original relative order for events without dates
    });
  }, [events, selectedWorldId]);

  const isLoading = isLoadingEvents || isLoadingWorlds;

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center">
            <MaterialEventIcon className="w-4 h-4 mr-2" />
            {translations['chronologicalEventViewer.title'] || "Lista Cronológica de Eventos"}
          </h2>
          <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
            {translations['general.goBack']}
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)]`}>
          <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3`}>
            <label htmlFor="worldFilter" className="block text-sm font-medium mb-1">{translations['cultureViewer.selectWorldPrompt']}</label>
            <select
              id="worldFilter"
              value={selectedWorldId}
              onChange={(e) => setSelectedWorldId(e.target.value === 'all' ? 'all' : (e.target.value === 'none' ? 'none' : parseInt(e.target.value)))}
              className={`${currentThemeStyles.searchInputClasses} w-full`}
              disabled={isLoading || !activeUserId}
            >
              <option value="all">{translations['cultureViewer.allWorldsOption']}</option>
              <option value="none">{translations['glossaryViewer.noWorldAssociatedOption']}</option>
              {worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>

          {!activeUserId && !isLoading ? (
            <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`} role="alert">
              <MaterialInfoIcon className="w-8 h-8 mb-3" />
              <p>{translations['general.selectProfileToContinue']}</p>
            </div>
          ) : isLoading ? (
            <p>{translations['general.loadingData']}</p>
          ) : !sortedEvents || sortedEvents.length === 0 ? (
            <p className="text-center opacity-70 py-8">{translations['eventViewer.noEvents']}</p>
          ) : (
            <ul className="space-y-4">
              {sortedEvents.map(event => (
                <li key={event.id} className={`${currentThemeStyles.dashboardSectionClasses} !p-4`}>
                  <p className="font-bold text-lg">{event.dateString ? `${event.dateString} - ` : ''}{event.name}</p>
                  <p className="text-sm italic opacity-80 mt-1">{event.occurrenceDescription}</p>
                  <p className="text-sm mt-2 whitespace-pre-wrap">{event.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
};

export default ChronologicalEventViewer;