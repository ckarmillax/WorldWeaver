import { useState, useCallback } from 'react';
import type { MainApplicationView } from '@/core/types';

type ModuleGroupName = 'tomes' | 'characters' | 'rpgSheets' | 'interactiveBook' | 'forms' | 'cardWeaver';

const MODULE_VIEWS_CONFIG: Record<ModuleGroupName, { views: MainApplicationView[] }> = {
  tomes: { views: ['tomesSubMenu', 'tomesExplorer', 'worldsSubMenu', 'worldCreator', 'worldViewer', 'cartografarioSubMenu', 'mapCreator', 'mapViewer', 'ecossistarioSubMenu', 'herbarioSubMenu', 'plantCreator', 'herbariumCreator', 'herbariumViewer', 'herbariumDetailViewer', 'calendarioSubMenu', 'calendarCreator', 'calendarViewer', 'timeCreator', 'timeViewer', 'eventCreator', 'eventViewer', 'chronologicalEventViewer', 'biomesSubMenu', 'biomeCreator', 'biomeViewer', 'glossarySubMenu', 'glossaryCreator', 'glossaryViewer', 'culturesSubMenu', 'cultureCreator', 'cultureViewer', 'literarioSubMenu', 'obraCreator', 'obraViewer', 'monetarioSubMenu', 'currencyCreator', 'currencyViewer', 'bestiarioSubMenu', 'creatureCreator', 'creatureViewer', 'creatureViewModal', 'boticarioSubMenu', 'alquimiarioSubMenu', 'relicarioSubMenu'] },
  characters: { views: ['characterSubMenu', 'characterCreator', 'characterStudio'] },
  rpgSheets: { views: ['rpgSheetsSubMenu', 'rpgSheets'] },
  interactiveBook: { views: ['interactiveBookSubMenu', 'interactiveBookEditor'] },
  forms: { views: ['formsSubMenu', 'formCreator', 'formLibraryViewer', 'formViewer'] },
  cardWeaver: { views: ['cardWeaverStudio'] },
};

function getModuleGroup(view: MainApplicationView | null): ModuleGroupName | null {
  if (!view) return null;
  for (const groupName in MODULE_VIEWS_CONFIG) {
    if (MODULE_VIEWS_CONFIG[groupName as ModuleGroupName].views.includes(view)) {
      return groupName as ModuleGroupName;
    }
  }
  return null;
}

/**
 * Hook que gerencia as 6 flags de intro dos módulos.
 * Cada intro é desativada automaticamente ao navegar para fora do módulo.
 */
export function useIntroFlags() {
  const [isTcgIntroActive, setIsTcgIntroActive] = useState(false);
  const [isTomesIntroActive, setIsTomesIntroActive] = useState(false);
  const [isCharacterIntroActive, setIsCharacterIntroActive] = useState(false);
  const [isRPGSheetsIntroActive, setIsRPGSheetsIntroActive] = useState(false);
  const [isInteractiveBookIntroActive, setIsInteractiveBookIntroActive] = useState(false);
  const [isFormsIntroActive, setIsFormsIntroActive] = useState(false);

  /** Chamado pelo navigateTo para desativar intros fora de contexto */
  const resetIntrosForView = useCallback((view: MainApplicationView) => {
    if (getModuleGroup(view) !== 'cardWeaver') setIsTcgIntroActive(false);
    if (getModuleGroup(view) !== 'tomes') setIsTomesIntroActive(false);
    if (getModuleGroup(view) !== 'characters') setIsCharacterIntroActive(false);
    if (getModuleGroup(view) !== 'rpgSheets') setIsRPGSheetsIntroActive(false);
    if (getModuleGroup(view) !== 'interactiveBook') setIsInteractiveBookIntroActive(false);
    if (getModuleGroup(view) !== 'forms') setIsFormsIntroActive(false);
  }, []);

  return {
    isTcgIntroActive, setIsTcgIntroActive,
    isTomesIntroActive, setIsTomesIntroActive,
    isCharacterIntroActive, setIsCharacterIntroActive,
    isRPGSheetsIntroActive, setIsRPGSheetsIntroActive,
    isInteractiveBookIntroActive, setIsInteractiveBookIntroActive,
    isFormsIntroActive, setIsFormsIntroActive,
    resetIntrosForView,
  };
}
