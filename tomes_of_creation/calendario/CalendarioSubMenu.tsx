// tomes_of_creation/calendario/CalendarioSubMenu.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialCalendarMonthIcon, MaterialScheduleIcon, MaterialEventIcon, MaterialAddIcon, MaterialViewListIcon, MaterialSettingsIcon, MaterialCheckCircleIcon } from '../../components/shared/MaterialIcons'; 
import { Translations, MainApplicationView } from '../../types';

interface CalendarioSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onNavigate: (view: MainApplicationView) => void;
  successMessage?: string | null;
  clearSuccessMessage?: () => void;
}

interface SectionButtonProps {
    onClick: () => void;
    title: string;
    description: string;
    icon: React.ReactNode;
    themeStyles: ThemeModeStyles;
}

const SectionButton: React.FC<SectionButtonProps> = ({ onClick, title, description, icon, themeStyles }) => (
    <button onClick={onClick} className={`${themeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-4 h-full`}>
        {icon}
        <div>
            <span className="font-semibold">{title}</span>
            <p className="text-xs opacity-80 leading-tight mt-0.5">{description}</p>
        </div>
    </button>
);

const CalendarioSubMenu: React.FC<CalendarioSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onNavigate,
  successMessage,
  clearSuccessMessage,
}) => {
  const [view, setView] = useState<'main' | 'calendars' | 'time' | 'events'>('main');

  useEffect(() => {
    let timerId: number | undefined;
    if (successMessage && clearSuccessMessage) {
      timerId = window.setTimeout(() => {
        clearSuccessMessage();
      }, 5000);
    }
    return () => {
      if (timerId) clearTimeout(timerId);
    };
  }, [successMessage, clearSuccessMessage]);
  
  const handleBack = () => {
    if (view !== 'main') {
        setView('main');
    } else {
        onGoBack();
    }
  };

  const renderContent = () => {
    const sectionHeaderClasses = `text-lg font-semibold mb-2 flex items-center ${currentThemeStyles.dashboardSectionHeaderTextClasses}`;

    if (view === 'main') {
      return (
        <div className="space-y-4">
          <SectionButton 
            onClick={() => setView('calendars')}
            title={translations['calendario.calendars.title'] || 'Calendários'}
            description={translations['calendario.calendars.manageDesc'] || 'Crie e visualize seus calendários.'}
            icon={<MaterialCalendarMonthIcon className="w-7 h-7 flex-shrink-0 text-sky-500"/>}
            themeStyles={currentThemeStyles}
          />
          <SectionButton 
            onClick={() => setView('time')}
            title={translations['calendario.time.title'] || 'Tempo'}
            description={translations['calendario.time.manageDesc'] || 'Defina as configurações de tempo para seus mundos.'}
            icon={<MaterialScheduleIcon className="w-7 h-7 flex-shrink-0 text-orange-500"/>}
            themeStyles={currentThemeStyles}
          />
          <SectionButton 
            onClick={() => setView('events')}
            title={translations['calendario.events.title'] || 'Eventos'}
            description={translations['calendario.events.manageDesc'] || 'Adicione e organize os eventos históricos e importantes.'}
            icon={<MaterialEventIcon className="w-7 h-7 flex-shrink-0 text-red-500"/>}
            themeStyles={currentThemeStyles}
          />
        </div>
      );
    }

    if (view === 'calendars') {
        return (
            <div className="space-y-4">
                <h3 className={sectionHeaderClasses}><MaterialCalendarMonthIcon className="w-5 h-5 mr-2"/> {translations['calendario.calendars.title'] || 'Calendários'}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <SectionButton onClick={() => onNavigate('calendarCreator')} title={translations['calendario.calendars.create'] || 'Adicionar Calendário'} description={translations['calendario.calendars.createDesc'] || 'Crie um novo calendário com seus próprios meses e dias.'} icon={<MaterialAddIcon className="w-7 h-7 flex-shrink-0 text-green-500"/>} themeStyles={currentThemeStyles}/>
                   <SectionButton onClick={() => onNavigate('calendarViewer')} title={translations['calendario.calendars.view'] || 'Visualizar Calendários'} description={translations['calendario.calendars.viewDesc'] || 'Veja e gerencie seus calendários salvos.'} icon={<MaterialViewListIcon className="w-7 h-7 flex-shrink-0 text-blue-500"/>} themeStyles={currentThemeStyles}/>
                </div>
            </div>
        );
    }
    if (view === 'time') {
        return (
            <div className="space-y-4">
                <h3 className={sectionHeaderClasses}><MaterialScheduleIcon className="w-5 h-5 mr-2"/> {translations['calendario.time.title'] || 'Tempo'}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <SectionButton onClick={() => onNavigate('timeCreator')} title={translations['calendario.time.settings'] || 'Configurações de Tempo'} description={translations['calendario.time.settingsDesc'] || 'Defina as durações de eras, dias, horas, etc.'} icon={<MaterialSettingsIcon className="w-7 h-7 flex-shrink-0 text-gray-500"/>} themeStyles={currentThemeStyles}/>
                   <SectionButton onClick={() => onNavigate('timeViewer')} title={translations['calendario.time.view'] || 'Ver Configurações'} description={translations['calendario.time.viewDesc'] || 'Gerencie suas configurações de tempo salvas.'} icon={<MaterialViewListIcon className="w-7 h-7 flex-shrink-0 text-blue-500"/>} themeStyles={currentThemeStyles}/>
                </div>
            </div>
        );
    }
    if (view === 'events') {
        return (
            <div className="space-y-4">
                <h3 className={sectionHeaderClasses}><MaterialEventIcon className="w-5 h-5 mr-2"/> {translations['calendario.events.title'] || 'Eventos'}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                   <SectionButton onClick={() => onNavigate('eventCreator')} title={translations['calendario.events.add'] || 'Adicionar Evento'} description={translations['calendario.events.addDesc'] || 'Marque datas importantes, feriados ou eventos históricos.'} icon={<MaterialAddIcon className="w-7 h-7 flex-shrink-0 text-green-500"/>} themeStyles={currentThemeStyles}/>
                   <SectionButton onClick={() => onNavigate('eventViewer')} title={translations['calendario.events.list'] || 'Lista de Eventos'} description={translations['calendario.events.listDesc'] || 'Veja e gerencie todos os seus eventos salvos.'} icon={<MaterialViewListIcon className="w-7 h-7 flex-shrink-0 text-blue-500"/>} themeStyles={currentThemeStyles}/>
                   <SectionButton onClick={() => onNavigate('chronologicalEventViewer')} title={translations['calendario.events.chronologicalList'] || 'Lista Cronológica'} description={translations['calendario.events.chronologicalListDesc'] || 'Veja os eventos do seu mundo em ordem cronológica.'} icon={<MaterialViewListIcon className="w-7 h-7 flex-shrink-0 text-indigo-500"/>} themeStyles={currentThemeStyles}/>
                </div>
            </div>
        );
    }
  };

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
            <MaterialCalendarMonthIcon className="w-4 h-4 mr-2"/>
            {translations['tomesSubMenu.calendario.title'] || "Calendário"}
        </h2>
        <button
          onClick={handleBack}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['general.goBack'] || "Voltar"}
          title={translations['general.goBack'] || "Voltar"}
        >
          {translations['general.goBack'] || "Voltar"}
        </button>
      </div>
      <div className={`p-5 sm:p-6 ${currentThemeStyles.text} overflow-y-auto max-h-[calc(100vh-150px)] space-y-6`}>
         {successMessage && (
            <div 
                className={`mb-4 p-3 rounded-md flex items-center text-sm ${currentThemeStyles.dashboardSectionClasses} !bg-green-200 dark:!bg-green-800/70 !border-green-400 dark:!border-green-600 text-green-800 dark:text-green-200`}
                role="alert"
            >
                <MaterialCheckCircleIcon className="w-5 h-5 mr-2" />
                {successMessage}
            </div>
        )}
         <p className="mb-2 text-sm">
          {translations['calendarioSubMenu.description'] || "Gerencie o fluxo do tempo e os eventos marcantes que definem a história dos seus mundos."}
        </p>
        {renderContent()}
      </div>
    </div>
  );
};

export default CalendarioSubMenu;
