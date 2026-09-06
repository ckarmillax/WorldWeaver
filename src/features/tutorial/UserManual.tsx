
import React, { useState, useEffect, useRef } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { UserManualCategory, UserManualSection, Translations, ThemeMode } from '@/core/types'; // Added Translations, ThemeMode
import { userManualContent } from '@/features/tutorial/userManualData';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialIcon, MaterialMenuBookIcon, MaterialKeyboardArrowDownIcon, MaterialCloseIcon } from '@/shared/components/MaterialIcons'; 
import { tailwindColorToHex, calculateBrightness, getContrastingTextColor } from '@/core/utils/colorUtils';

interface UserManualProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; 
  onGoBack: () => void; // Kept for now, though might be replaced by onCloseCompletely logic. Or remove if unused.
  onMinimizeGlobally: () => void; 
  onCloseCompletely: () => void; // New prop for full close
  themeMode: ThemeMode;
}

const highlightedContentCategoryTitleKeys: string[] = ['userManual.introduction.title', 'userManual.dashboard_guide.title', 'userManual.tomes_guide.title', 'userManual.character_creator_guide.title', 'userManual.settings_guide.title'];

const UserManual: React.FC<UserManualProps> = ({ 
  currentThemeStyles, 
  translations, 
  onGoBack, // This might become unused depending on how MainApplication handles the new onCloseCompletely
  onMinimizeGlobally, 
  onCloseCompletely, 
  themeMode 
}) => {
  const [selectedCategory, setSelectedCategory] = useState<UserManualCategory | null>(userManualContent[0] || null);
  const [selectedSection, setSelectedSection] = useState<UserManualSection | null>(
    userManualContent[0]?.sections[0] || null
  );
  const [isNavSidebarOpen, setIsNavSidebarOpen] = useState(true); 
  const contentAreaRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    if (!selectedCategory && userManualContent.length > 0) {
      setSelectedCategory(userManualContent[0]);
      if (userManualContent[0].sections.length > 0) {
        setSelectedSection(userManualContent[0].sections[0]);
      }
    }
  }, []);
  
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) { 
        setIsNavSidebarOpen(false);
      } else {
        setIsNavSidebarOpen(true);
      }
    };
    handleResize(); 
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);


  const handleSelectSection = (category: UserManualCategory, section: UserManualSection) => {
    setSelectedCategory(category);
    setSelectedSection(section);
    if (window.innerWidth < 768 ) { 
      setIsNavSidebarOpen(false);
    }
  };
  
  const handleSelectCategory = (category: UserManualCategory) => {
    setSelectedCategory(category);
    if (category.sections.length > 0) {
        setSelectedSection(category.sections[0]);
    } else {
        setSelectedSection(null);
    }
     if (window.innerWidth < 768 && category.sections.length === 0) { 
      setIsNavSidebarOpen(false);
    }
  };
  
  const handleCloseCompletely = () => {
    onCloseCompletely(); 
  };


  const manualContainerClasses = `${currentThemeStyles.cardClasses} flex flex-col h-screen max-h-screen overflow-hidden`;
  
  const sidebarBaseBg = currentThemeStyles.bodyBg; 
  const sidebarEffectiveTextColor = currentThemeStyles.text; 
  const sidebarTextColorIsClass = sidebarEffectiveTextColor.startsWith('text-');

  let mainContentBg = currentThemeStyles.cardClasses.match(/bg-\[(#[0-9a-fA-F]{3,6})\]/)?.[1] || 
                      currentThemeStyles.cardClasses.match(/bg-([a-zA-Z]+-\d{2,3})/)?.[0] || 
                      currentThemeStyles.bodyBg; 

  if (!mainContentBg.startsWith('bg-') && !mainContentBg.startsWith('#') && !mainContentBg.startsWith('rgb')) {
    mainContentBg = themeMode === 'dark' ? 'bg-gray-800' : 'bg-white'; 
  }
  
  const effectiveContentTextColor = currentThemeStyles.text;
  const contentTextColorIsClass = effectiveContentTextColor.startsWith('text-');

  const proseStyle: React.CSSProperties & Record<string, string | undefined> = {
    color: contentTextColorIsClass ? undefined : effectiveContentTextColor,
  };

  let isEffectiveContentTextDark = false;
  if (contentTextColorIsClass) {
    isEffectiveContentTextDark = effectiveContentTextColor.includes('black') || 
                                effectiveContentTextColor.includes('gray-7') || effectiveContentTextColor.includes('gray-8') || effectiveContentTextColor.includes('gray-9') ||
                                effectiveContentTextColor.includes('slate-7') || effectiveContentTextColor.includes('slate-8') || effectiveContentTextColor.includes('slate-9') ||
                                effectiveContentTextColor.includes('zinc-7') || effectiveContentTextColor.includes('zinc-8') || effectiveContentTextColor.includes('zinc-9') ||
                                effectiveContentTextColor.includes('neutral-7') || effectiveContentTextColor.includes('neutral-8') || effectiveContentTextColor.includes('neutral-9') ||
                                effectiveContentTextColor.includes('stone-7') || effectiveContentTextColor.includes('stone-8') || effectiveContentTextColor.includes('stone-9') ||
                                (currentThemeStyles.bodyBg.includes('light') && !effectiveContentTextColor.includes('white')); 
  } else {
    isEffectiveContentTextDark = calculateBrightness(effectiveContentTextColor) < 128;
  }

  if (isEffectiveContentTextDark) {
    proseStyle['--tw-prose-body' as any] = contentTextColorIsClass ? 'var(--tw-prose-body)' : effectiveContentTextColor;
    proseStyle['--tw-prose-headings' as any] = contentTextColorIsClass ? 'var(--tw-prose-headings)' : effectiveContentTextColor;
    proseStyle['--tw-prose-links' as any] = contentTextColorIsClass ? 'var(--tw-prose-links)' : effectiveContentTextColor;
    proseStyle['--tw-prose-bold' as any] = contentTextColorIsClass ? 'var(--tw-prose-bold)' : effectiveContentTextColor;
    proseStyle['--tw-prose-bullets' as any] = contentTextColorIsClass ? 'var(--tw-prose-bullets)' : effectiveContentTextColor;
    proseStyle['--tw-prose-counters' as any] = contentTextColorIsClass ? 'var(--tw-prose-counters)' : effectiveContentTextColor;
    proseStyle['--tw-prose-hr' as any] = contentTextColorIsClass ? 'var(--tw-prose-hr)' : effectiveContentTextColor;
  } else {
    proseStyle['--tw-prose-body' as any] = contentTextColorIsClass ? 'var(--tw-prose-invert-body)' : effectiveContentTextColor;
    proseStyle['--tw-prose-headings' as any] = contentTextColorIsClass ? 'var(--tw-prose-invert-headings)' : effectiveContentTextColor;
    proseStyle['--tw-prose-links' as any] = contentTextColorIsClass ? 'var(--tw-prose-invert-links)' : effectiveContentTextColor;
    proseStyle['--tw-prose-bold' as any] = contentTextColorIsClass ? 'var(--tw-prose-invert-bold)' : effectiveContentTextColor;
    proseStyle['--tw-prose-bullets' as any] = contentTextColorIsClass ? 'var(--tw-prose-invert-bullets)' : effectiveContentTextColor;
    proseStyle['--tw-prose-counters' as any] = contentTextColorIsClass ? 'var(--tw-prose-invert-counters)' : effectiveContentTextColor;
    proseStyle['--tw-prose-hr' as any] = contentTextColorIsClass ? 'var(--tw-prose-invert-hr)' : effectiveContentTextColor;
  }


  const highlightedSidebarCategoryIds = ['userManual.introduction.title', 'userManual.dashboard_guide.title', 'userManual.tomes_guide.title', 'userManual.character_creator_guide.title', 'userManual.settings_guide.title'];
  
  let finalSidebarBgHex = '#FFFFFF'; 
  if (sidebarBaseBg.startsWith('#')) {
    finalSidebarBgHex = sidebarBaseBg;
  } else if (sidebarBaseBg.startsWith('rgb')) {
    finalSidebarBgHex = themeMode === 'dark' ? '#333333' : '#EEEEEE'; 
  } else { 
    const hexFromBodyBgClass = tailwindColorToHex(sidebarBaseBg.replace('bg-', ''));
    if (hexFromBodyBgClass) {
        finalSidebarBgHex = hexFromBodyBgClass;
    } else {
        finalSidebarBgHex = document.documentElement.classList.contains('dark') ? '#2D3748' : '#F7FAFC';
    }
  }

  return (
    <div className={manualContainerClasses}>
      <div className={`${currentThemeStyles.cardTitleBarClasses} flex-shrink-0 flex items-center justify-between`}>
        <div className="flex items-center"> 
            <WindowControls />
            <h2 className="font-bold text-sm flex items-center ml-2"> 
            <MaterialMenuBookIcon className="w-4 h-4 mr-2" />
            {translations['userManual.mainTitle'] || "Manual do Usuário"}
            </h2>
        </div>
        <div className="flex items-center space-x-1"> 
            <button
              onClick={onMinimizeGlobally}
              className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
              aria-label={translations['userManual.minimizeWindow'] || "Minimizar Janela do Manual"}
              title={translations['userManual.minimizeWindow'] || "Minimizar Janela do Manual"}
            >
              <MaterialKeyboardArrowDownIcon className="w-4 h-4" />
            </button>
            <button
              onClick={handleCloseCompletely} 
              className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
              aria-label={translations['userManual.closeWindowLabel'] || "Fechar Manual"}
              title={translations['userManual.closeWindowTitle'] || "Fechar Manual"}
            >
              <MaterialCloseIcon className="w-4 h-4" />
            </button>
        </div>
      </div>

      <div 
        id="user-manual-main-content-area"
        ref={contentAreaRef}
        className="flex flex-1 overflow-hidden"
      >
        <aside 
          className={`md:w-72 lg:w-80 flex-shrink-0 p-4 border-r overflow-y-auto custom-scrollbar transition-all duration-300 ease-in-out ${isNavSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} ${isNavSidebarOpen && window.innerWidth < 768 ? 'fixed inset-y-0 left-0 z-10 h-full' : ''} md:static md:h-auto md:z-0`}
          style={{ 
            backgroundColor: sidebarBaseBg, 
            borderColor: currentThemeStyles.cardTitleBarClasses.includes('border-black') ? 'rgba(0,0,0,0.2)' : (currentThemeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0].replace('border-b', 'border-r') || 'rgba(255,255,255,0.2)'),
            color: sidebarTextColorIsClass ? undefined : sidebarEffectiveTextColor,
          }}
          aria-label={translations['userManual.sectionsNavLabel'] || "Seções do Manual"}
        >
          <button 
            className="md:hidden p-2 mb-2 text-xs"
            onClick={() => setIsNavSidebarOpen(!isNavSidebarOpen)}
            style={{ color: sidebarTextColorIsClass ? undefined : sidebarEffectiveTextColor }}
            >
            {isNavSidebarOpen ? (translations['userManual.closeMenu'] || 'Fechar Menu') : (translations['userManual.openMenu'] || 'Abrir Menu')}
          </button>
          <nav>
            {userManualContent.map((category) => {
              const isCurrentCategorySelected = selectedCategory?.id === category.id;
              const isHighlightedUnselectedCategory = !isCurrentCategorySelected && highlightedSidebarCategoryIds.includes(category.titleKey);
              
              let categoryTitleColorClass = '';
              let categoryTitleInlineStyle: React.CSSProperties = {};
              let iconEffectiveColorClass = '';
              let iconEffectiveInlineStyle: React.CSSProperties = {};
              let titleFontWeightClass = 'font-medium';

              if (isCurrentCategorySelected) {
                const invertedColor = getContrastingTextColor(finalSidebarBgHex);
                if (invertedColor === '#FFFFFF') {
                    categoryTitleColorClass = 'text-white'; 
                    iconEffectiveColorClass = 'text-white';
                } else {
                    categoryTitleColorClass = 'text-black'; 
                    iconEffectiveColorClass = 'text-black';
                }
                categoryTitleColorClass = `${categoryTitleColorClass.replace(/opacity-\d+/g, '')} opacity-100`;
                iconEffectiveColorClass = `${iconEffectiveColorClass.replace(/opacity-\d+/g, '')} opacity-100`;
                
                const primaryBtnFontWeight = currentThemeStyles.primaryButtonClasses.split(' ').find(c => c.startsWith('font-'));
                titleFontWeightClass = primaryBtnFontWeight || 'font-semibold';

              } else if (isHighlightedUnselectedCategory) {
                if (!sidebarTextColorIsClass) {
                    categoryTitleInlineStyle.color = sidebarEffectiveTextColor;
                    categoryTitleInlineStyle.opacity = 1;
                    iconEffectiveInlineStyle.color = sidebarEffectiveTextColor;
                    iconEffectiveInlineStyle.opacity = 1;
                } else {
                    categoryTitleColorClass = `${sidebarEffectiveTextColor.replace(/opacity-\d+/g, '')} opacity-100`;
                    iconEffectiveColorClass = `${sidebarEffectiveTextColor.replace(/opacity-\d+/g, '')} opacity-100`;
                }
                titleFontWeightClass = 'font-semibold';

              } else { 
                if (!sidebarTextColorIsClass) {
                    categoryTitleInlineStyle.color = sidebarEffectiveTextColor;
                    categoryTitleInlineStyle.opacity = 0.75;
                    iconEffectiveInlineStyle.color = sidebarEffectiveTextColor;
                    iconEffectiveInlineStyle.opacity = 0.65;
                } else {
                    categoryTitleColorClass = `${sidebarEffectiveTextColor} opacity-75 group-hover:opacity-100`;
                    iconEffectiveColorClass = `${sidebarEffectiveTextColor} opacity-65 group-hover:opacity-100`;
                }
                titleFontWeightClass = 'font-medium';
              }
              
              return (
                <div key={category.id} className="mb-3 group">
                  <h3
                    className={`text-sm mb-1.5 flex items-center cursor-pointer ${categoryTitleColorClass} ${titleFontWeightClass} ${isCurrentCategorySelected ? '' : 'group-hover:opacity-100'}`}
                    onClick={() => handleSelectCategory(category)}
                    style={categoryTitleInlineStyle}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && handleSelectCategory(category)}
                    aria-expanded={isCurrentCategorySelected}
                    aria-controls={`category-${category.id}-sections`}
                  >
                    {category.icon && (
                      <MaterialIcon 
                        iconName={category.icon} 
                        fontSize="1rem" 
                        className={`mr-2 ${iconEffectiveColorClass} ${isCurrentCategorySelected || isHighlightedUnselectedCategory ? '' : 'group-hover:opacity-100'}`}
                        style={iconEffectiveInlineStyle}
                      />
                    )}
                    <span 
                      className={`${categoryTitleColorClass} ${titleFontWeightClass} ${isCurrentCategorySelected ? '' : 'group-hover:opacity-100'}`} 
                      style={categoryTitleInlineStyle}
                    >
                        {translations[category.titleKey] || category.titleKey}
                    </span>
                  </h3>
                  {isCurrentCategorySelected && (
                    <ul className="space-y-1 pl-3 text-xs" id={`category-${category.id}-sections`}>
                      {category.sections.map((section) => (
                        <li key={section.id}>
                          <button
                            onClick={() => handleSelectSection(category, section)}
                            className={`block w-full text-left py-1 px-2 rounded 
                                        ${selectedSection?.id === section.id 
                                            ? currentThemeStyles.primaryButtonClasses 
                                            : `${currentThemeStyles.secondaryButtonClasses} opacity-80 hover:opacity-100`
                                        }`}
                            aria-current={selectedSection?.id === section.id ? "page" : undefined}
                          >
                            {translations[section.titleKey] || section.titleKey}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>

        <main 
          className={`flex-1 p-6 md:p-8 lg:p-10 overflow-y-auto custom-scrollbar ${contentTextColorIsClass ? effectiveContentTextColor : ''}`}
          style={{ 
            backgroundColor: mainContentBg.startsWith('#') || mainContentBg.startsWith('rgb') ? mainContentBg : undefined,
            ...proseStyle 
          }}
          role="document"
          aria-labelledby={selectedSection ? `manual-section-title-${selectedSection.id}` : undefined}
        >
          {!isNavSidebarOpen && window.innerWidth < 768 && (
             <button 
                className={`${currentThemeStyles.secondaryButtonClasses} md:hidden mb-4 !py-1 !px-2 !text-xs`}
                onClick={() => setIsNavSidebarOpen(true)}
             >
                {translations['userManual.openMenu'] || "Abrir Menu de Seções"}
            </button>
          )}
          {selectedSection ? (
            <article className={`prose prose-sm md:prose-base max-w-none ${isEffectiveContentTextDark ? '' : 'prose-invert'}`}>
              {selectedCategory?.titleKey && (
                 <span
                  className={
                    `block text-[10px] leading-tight mb-1 
                    ${highlightedContentCategoryTitleKeys.includes(selectedCategory.titleKey)
                      ? (() => {
                          let fontWeight = 'font-semibold'; 
                          if (currentThemeStyles.dashboardSectionHeaderTextClasses?.includes('font-black')) fontWeight = 'font-black';
                          else if (currentThemeStyles.dashboardSectionHeaderTextClasses?.includes('font-extrabold')) fontWeight = 'font-extrabold';
                          else if (currentThemeStyles.dashboardSectionHeaderTextClasses?.includes('font-bold')) fontWeight = 'font-bold';
                          
                          const colorClassPart = contentTextColorIsClass ? effectiveContentTextColor : '';
                          return `${fontWeight} opacity-100 ${colorClassPart}`;
                        })()
                      : `font-normal opacity-70 ${contentTextColorIsClass ? effectiveContentTextColor : ''}` 
                    }`
                  }
                  style={
                    (!contentTextColorIsClass && highlightedContentCategoryTitleKeys.includes(selectedCategory.titleKey)) 
                    ? { color: effectiveContentTextColor } 
                    : (!contentTextColorIsClass && !highlightedContentCategoryTitleKeys.includes(selectedCategory.titleKey)) 
                        ? { color: effectiveContentTextColor, opacity: 0.7 } 
                        : {} 
                  }
                >
                  {translations[selectedCategory.titleKey] || selectedCategory.titleKey}
                </span>
              )}
              <h1 id={`manual-section-title-${selectedSection.id}`} className={`text-2xl md:text-3xl font-bold mb-4 ${currentThemeStyles.welcomeGradientClasses}`}>
                {translations[selectedSection.titleKey] || selectedSection.titleKey}
              </h1>
              <div dangerouslySetInnerHTML={{ __html: translations[selectedSection.contentKey] || selectedSection.contentKey }} />
            </article>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-lg opacity-70">{translations['userManual.selectSectionPrompt'] || "Selecione uma seção no menu para ler o manual."}</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default UserManual;
// Ensure file is processed and potential EOF issues are cleared.
