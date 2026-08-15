

import React, { useState, useEffect, useRef } from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme'; // Adjusted path
import { Translations } from '../../../types'; // Adjusted path
import SimpleTooltip from '../../../components/shared/SimpleTooltip';

interface ToolbarProps {
  themeStyles: ThemeModeStyles;
  translations: Translations;
  onNew: () => void;
  onSave: () => void;
  onLoad: () => void;
  onImport: () => void;
  onExport: () => void;
  canSave: boolean;
}

interface ToolbarButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  'aria-label': string;
  disabled?: boolean;
  baseClasses: string;
  onMouseEnter: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onMouseLeave: () => void;
  onFocus: (e: React.FocusEvent<HTMLButtonElement>) => void;
  onBlur: () => void;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({ 
  onClick, children, 'aria-label': ariaLabel, disabled, baseClasses, 
  onMouseEnter, onMouseLeave, onFocus, onBlur 
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`${baseClasses} flex items-center space-x-1 sm:space-x-2 px-2 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm disabled:opacity-60 disabled:cursor-not-allowed`}
    onMouseEnter={onMouseEnter}
    onMouseLeave={onMouseLeave}
    onFocus={onFocus}
    onBlur={onBlur}
    aria-label={ariaLabel}
  >
    {children}
  </button>
);

const Toolbar: React.FC<ToolbarProps> = ({ 
  themeStyles, 
  translations, 
  onNew, 
  onSave, 
  onLoad, 
  onImport, 
  onExport, 
  canSave 
}) => {
  const scrollableNavRef = useRef<HTMLElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftStart, setScrollLeftStart] = useState(0);

  const [tooltipText, setTooltipText] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);

  const showTooltip = (text: string, event: React.MouseEvent | React.FocusEvent) => {
    if (!text) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setTooltipText(text);
    setTooltipPosition({ x: rect.left, y: rect.bottom });
    setIsTooltipVisible(true);
  };

  const hideTooltip = () => {
    setIsTooltipVisible(false);
    setTooltipText(null);
  };

  const toolbarBgClass = themeStyles.headerClasses.match(/bg-\[?(#[0-9a-fA-F]{3,6})\]?/)?.[1] || 
                         themeStyles.headerClasses.match(/bg-([a-zA-Z]+-\d{2,3})/)?.[0] ||
                         themeStyles.cardTitleBarClasses.match(/bg-\[?(#[0-9a-fA-F]{3,6})\]?/)?.[1] ||
                         themeStyles.cardTitleBarClasses.match(/bg-([a-zA-Z]+-\d{2,3})/)?.[0] ||
                         'bg-gray-100 dark:bg-gray-800';

  const isTailwindBg = toolbarBgClass.startsWith('bg-') && !toolbarBgClass.startsWith('bg-[');
  const inlineBgStyle: React.CSSProperties = {};
  if (!isTailwindBg && (toolbarBgClass.startsWith('#') || toolbarBgClass.startsWith('rgb'))) {
    inlineBgStyle.backgroundColor = toolbarBgClass;
  }

  const textColorClass = themeStyles.headerClasses.match(/text-([a-zA-Z0-9-]+)/)?.[0] || 
                         themeStyles.cardTitleBarClasses.match(/text-([a-zA-Z0-9-]+)/)?.[0] ||
                         themeStyles.text;

  useEffect(() => {
    const navEl = scrollableNavRef.current;
    if (navEl) {
      const updateCursor = () => {
        if (navEl.scrollWidth > navEl.clientWidth) {
          navEl.style.cursor = 'grab';
        } else {
          navEl.style.cursor = 'default';
        }
      };
      updateCursor();
      // Consider using ResizeObserver if the number of buttons can change dynamically
      // For now, this effect runs once on mount.
      const resizeObserver = new ResizeObserver(updateCursor);
      resizeObserver.observe(navEl);
      return () => resizeObserver.disconnect();
    }
  }, []); // Empty dependency array means this runs once after initial render

  const handleNavMouseDown = (e: React.MouseEvent<HTMLElement>) => {
    if (!scrollableNavRef.current || e.button !== 0) return;
    // Prevent drag if content doesn't overflow
    if (scrollableNavRef.current.scrollWidth <= scrollableNavRef.current.clientWidth) return;

    setIsDragging(true);
    setStartX(e.pageX - scrollableNavRef.current.offsetLeft);
    setScrollLeftStart(scrollableNavRef.current.scrollLeft);
    scrollableNavRef.current.style.cursor = 'grabbing';
    scrollableNavRef.current.style.userSelect = 'none'; // Prevent text selection during drag
  };

  const handleNavTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (!scrollableNavRef.current) return;
    if (scrollableNavRef.current.scrollWidth <= scrollableNavRef.current.clientWidth) return;
    
    const touch = e.touches[0];
    setIsDragging(true);
    setStartX(touch.pageX - scrollableNavRef.current.offsetLeft);
    setScrollLeftStart(scrollableNavRef.current.scrollLeft);
    scrollableNavRef.current.style.userSelect = 'none'; // Prevent text selection during drag
  };


  useEffect(() => {
    const navEl = scrollableNavRef.current;

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !navEl) return;
      e.preventDefault(); // Prevent default to avoid text selection, etc.
      const x = e.pageX - navEl.offsetLeft;
      const walk = x - startX;
      navEl.scrollLeft = scrollLeftStart - walk;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || !navEl) return;
      // Allow default for vertical scroll on page, but prevent if horizontal scroll is active in component
      if (navEl.scrollWidth > navEl.clientWidth) {
        e.preventDefault(); 
      }
      const touch = e.touches[0];
      const x = touch.pageX - navEl.offsetLeft;
      const walk = x - startX;
      navEl.scrollLeft = scrollLeftStart - walk;
    };

    const handleMouseUpOrTouchEnd = () => {
      if (!navEl) return;
      setIsDragging(false);
      if (navEl.scrollWidth > navEl.clientWidth) {
        navEl.style.cursor = 'grab';
      } else {
        navEl.style.cursor = 'default';
      }
      navEl.style.removeProperty('user-select');
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUpOrTouchEnd);
      document.addEventListener('touchmove', handleTouchMove, { passive: false }); // Use passive: false if preventDefault is called
      document.addEventListener('touchend', handleMouseUpOrTouchEnd);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUpOrTouchEnd);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleMouseUpOrTouchEnd);
    };
  }, [isDragging, startX, scrollLeftStart]);

  return (
    <>
    <div 
      className={`p-2 shadow-md w-full border-b ${themeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0] || 'border-gray-300 dark:border-gray-700'} ${isTailwindBg ? toolbarBgClass : ''} ${textColorClass}`}
      style={inlineBgStyle}
    >
      <nav // Changed div to nav for semantics, and applied draggable logic here
        ref={scrollableNavRef}
        className="max-w-screen-xl mx-auto flex items-center overflow-x-auto whitespace-nowrap horizontal-scroll-tabs py-1"
        onMouseDown={handleNavMouseDown}
        onTouchStart={handleNavTouchStart}
        aria-label={translations['characterStudio.toolbarTitle'] || "Barra de Ferramentas do Estúdio de Personagem"}
      >
        {/* This inner div ensures the buttons group together and respect their space-x styling */}
        <div className="flex space-x-1 sm:space-x-2">
          <ToolbarButton 
            onClick={onNew} 
            aria-label={translations['characterStudio.toolbar.newTitle'] || "Criar Novo Personagem"} 
            baseClasses={themeStyles.secondaryButtonClasses}
            onMouseEnter={(e) => showTooltip(translations['characterStudio.toolbar.newTitle'] || "Criar Novo Personagem", e)}
            onMouseLeave={hideTooltip}
            onFocus={(e) => showTooltip(translations['characterStudio.toolbar.newTitle'] || "Criar Novo Personagem", e)}
            onBlur={hideTooltip}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
            <span className="hidden sm:inline">{translations['characterStudio.toolbar.new'] || "Novo"}</span>
          </ToolbarButton>
          <ToolbarButton 
            onClick={onSave} 
            aria-label={translations['characterStudio.toolbar.saveTitle'] || "Salvar Personagem Atual"} 
            disabled={!canSave} 
            baseClasses={themeStyles.primaryButtonClasses}
            onMouseEnter={(e) => showTooltip(translations['characterStudio.toolbar.saveTitle'] || "Salvar Personagem Atual", e)}
            onMouseLeave={hideTooltip}
            onFocus={(e) => showTooltip(translations['characterStudio.toolbar.saveTitle'] || "Salvar Personagem Atual", e)}
            onBlur={hideTooltip}
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
            <span className="hidden sm:inline">{translations['general.save'] || "Salvar"}</span>
          </ToolbarButton>
          <ToolbarButton 
            onClick={onLoad} 
            aria-label={translations['characterStudio.toolbar.galleryTitle'] || "Abrir Galeria de Personagens"} 
            baseClasses={themeStyles.secondaryButtonClasses}
            onMouseEnter={(e) => showTooltip(translations['characterStudio.toolbar.galleryTitle'] || "Abrir Galeria de Personagens", e)}
            onMouseLeave={hideTooltip}
            onFocus={(e) => showTooltip(translations['characterStudio.toolbar.galleryTitle'] || "Abrir Galeria de Personagens", e)}
            onBlur={hideTooltip}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m-15.357-2a8.001 8.001 0 0115.357-2m0 0H15" /></svg>
            <span className="hidden sm:inline">{translations['characterStudio.toolbar.gallery'] || "Galeria"}</span>
          </ToolbarButton>
          <ToolbarButton 
            onClick={onImport} 
            aria-label={translations['characterStudio.toolbar.importPartTitle'] || "Importar Parte Personalizada"} 
            baseClasses={themeStyles.secondaryButtonClasses}
            onMouseEnter={(e) => showTooltip(translations['characterStudio.toolbar.importPartTitle'] || "Importar Parte Personalizada", e)}
            onMouseLeave={hideTooltip}
            onFocus={(e) => showTooltip(translations['characterStudio.toolbar.importPartTitle'] || "Importar Parte Personalizada", e)}
            onBlur={hideTooltip}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            <span className="hidden sm:inline">{translations['characterStudio.toolbar.importPart'] || "Importar"}</span>
          </ToolbarButton>
           <ToolbarButton 
            onClick={onExport} 
            aria-label={translations['characterStudio.toolbar.exportTitle'] || "Exportar Personagem como PNG"} 
            disabled={!canSave} 
            baseClasses={themeStyles.secondaryButtonClasses}
            onMouseEnter={(e) => showTooltip(translations['characterStudio.toolbar.exportTitle'] || "Exportar Personagem como PNG", e)}
            onMouseLeave={hideTooltip}
            onFocus={(e) => showTooltip(translations['characterStudio.toolbar.exportTitle'] || "Exportar Personagem como PNG", e)}
            onBlur={hideTooltip}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <span className="hidden sm:inline">{translations['characterStudio.toolbar.export'] || "Exportar"}</span>
          </ToolbarButton>
        </div>
      </nav>
    </div>
    <SimpleTooltip
      isVisible={isTooltipVisible}
      text={tooltipText}
      position={tooltipPosition}
      themeStyles={themeStyles}
    />
    </>
  );
};

export default Toolbar;