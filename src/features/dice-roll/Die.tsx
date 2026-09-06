// dice_roll/Die.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { DieType } from '@/features/dice-roll/diceUtils';
import { ThemeModeStyles } from '@/themes/defaultTheme';

interface DieProps {
  type: DieType;
  result: number | null;
  isRolling: boolean;
  onRemove: () => void;
  themeStyles: ThemeModeStyles;
}

// Internal component for the 3D D6 cube
const D6Cube: React.FC<{ result: number | null, isRolling: boolean, themeStyles: ThemeModeStyles }> = ({ result, isRolling, themeStyles }) => {
  const [finalTransform, setFinalTransform] = useState('rotateX(0deg) rotateY(0deg)');
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    let timeoutId: number;
    if (isRolling) {
      setShowResult(false);
    } else if (result !== null) {
      // Small delay to let the rolling animation finish before snapping to the result face
      timeoutId = window.setTimeout(() => {
        const resultTransforms: { [key: number]: string } = {
          1: 'rotateY(0deg) rotateX(0deg)',
          2: 'rotateX(-90deg) rotateY(0deg)',
          3: 'rotateY(90deg) rotateX(0deg)',
          4: 'rotateY(-90deg) rotateX(0deg)',
          5: 'rotateX(90deg) rotateY(0deg)',
          6: 'rotateY(180deg) rotateX(0deg)',
        };
        setFinalTransform(resultTransforms[result] || 'rotateY(0deg)');
        setShowResult(true);
      }, 50);
    }
    return () => clearTimeout(timeoutId);
  }, [isRolling, result]);

  const dieFaceBaseClasses = `die-face ${themeStyles.secondaryButtonClasses}`;
  const dieFaceTextStyle = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};

  return (
    <div className="die-scene">
      <div 
        className={`die-cube ${isRolling ? 'is-rolling' : ''}`}
        style={{ transform: !isRolling && showResult ? finalTransform : undefined }}
      >
        <div className={`${dieFaceBaseClasses} face-1`} style={dieFaceTextStyle}>1</div>
        <div className={`${dieFaceBaseClasses} face-2`} style={dieFaceTextStyle}>2</div>
        <div className={`${dieFaceBaseClasses} face-3`} style={dieFaceTextStyle}>3</div>
        <div className={`${dieFaceBaseClasses} face-4`} style={dieFaceTextStyle}>4</div>
        <div className={`${dieFaceBaseClasses} face-5`} style={dieFaceTextStyle}>5</div>
        <div className={`${dieFaceBaseClasses} face-6`} style={dieFaceTextStyle}>6</div>
      </div>
    </div>
  );
};

// Main Die component
const Die: React.FC<DieProps> = ({ type, result, isRolling, onRemove, themeStyles }) => {
  const dieLabel = useMemo(() => {
    if (type === 'df') return 'dF';
    if (type === 'd10v Blood') return 'd10 VTM';
    if (type === 'd10v Shadow') return 'd10 VTM';
    return type.toUpperCase();
  }, [type]);

  const displayResult = useMemo(() => {
    if (result === null) return '?';
    if (type === 'df') {
      if (result === 1) return '+';
      if (result === -1) return '-';
      return ' ';
    }
    return String(result);
  }, [result, type]);

  const rollingContent = useMemo(() => {
    const chars = '1234567890?+-%$#@!*';
    return chars.charAt(Math.floor(Math.random() * chars.length));
  }, []);

  // Conditionally render the new 3D component for d6
  if (type === 'd6') {
    return (
      <div className="relative group m-2">
         <button
          onClick={onRemove}
          className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-20"
          aria-label={`Remover ${type}`}
          title={`Remover ${type}`}
        >
          &times;
        </button>
        <D6Cube result={result} isRolling={isRolling} themeStyles={themeStyles} />
      </div>
    );
  }
  
  // Custom styles for special dice
  let customDieClasses = '';
  let customResultClasses = '';
  
  if (type === 'd10v Blood') {
    customDieClasses = 'bg-red-800 border-red-900 text-white';
    if (result === 1) {
      customResultClasses = 'text-red-400 font-black scale-110 drop-shadow-lg'; // Botch
    } else if (result === 10) {
      customResultClasses = 'text-yellow-300 font-black scale-110 drop-shadow-lg'; // Crit
    }
  } else if (type === 'd10v Shadow') {
    customDieClasses = 'bg-gray-800 border-gray-900 text-white';
    if (result === 10) {
      customResultClasses = 'text-yellow-300 font-black scale-110 drop-shadow-lg'; // Crit
    }
  }
  
  // Fallback for all other dice (the old 2D representation with enhanced animation)
  const dieBgClass = customDieClasses || themeStyles.secondaryButtonClasses;
  const dieTextColorClass = customDieClasses ? '' : (dieBgClass.includes('text-white') ? 'text-white' : (dieBgClass.includes('text-black') ? 'text-black' : (themeStyles.text.startsWith('text-') ? themeStyles.text : '')));
  const dieInlineStyle: React.CSSProperties = customDieClasses ? {} : (!dieTextColorClass.startsWith('text-') ? { color: dieTextColorClass } : {});

  return (
    <div
      className={`relative w-20 h-20 sm:w-24 sm:h-24 m-2 rounded-lg flex flex-col items-center justify-center transition-all duration-200 transform hover:scale-105 group ${dieBgClass} ${isRolling ? 'animate-rolling-2d' : ''}`}
      style={dieInlineStyle}
    >
      <button
        onClick={onRemove}
        className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-10"
        aria-label={`Remover ${type}`}
        title={`Remover ${type}`}
      >
        &times;
      </button>
      <div className="absolute top-1 text-[10px] sm:text-xs opacity-80">{dieLabel}</div>
      <div className={`text-2xl sm:text-3xl font-bold transition-all duration-150 ${customResultClasses}`}>
        {isRolling ? (
          <span className="animate-rolling-text">{rollingContent}</span>
        ) : (
          displayResult
        )}
      </div>
    </div>
  );
};

export default Die;