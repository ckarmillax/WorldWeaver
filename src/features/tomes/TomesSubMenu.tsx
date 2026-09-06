import React, { useState, useEffect, useRef } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import {
  MaterialPublicIcon, MaterialMapIcon, MaterialTranslateIcon, MaterialMenuBookIcon,
  MaterialPetsIcon, MaterialGroupsIcon, MaterialLanIcon, MaterialShieldIcon,
  MaterialAutoStoriesIcon, MaterialSwordsIcon, MaterialDiamondIcon, MaterialSmartToyIcon,
  MaterialCalendarMonthIcon, MaterialHistoryEduIcon,
  MaterialPestControlRodentIcon, MaterialForestIcon, MaterialPsychologyIcon,
  MaterialScienceIcon, MaterialFilterVintageIcon, MaterialGrassIcon,
  MaterialRestaurantMenuIcon, MaterialBugReportIcon, MaterialTreasureChestIcon, MaterialCoinsIcon,
  MaterialToolboxIcon, MaterialBuildIcon, 
  MaterialInfoIcon,
} from '@/shared/components/MaterialIcons';
import { TomesIntroPhaseType, ThemeName, ThemeMode, Translations } from '@/core/types';
import TomesIntroScreen from '@/features/tomes/TomesIntroScreen';
import SimpleTooltip from '@/shared/components/SimpleTooltip'; // Import the new SimpleTooltip
import ActiveWorldBar from '@/shared/components/ActiveWorldBar';

interface TomesSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onSelectSubMenuOption: (optionKey: string) => void;
  activeThemeName: ThemeName;
  themeMode: ThemeMode;
  onSetTomesIntroActive: (isActive: boolean) => void;
  skipIntro?: boolean;
  activeUserId: number | null;
}

interface SubMenuOption {
  key: string;
  titleKey: string;
  descriptionKey: string;
  icon: React.FC<React.SVGProps<SVGSVGElement> & { className?: string; title?: string }>;
  iconColorClass?: string;
}

interface ThematicCategory {
  key: string;
  titleKey: string;
  descriptionKey: string; 
  icon: React.FC<React.SVGProps<SVGSVGElement> & { className?: string; title?: string; style?: React.CSSProperties }>;
  iconColorClass?: string; 
  options: SubMenuOption[];
}

const allTomeOptions: SubMenuOption[] = [
  { key: 'geogravario', titleKey: 'tomesSubMenu.geogravario.title', descriptionKey: 'tomesSubMenu.geogravario.description', icon: MaterialPublicIcon, iconColorClass: 'text-green-500' },
  { key: 'cartografario', titleKey: 'tomesSubMenu.cartografario.title', descriptionKey: 'tomesSubMenu.cartografario.description', icon: MaterialMapIcon, iconColorClass: 'text-blue-500' },
  { key: 'glossario', titleKey: 'tomesSubMenu.glossario.title', descriptionKey: 'tomesSubMenu.glossario.description', icon: MaterialMenuBookIcon, iconColorClass: 'text-yellow-700' },
  { key: 'bestiario', titleKey: 'tomesSubMenu.bestiario.title', descriptionKey: 'tomesSubMenu.bestiario.description', icon: MaterialPetsIcon, iconColorClass: 'text-orange-500' },
  { key: 'cultuario', titleKey: 'tomesSubMenu.cultuario.title', descriptionKey: 'tomesSubMenu.cultuario.description', icon: MaterialGroupsIcon, iconColorClass: 'text-teal-500' },
  { key: 'nexuario', titleKey: 'tomesSubMenu.nexuario.title', descriptionKey: 'tomesSubMenu.nexuario.description', icon: MaterialLanIcon, iconColorClass: 'text-indigo-500' },
  { key: 'guildario', titleKey: 'tomesSubMenu.guildario.title', descriptionKey: 'tomesSubMenu.guildario.description', icon: MaterialShieldIcon, iconColorClass: 'text-gray-500' },
  { key: 'grimorio', titleKey: 'tomesSubMenu.grimorio.title', descriptionKey: 'tomesSubMenu.grimorio.description', icon: MaterialAutoStoriesIcon, iconColorClass: 'text-purple-600' },
  { key: 'arsenalario', titleKey: 'tomesSubMenu.arsenalario.title', descriptionKey: 'tomesSubMenu.arsenalario.description', icon: MaterialSwordsIcon, iconColorClass: 'text-red-600' },
  { key: 'relicario', titleKey: 'tomesSubMenu.relicario.title', descriptionKey: 'tomesSubMenu.relicario.description', icon: MaterialTreasureChestIcon, iconColorClass: 'text-amber-700' },
  { key: 'monetario', titleKey: 'tomesSubMenu.monetario.title', descriptionKey: 'tomesSubMenu.monetario.description', icon: MaterialCoinsIcon, iconColorClass: 'text-yellow-600' },
  { key: 'lapidario', titleKey: 'tomesSubMenu.lapidario.title', descriptionKey: 'tomesSubMenu.lapidario.description', icon: MaterialDiamondIcon, iconColorClass: 'text-cyan-500' },
  { key: 'maquinario', titleKey: 'tomesSubMenu.maquinario.title', descriptionKey: 'tomesSubMenu.maquinario.description', icon: MaterialSmartToyIcon, iconColorClass: 'text-blue-600' },
  { key: 'calendario', titleKey: 'tomesSubMenu.calendario.title', descriptionKey: 'tomesSubMenu.calendario.description', icon: MaterialCalendarMonthIcon, iconColorClass: 'text-sky-500' },
  { key: 'ecossistario', titleKey: 'tomesSubMenu.ecossistario.title', descriptionKey: 'tomesSubMenu.ecossistario.description', icon: MaterialForestIcon, iconColorClass: 'text-green-600' },
  { key: 'boticario', titleKey: 'tomesSubMenu.boticario.title', descriptionKey: 'tomesSubMenu.boticario.description', icon: MaterialScienceIcon, iconColorClass: 'text-lime-600' },
  { key: 'alquimiario', titleKey: 'tomesSubMenu.alquimiario.title', descriptionKey: 'tomesSubMenu.alquimiario.description', icon: MaterialFilterVintageIcon, iconColorClass: 'text-yellow-500' },
  { key: 'herbario', titleKey: 'tomesSubMenu.herbario.title', descriptionKey: 'tomesSubMenu.herbario.description', icon: MaterialGrassIcon, iconColorClass: 'text-green-700' },
  { key: 'receituario', titleKey: 'tomesSubMenu.receituario.title', descriptionKey: 'tomesSubMenu.receituario.description', icon: MaterialRestaurantMenuIcon, iconColorClass: 'text-red-500' },
  { key: 'pragario', titleKey: 'tomesSubMenu.pragario.title', descriptionKey: 'tomesSubMenu.pragario.description', icon: MaterialBugReportIcon, iconColorClass: 'text-pink-600' },
  { key: 'literario', titleKey: 'tomesSubMenu.literario.title', descriptionKey: 'tomesSubMenu.literario.description', icon: MaterialHistoryEduIcon, iconColorClass: 'text-teal-600' },
  { key: 'marcialario', titleKey: 'tomesSubMenu.marcialario.title', descriptionKey: 'tomesSubMenu.marcialario.description', icon: MaterialHistoryEduIcon, iconColorClass: 'text-red-700' },
];

const thematicCategories: ThematicCategory[] = [
  {
    key: 'codex_mundus',
    titleKey: 'tomesSubMenu.category.codex_mundus.title', 
    descriptionKey: 'tomesSubMenu.category.codex_mundus.description', 
    icon: MaterialPublicIcon, iconColorClass: 'text-sky-500',
    options: allTomeOptions.filter(opt => ['geogravario', 'cartografario', 'ecossistario', 'calendario'].includes(opt.key))
  },
  {
    key: 'codex_culturae', 
    titleKey: 'tomesSubMenu.category.codex_culturae.title', 
    descriptionKey: 'tomesSubMenu.category.codex_culturae.description', 
    icon: MaterialGroupsIcon, iconColorClass: 'text-orange-500',
    options: allTomeOptions.filter(opt => ['cultuario', 'nexuario', 'guildario', 'literario'].includes(opt.key))
  },
  {
    key: 'codex_naturae', 
    titleKey: 'tomesSubMenu.category.codex_naturae.title', 
    descriptionKey: 'tomesSubMenu.category.codex_naturae.description', 
    icon: MaterialGrassIcon, iconColorClass: 'text-green-500', 
    options: allTomeOptions.filter(opt => ['bestiario', 'herbario', 'lapidario'].includes(opt.key)) 
  },
  {
    key: 'codex_arcanum', 
    titleKey: 'tomesSubMenu.category.codex_arcanum.title', 
    descriptionKey: 'tomesSubMenu.category.codex_arcanum.description', 
    icon: MaterialAutoStoriesIcon, iconColorClass: 'text-purple-500',
    options: allTomeOptions.filter(opt => ['glossario', 'grimorio', 'pragario', 'marcialario', 'alquimiario'].includes(opt.key))
  },
  {
    key: 'codex_artificii', 
    titleKey: 'tomesSubMenu.category.codex_artificii.title', 
    descriptionKey: 'tomesSubMenu.category.codex_artificii.description', 
    icon: MaterialBuildIcon, iconColorClass: 'text-slate-500',
    options: allTomeOptions.filter(opt => ['arsenalario', 'relicario', 'monetario', 'maquinario', 'boticario', 'receituario'].includes(opt.key))
  },
];


const TomesSubMenu: React.FC<TomesSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onSelectSubMenuOption,
  activeThemeName,
  themeMode,
  onSetTomesIntroActive,
  skipIntro,
  activeUserId,
}) => {
  const [tomesIntroPhase, setTomesIntroPhase] = useState<TomesIntroPhaseType>(
    skipIntro ? TomesIntroPhaseType.ShowModuleContent : TomesIntroPhaseType.Initial
  );

  const [tooltipText, setTooltipText] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const pressTimerRef = useRef<number | undefined>(undefined);
  const longPressTriggeredRef = useRef(false);
  const touchMoveDetectedRef = useRef(false);
  const currentTooltipTargetIdRef = useRef<string | null>(null);


  useEffect(() => {
    onSetTomesIntroActive(tomesIntroPhase < TomesIntroPhaseType.ShowModuleContent);
  }, [tomesIntroPhase, onSetTomesIntroActive]);

  useEffect(() => {
    if (tomesIntroPhase === TomesIntroPhaseType.ShowModuleContent) {
      return;
    }
    let timerId: number | undefined;
    switch (tomesIntroPhase) {
      case TomesIntroPhaseType.Initial:
        timerId = window.setTimeout(() => setTomesIntroPhase(TomesIntroPhaseType.ShowName), 50);
        break;
      case TomesIntroPhaseType.ShowName:
        timerId = window.setTimeout(() => setTomesIntroPhase(TomesIntroPhaseType.ShowSlogan), 2000);
        break;
      case TomesIntroPhaseType.ShowSlogan:
        timerId = window.setTimeout(() => setTomesIntroPhase(TomesIntroPhaseType.FadeOut), 6000);
        break;
      case TomesIntroPhaseType.FadeOut:
        timerId = window.setTimeout(() => setTomesIntroPhase(TomesIntroPhaseType.ShowModuleContent), 1500);
        break;
    }
    return () => { if (timerId) clearTimeout(timerId); };
  }, [tomesIntroPhase]);

  const showTooltip = (text: string, event: React.MouseEvent | React.FocusEvent | React.TouchEvent<HTMLButtonElement>) => {
    let x = 0, y = 0;
    const targetId = (event.currentTarget as HTMLElement)?.id || null;
    currentTooltipTargetIdRef.current = targetId;

    if ('clientX' in event) { // MouseEvent
      x = event.clientX;
      y = event.clientY;
    } else if ('touches' in event && event.touches.length > 0) { // TouchEvent
      x = event.touches[0].clientX;
      y = event.touches[0].clientY;
    } else if ('getBoundingClientRect' in event.currentTarget) { // FocusEvent
      const rect = event.currentTarget.getBoundingClientRect();
      x = rect.left; 
      y = rect.top - 10; // Position above by default for focus
      if (y < 0) y = rect.bottom + 10;
    }
    setTooltipText(text);
    setTooltipPosition({ x, y });
    setIsTooltipVisible(true);
  };

  const hideTooltip = () => {
    setIsTooltipVisible(false);
    setTooltipText(null);
    currentTooltipTargetIdRef.current = null;
  };

  const handlePressStart = (event: React.MouseEvent<HTMLButtonElement> | React.TouchEvent<HTMLButtonElement>, descriptionKey: string) => {
    if ((event as React.MouseEvent<HTMLButtonElement>).button && (event as React.MouseEvent<HTMLButtonElement>).button !== 0) return; 
    
    touchMoveDetectedRef.current = false;
    longPressTriggeredRef.current = false;
    if (pressTimerRef.current) clearTimeout(pressTimerRef.current);

    const text = translations[descriptionKey] || descriptionKey;
    pressTimerRef.current = window.setTimeout(() => { 
      if (!touchMoveDetectedRef.current) {
        showTooltip(text, event);
        longPressTriggeredRef.current = true;
      }
    }, 500); 
  };

  const handlePressEnd = () => {
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = undefined;
    }
  };

  const handleTouchMove = () => {
    touchMoveDetectedRef.current = true;
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = undefined;
    }
    hideTooltip();
  };
  
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>, optionKey: string) => {
    if (longPressTriggeredRef.current) {
      event.preventDefault(); 
      longPressTriggeredRef.current = false; 
      return;
    }
    onSelectSubMenuOption(optionKey);
  };


  if (tomesIntroPhase < TomesIntroPhaseType.ShowModuleContent) {
    return <TomesIntroScreen
              currentPhase={tomesIntroPhase}
              themeStyles={currentThemeStyles}
              activeThemeName={activeThemeName}
              themeMode={themeMode}
            />;
  }
  
  const categoryTitleTextClass = currentThemeStyles.dashboardSectionHeaderTextClasses.match(/text-\S+/)?.[0] || currentThemeStyles.text;
  
  const infoBox = (
    <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
        <MaterialInfoIcon className="w-8 h-8 mb-3" />
        <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para continuar."}</p>
    </div>
  );

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm">{translations['tomesSubMenu.title'] || "Tomos da Criação"}</h2>
          <button
            onClick={() => onGoBack()}
            className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
            aria-label={translations['general.goBack'] || "Voltar"}
            title={translations['general.goBack'] || "Voltar"}
          >
            {translations['general.goBack'] || "Voltar"}
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar`}>
          {activeUserId === null ? infoBox : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <ActiveWorldBar activeUserId={activeUserId} theme={currentThemeStyles} />
              </div>
              {thematicCategories.map((category, catIndex) => (
                <section key={category.key} aria-labelledby={`category-title-${category.key}`}>
                  <div className="mb-3">
                    <h3
                      id={`category-title-${category.key}`}
                      className={`text-lg sm:text-xl font-semibold mb-1 flex items-center ${categoryTitleTextClass}`}
                    >
                      <category.icon className={`w-5 h-5 mr-2.5 ${category.iconColorClass || (currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : '') }`} style={!currentThemeStyles.text.startsWith('text-') && !category.iconColorClass ? { color: currentThemeStyles.text } : {}}/>
                      {translations[category.titleKey] || category.titleKey}
                    </h3>
                    <p className="text-xs opacity-80 leading-tight pl-8">{translations[category.descriptionKey] || category.descriptionKey}</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {category.options.map((option) => {
                      const tooltipId = `tooltip-tomes-${option.key}`;
                      const descriptionText = translations[option.descriptionKey] || option.descriptionKey;
                      return (
                        <button
                          id={`tome-option-${option.key}`}
                          key={option.key}
                          onClick={(e) => handleClick(e, option.key)}
                          onMouseEnter={(e) => showTooltip(descriptionText, e)}
                          onMouseLeave={hideTooltip}
                          onFocus={(e) => showTooltip(descriptionText, e)}
                          onBlur={hideTooltip}
                          onMouseDown={(e) => handlePressStart(e, option.descriptionKey)}
                          onMouseUp={handlePressEnd}
                          onTouchStart={(e) => handlePressStart(e, option.descriptionKey)}
                          onTouchEnd={handlePressEnd}
                          onTouchMove={handleTouchMove}
                          className={`${currentThemeStyles.secondaryButtonClasses} w-full flex items-start text-left space-x-3 p-3 h-full`}
                          aria-label={translations[option.titleKey] || option.titleKey}
                          aria-describedby={isTooltipVisible && currentTooltipTargetIdRef.current === `tome-option-${option.key}` ? tooltipId : undefined}
                        >
                          <option.icon className={`w-6 h-6 flex-shrink-0 mt-1 ${option.iconColorClass || (currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : '') }`} style={!currentThemeStyles.text.startsWith('text-') && !option.iconColorClass ? { color: currentThemeStyles.text } : {}} />
                          <span className="flex flex-col">
                            <span className="font-semibold">{translations[option.titleKey] || option.titleKey}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {catIndex < thematicCategories.length -1 && (
                    <hr className={`my-6 ${currentThemeStyles.cardTitleBarClasses.includes('border-black') ? 'border-black/20 dark:border-white/10' : (currentThemeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0].replace('border-b', 'border-t') || 'border-gray-300 dark:border-gray-700')}`}/>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
      <SimpleTooltip
        id={currentTooltipTargetIdRef.current ? `tooltip-tomes-${currentTooltipTargetIdRef.current.replace('tome-option-', '')}` : undefined}
        isVisible={isTooltipVisible}
        text={tooltipText}
        position={tooltipPosition}
        themeStyles={currentThemeStyles}
      />
    </>
  );
};

export default TomesSubMenu;
