// dice_roll/DiceRollerApp.tsx
import React, { useState, useRef } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Translations } from '@/core/types';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialDiceIcon, MaterialInfoIcon, MaterialKeyboardArrowDownIcon, MaterialCloseIcon } from '@/shared/components/MaterialIcons';
import Die from '@/features/dice-roll/Die';
import { DieType, DICE_TYPES, rollDie, generateUniqueId, isVampireDie } from '@/features/dice-roll/diceUtils';
import SimpleTooltip from '@/shared/components/SimpleTooltip';

interface DiceRollerAppProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onMinimize: () => void;
  onClose: () => void;
}

interface DieInTray {
  id: string;
  type: DieType;
  result: number | null;
  isRolling: boolean;
}

type VampireOutcome = 'Messy Critical' | 'Bestial Failure' | 'Critical Success' | 'Success' | 'Failure';

interface RollHistoryEntry {
  id: string;
  roll: string;
  results: { type: DieType; value: number }[];
  total?: number;
  successes?: number;
  outcome?: VampireOutcome;
  timestamp: string;
  isKarmic?: boolean;
}

const KARMA_THRESHOLD = 2;
const KARMA_CLAMP = 5;

export const DiceRollerApp: React.FC<DiceRollerAppProps> = ({ currentThemeStyles, translations, onMinimize, onClose }) => {
  const [tray, setTray] = useState<DieInTray[]>([]);
  const [selectedDieType, setSelectedDieType] = useState<DieType>('d6');
  const [isRolling, setIsRolling] = useState(false);
  const [lastRoll, setLastRoll] = useState<RollHistoryEntry | null>(null);
  const [history, setHistory] = useState<RollHistoryEntry[]>([]);
  const [isKarmic, setIsKarmic] = useState(false);
  const karmaScoreRef = useRef(0);

  const [tooltipText, setTooltipText] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number, y: number } | null>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);

  const showTooltip = (text: string, event: React.MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setTooltipText(text);
    setTooltipPosition({ x: rect.left, y: rect.bottom + 5 });
    setIsTooltipVisible(true);
  };

  const hideTooltip = () => {
    setIsTooltipVisible(false);
    setTooltipText(null);
  };

  const handleAddDie = () => {
    const newDie: DieInTray = {
      id: generateUniqueId(),
      type: selectedDieType,
      result: null,
      isRolling: false,
    };
    setTray(prev => [...prev, newDie]);
  };

  const handleRemoveDie = (id: string) => {
    setTray(prev => prev.filter(die => die.id !== id));
  };

  const handleClearTray = () => {
    setTray([]);
    setLastRoll(null);
  };
  
  const handleClearHistory = () => {
    setHistory([]);
  };
  
  const rollKarmicDie = (dieType: DieType): number => {
    const roll1 = rollDie(dieType);
    const roll2 = rollDie(dieType);
    let result: number;
    
    if (karmaScoreRef.current <= -KARMA_THRESHOLD) {
      result = Math.max(roll1, roll2); // Bad luck, help the player
    } else if (karmaScoreRef.current >= KARMA_THRESHOLD) {
      result = Math.min(roll1, roll2); // Good luck, hinder the player
    } else {
      result = roll1; // Neutral karma, standard roll
    }

    // Update karma score
    if (dieType !== 'df') {
        const sides = parseInt(dieType.replace(/v\s\w+$/, '').substring(1), 10);
        if (!isNaN(sides)) {
            const average = (sides + 1) / 2;
            if (result > average) {
                karmaScoreRef.current = Math.min(KARMA_CLAMP, karmaScoreRef.current + 1);
            } else if (result < average) {
                karmaScoreRef.current = Math.max(-KARMA_CLAMP, karmaScoreRef.current - 1);
            }
        }
    } else { // Handle 'df' karma
        if (result > 0) karmaScoreRef.current = Math.min(KARMA_CLAMP, karmaScoreRef.current + 1);
        if (result < 0) karmaScoreRef.current = Math.max(-KARMA_CLAMP, karmaScoreRef.current - 1);
    }

    return result;
  };

  const handleRollAll = () => {
    if (tray.length === 0) return;
    setIsRolling(true);
    setTray(prev => prev.map(die => ({ ...die, isRolling: true, result: null })));
    
    const isVampireRoll = tray.some(die => isVampireDie(die.type));

    setTimeout(() => {
      const newTray = tray.map(die => ({ ...die, result: isKarmic ? rollKarmicDie(die.type) : rollDie(die.type) }));
      
      const rollCounts: { [key in DieType]?: number } = {};
      tray.forEach(d => { rollCounts[d.type] = (rollCounts[d.type] || 0) + 1; });
      const rollString = Object.entries(rollCounts).map(([type, count]) => `${count}${type}`).join(' + ');

      let newHistoryEntry: RollHistoryEntry;

      if (isVampireRoll) {
          let successes = 0;
          let tensCount = 0;
          let bloodTensCount = 0;
          let bloodOnesCount = 0;
          
          const vtmDiceInRoll = newTray.filter(die => isVampireDie(die.type));

          vtmDiceInRoll.forEach(die => {
              if (die.result! >= 6 && die.result! <= 9) {
                  successes += 1;
              } else if (die.result === 10) {
                  successes += 2;
                  tensCount++;
                  if (die.type === 'd10v Blood') bloodTensCount++;
              } else if (die.result === 1) {
                  if (die.type === 'd10v Blood') bloodOnesCount++;
              }
          });
          
          let outcome: VampireOutcome = 'Failure';
          if (successes > 0) {
              outcome = 'Success';
              if (tensCount >= 2) {
                  outcome = (bloodTensCount > 0) ? 'Messy Critical' : 'Critical Success';
              }
          } else { // No successes
              if (bloodOnesCount > 0) {
                  outcome = 'Bestial Failure';
              }
          }

          newHistoryEntry = {
              id: generateUniqueId(),
              roll: rollString,
              results: newTray.map(d => ({ type: d.type, value: d.result! })),
              successes: successes,
              outcome: outcome,
              timestamp: new Date().toLocaleString(),
              isKarmic: isKarmic,
          };
      } else { // Normal Roll
          let numericTotal = 0;
          const results = newTray.map(d => {
              const value = d.result!;
              // Don't sum 'df' results to the main total by default, as they are interpreted differently
              if (d.type !== 'df') {
                  numericTotal += value;
              }
              return { type: d.type, value };
          });
          
          newHistoryEntry = {
              id: generateUniqueId(),
              roll: rollString,
              results: results,
              total: numericTotal,
              timestamp: new Date().toLocaleString(),
              isKarmic: isKarmic,
          };
      }
      
      setTray(newTray.map(d => ({...d, isRolling: false})));
      setLastRoll(newHistoryEntry);
      setHistory(prev => [newHistoryEntry, ...prev].slice(0, 50)); // Keep last 50 rolls
      setIsRolling(false);
    }, 1200); // Animation duration
  };
  
  const sectionClasses = `${currentThemeStyles.dashboardSectionClasses} p-4 rounded-lg`;
  const isVampireRollActive = tray.some(die => isVampireDie(die.type));
  const karmicDiceBorderClass = currentThemeStyles.cardTitleBarClasses.includes('border-black') ? 'border-black/20 dark:border-white/10' : (currentThemeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0].replace('border-b','border-t') || 'border-gray-300 dark:border-gray-700');

  return (
    <>
      <div className={`${currentThemeStyles.cardClasses} flex flex-col h-screen max-h-screen overflow-y-auto custom-scrollbar`}>
        <div className={`${currentThemeStyles.cardTitleBarClasses} flex-shrink-0 flex items-center justify-between`}>
           <div className="flex items-center">
            <WindowControls />
            <h2 className="font-bold text-sm flex items-center ml-2">
              <MaterialDiceIcon className="w-4 h-4 mr-2" />
              {translations['diceRoller.title'] || "Rolador de Dados"}
            </h2>
          </div>
          <div className="flex items-center space-x-1">
            <button
                onClick={onMinimize}
                className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
                aria-label={translations['diceRoller.minimizeWindow'] || "Minimizar Rolador de Dados"}
                title={translations['diceRoller.minimizeWindow'] || "Minimizar Rolador de Dados"}
            >
                <MaterialKeyboardArrowDownIcon className="w-4 h-4" />
            </button>
            <button
                onClick={onClose}
                className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
                aria-label={translations['diceRoller.closeWindowLabel'] || "Fechar Rolador de Dados"}
                title={translations['diceRoller.closeWindowTitle'] || "Fechar Rolador de Dados"}
            >
                <MaterialCloseIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 flex-grow">
          {/* Main Content: Tray & Results */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className={`${sectionClasses} flex-grow flex flex-col`}>
              <h3 className="font-semibold mb-2 flex-shrink-0">{translations['diceRoller.tray'] || "Mesa de Rolagem"}</h3>
              <div className="flex-grow flex flex-col items-center">
                <div className="flex flex-wrap items-center justify-center p-2 min-h-[300px] bg-black/10 dark:bg-white/5 rounded-md custom-scrollbar overflow-y-auto w-full">
                  {tray.length > 0 ? (
                    tray.map(die => (
                      <Die 
                        key={die.id}
                        type={die.type}
                        result={die.result}
                        isRolling={isRolling}
                        onRemove={() => handleRemoveDie(die.id)}
                        themeStyles={currentThemeStyles}
                      />
                    ))
                  ) : (
                    <p className="text-sm opacity-60 text-center">{translations['diceRoller.noDice'] || "Adicione um ou mais dados para rolar."}</p>
                  )}
                </div>
                {isVampireRollActive && (
                  <p className="text-xs text-center opacity-70 mt-2 flex-shrink-0">
                    {translations['diceRoller.vampireSystemHint'] || "Sistema Vampiro: Contagem de Sucessos (6+), Críticos (10 = 2s)"}
                  </p>
                )}
              </div>
            </div>
            {lastRoll && (
              <div className={`${sectionClasses} flex-shrink-0`}>
                  <h3 className="font-semibold mb-2">{translations['diceRoller.results'] || "Resultados"}</h3>
                  {lastRoll.successes !== undefined ? (
                    <div className="text-center space-y-1">
                      <p className="text-xl">
                        <span className="font-bold text-2xl mr-2">{translations['diceRoller.successes'] || "Sucessos:"}</span>
                        <span className={`text-4xl font-bold ${currentThemeStyles.welcomeGradientClasses}`}>{lastRoll.successes}</span>
                      </p>
                      <p className="text-lg font-semibold">
                        <span className="opacity-90">{translations['diceRoller.outcome'] || "Resultado:"} </span>
                        <span className={`${lastRoll.outcome === 'Bestial Failure' || lastRoll.outcome === 'Messy Critical' ? 'text-red-500 dark:text-red-400' : ''}`}>
                          {translations[`diceRoller.${lastRoll.outcome?.toLowerCase().replace(/\s+/g, '') || 'failure'}`] || lastRoll.outcome}
                        </span>
                      </p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <p className="text-xl">
                        <span className="font-bold text-2xl mr-2">{translations['diceRoller.total'] || "Total:"}</span>
                        <span className={`text-4xl font-bold ${currentThemeStyles.welcomeGradientClasses}`}>{lastRoll.total}</span>
                      </p>
                    </div>
                  )}
                  <p className="text-xs opacity-80 mt-2 text-center break-words">
                    {lastRoll.results.map(r => `${r.type.toUpperCase()}: ${r.value}`).join(' | ')}
                  </p>
              </div>
            )}
          </div>

          {/* Controls & History */}
          <div className="flex flex-col gap-4">
            <div className={`${sectionClasses} flex-shrink-0`}>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={selectedDieType}
                  onChange={(e) => setSelectedDieType(e.target.value as DieType)}
                  className={currentThemeStyles.searchInputClasses}
                  aria-label={translations['diceRoller.selectDie'] || "Selecione um dado"}
                >
                  {DICE_TYPES.map(type => <option key={type} value={type}>{type.toUpperCase()}</option>)}
                </select>
                <button onClick={handleAddDie} className={currentThemeStyles.secondaryButtonClasses}>{translations['diceRoller.addDie'] || "Adicionar Dado"}</button>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button onClick={handleRollAll} className={currentThemeStyles.primaryButtonClasses} disabled={isRolling || tray.length === 0}>{translations['diceRoller.rollAll'] || "Rolar Tudo"}</button>
                <button onClick={handleClearTray} className={currentThemeStyles.secondaryButtonClasses}>{translations['diceRoller.clearTray'] || "Limpar Mesa"}</button>
              </div>
              <div className={`mt-3 pt-3 border-t ${karmicDiceBorderClass}`}>
                  <label className="flex items-center space-x-2 text-sm cursor-pointer">
                      <input
                          type="checkbox"
                          checked={isKarmic}
                          onChange={(e) => setIsKarmic(e.target.checked)}
                          className={`form-checkbox h-4 w-4 rounded focus:ring-opacity-50 ${currentThemeStyles.primaryButtonClasses.match(/focus:ring-(.+?)(?:\s|$|\[)/)?.[0] || 'focus:ring-indigo-500'} ${currentThemeStyles.text.startsWith('text-white') || currentThemeStyles.text === '#FFFFFF' ? 'text-indigo-300 border-gray-600' : 'text-indigo-600 border-gray-300'}`}
                      />
                      <span>{translations['diceRoller.karmicDice'] || 'Dados Cármicos'}</span>
                      <span 
                          onMouseEnter={(e) => showTooltip(translations['diceRoller.karmicDiceTooltip'] || 'Equilibra sutilmente as rolagens para evitar sequências extremas de sorte ou azar. Favorece resultados mais altos quando você está com azar e mais baixos quando está com sorte.', e)}
                          onMouseLeave={hideTooltip}
                          className="flex items-center"
                      >
                        <MaterialInfoIcon className="w-4 h-4 opacity-70"/>
                      </span>
                  </label>
              </div>
            </div>

            <div className={`${sectionClasses} flex-grow flex flex-col min-h-[600px]`}>
              <div className="flex justify-between items-center mb-2 flex-shrink-0">
                <h3 className="font-semibold">{translations['diceRoller.history'] || "Histórico"}</h3>
                {history.length > 0 && (
                  <button onClick={handleClearHistory} className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !text-xs`}>{translations['diceRoller.clearHistory'] || "Limpar Histórico"}</button>
                )}
              </div>
              <div className="flex-grow overflow-y-auto custom-scrollbar -mr-2 pr-2">
                {history.length > 0 ? (
                  <ul className="space-y-2 text-xs">
                    {history.map(entry => (
                      <li key={entry.id} className="p-2 bg-black/5 dark:bg-white/5 rounded">
                        <p className="font-bold">
                          {translations['diceRoller.rollOf'] || "Rolagem de"} {entry.roll}
                          {entry.isKarmic && <span className="ml-2 text-xs opacity-70 italic">({translations['diceRoller.karmicRoll'] || "Cármico"})</span>}
                        </p>
                        {entry.successes !== undefined ? (
                          <p><span className="opacity-80">{translations['diceRoller.successes'] || "Sucessos:"}</span> {entry.successes} ({translations[`diceRoller.${entry.outcome?.toLowerCase().replace(/\s+/g, '') || 'failure'}`] || entry.outcome})</p>
                        ) : (
                          <p><span className="opacity-80">{translations['diceRoller.total'] || "Total:"}</span> {entry.total}</p>
                        )}
                        <p className="opacity-60 text-[10px]">{entry.timestamp}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm opacity-60 text-center pt-8">{translations['diceRoller.noHistory'] || "Nenhuma rolagem no histórico."}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <SimpleTooltip
          isVisible={isTooltipVisible}
          text={tooltipText}
          position={tooltipPosition}
          themeStyles={currentThemeStyles}
      />
    </>
  );
};
