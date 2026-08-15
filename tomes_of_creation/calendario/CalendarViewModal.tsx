
// tomes_of_creation/calendario/CalendarViewModal.tsx
import React, { useState, useEffect } from 'react';
import { Calendar } from '../../types';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialCloseIcon, MaterialArrowBackIcon, MaterialArrowForwardIcon } from '../../components/shared/MaterialIcons';
import { Translations } from '../../types';

interface CalendarViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  calendar: Calendar | null;
  themeStyles: ThemeModeStyles;
  translations: Translations;
}

const CalendarViewModal: React.FC<CalendarViewModalProps> = ({ isOpen, onClose, calendar, themeStyles, translations }) => {
  const [currentMonthIndex, setCurrentMonthIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCurrentMonthIndex(0); // Reset to first month when modal opens
    }
  }, [isOpen]);

  if (!isOpen || !calendar) return null;
  
  const currentMonth = calendar.months[currentMonthIndex];
  const dayNames = calendar.dayNames || [];
  const startDayIndex = dayNames.indexOf(calendar.startDayOfWeek) || 0; // Default to 0 if not found
  
  const daysInMonth = currentMonth?.days || 0;
  const blanks = Array.from({ length: startDayIndex }, (_, i) => <div key={`blank-${i}`} className="p-1"></div>);
  const dayCells = Array.from({ length: daysInMonth }, (_, i) => (
      <div key={`day-${i}`} className={`p-1 border text-center text-xs h-16 ${themeStyles.dashboardSectionClasses} !bg-opacity-20`}>
          {i + 1}
      </div>
  ));

  const goToPrevMonth = () => {
    setCurrentMonthIndex(prev => (prev > 0 ? prev - 1 : calendar.months.length - 1));
  };

  const goToNextMonth = () => {
    setCurrentMonthIndex(prev => (prev < calendar.months.length - 1 ? prev + 1 : 0));
  };
  
  const modalBg = themeStyles.cardClasses.includes('bg-opacity') 
    ? themeStyles.cardClasses.replace(/bg-opacity-\d+/, 'bg-opacity-100') 
    : themeStyles.cardClasses;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[150] p-4 animate-backdrop-open"
      onClick={onClose}
    >
      <div
        className={`${modalBg} animate-modal-open w-full max-w-2xl flex flex-col max-h-[90vh] shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
          <WindowControls />
          <h3 className="font-bold text-sm truncate">{calendar.name}</h3>
          <button onClick={onClose} className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}>
            <MaterialCloseIcon className="w-4 h-4" />
          </button>
        </div>
        <div className={`p-4 flex flex-col flex-grow min-h-0 ${themeStyles.text.startsWith('text-') ? themeStyles.text : ''}`} style={!themeStyles.text.startsWith('text-') ? {color: themeStyles.text} : {}}>
            <div className="flex justify-between items-center mb-3">
                <button onClick={goToPrevMonth} className={`${themeStyles.secondaryButtonClasses} !p-1.5`}><MaterialArrowBackIcon className="w-4 h-4"/></button>
                <h4 className="font-bold text-lg">{currentMonth?.name}</h4>
                <button onClick={goToNextMonth} className={`${themeStyles.secondaryButtonClasses} !p-1.5`}><MaterialArrowForwardIcon className="w-4 h-4"/></button>
            </div>
            <div className="flex-grow overflow-y-auto custom-scrollbar">
                <div className={`grid grid-cols-${dayNames.length || 7} gap-1 font-semibold text-xs text-center mb-1`}>
                    {dayNames.map(day => <div key={day} className="p-1 truncate">{day}</div>)}
                </div>
                <div className={`grid grid-cols-${dayNames.length || 7} gap-1`}>
                    {blanks}
                    {dayCells}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarViewModal;
