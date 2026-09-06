
// components/shared/MinimizedWidgetGroup.tsx
import React, { useRef, useState, useEffect } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Translations } from '@/core/types';
import { MaterialMenuBookIcon, MaterialDiceIcon, MaterialRPGSystemIcon, MaterialAccountCircleIcon, MaterialCloseIcon } from '@/shared/components/MaterialIcons';
import { tailwindColorToHex, getContrastingTextColor } from '@/core/utils/colorUtils';

interface MinimizedWidgetGroupProps {
  isManualMinimized: boolean;
  onRestoreManual: () => void;
  onCloseManual: () => void;
  
  isDiceMinimized: boolean;
  onRestoreDice: () => void;
  onCloseDice: () => void;

  isRPGSystemMinimized: boolean;
  onRestoreRPGSystem: () => void;
  onCloseRPGSystem: () => void;

  isUserMenuMinimized: boolean;
  onRestoreUserMenu: () => void;
  onCloseUserMenu: () => void;
  
  themeStyles: ThemeModeStyles;
  translations: Translations;
  position: { x: number; y: number } | null;
  setPosition: (position: { x: number, y: number }) => void;
}


const MinimizedWidgetGroup: React.FC<MinimizedWidgetGroupProps> = ({
  isManualMinimized, onRestoreManual, onCloseManual,
  isDiceMinimized, onRestoreDice, onCloseDice,
  isRPGSystemMinimized, onRestoreRPGSystem, onCloseRPGSystem,
  isUserMenuMinimized, onRestoreUserMenu, onCloseUserMenu,
  themeStyles, translations, position, setPosition,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasDraggedRef = useRef(false);

  const handleInteractionStart = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if ('button' in e && e.button !== 0) return;
    
    hasDraggedRef.current = false;
    
    if (containerRef.current) containerRef.current.style.cursor = 'grabbing';

    let initialPosition = position;
    if (!initialPosition && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        initialPosition = { x: rect.left, y: rect.top };
    }
    if (!initialPosition) return;

    const startElementX = initialPosition.x;
    const startElementY = initialPosition.y;

    const startClientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const startClientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const handleInteractionMove = (moveEvent: MouseEvent | TouchEvent) => {
        if (!hasDraggedRef.current) {
            const moveClientXCheck = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
            const moveClientYCheck = 'touches' in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;
            if (Math.abs(moveClientXCheck - startClientX) > 5 || Math.abs(moveClientYCheck - startClientY) > 5) {
                hasDraggedRef.current = true;
            }
        }
        
        moveEvent.preventDefault();
        
        const moveClientX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
        const moveClientY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;
        
        const dx = moveClientX - startClientX;
        const dy = moveClientY - startClientY;
        
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            const newX = Math.max(0, Math.min(startElementX + dx, window.innerWidth - rect.width));
            const newY = Math.max(0, Math.min(startElementY + dy, window.innerHeight - rect.height));
            setPosition({ x: newX, y: newY });
        }
    };

    const handleInteractionEnd = () => {
        if (containerRef.current) containerRef.current.style.cursor = 'grab';
        document.removeEventListener('mousemove', handleInteractionMove);
        document.removeEventListener('mouseup', handleInteractionEnd);
        document.removeEventListener('touchmove', handleInteractionMove);
        document.removeEventListener('touchend', handleInteractionEnd);
    };

    if ('touches' in e) {
        document.addEventListener('touchmove', handleInteractionMove, { passive: false });
        document.addEventListener('touchend', handleInteractionEnd);
    } else {
        document.addEventListener('mousemove', handleInteractionMove);
        document.addEventListener('mouseup', handleInteractionEnd);
    }
  };

  const handleRestoreClick = (restoreFn: () => void) => {
    if (hasDraggedRef.current) return;
    restoreFn();
  };
  
  const handleCloseClick = (e: React.MouseEvent, closeFn: () => void) => {
    e.stopPropagation();
    if (hasDraggedRef.current) return;
    closeFn();
  };

  const isAppDark = document.documentElement.classList.contains('dark');
  let baseBgClass = themeStyles.cardClasses.match(/bg-\S+/)?.[0];
  let baseBgHex: string | null = null;
  if (baseBgClass) {
    if (baseBgClass.startsWith('bg-[')) {
      baseBgHex = baseBgClass.match(/bg-\[(#[0-9a-fA-F]{3,6})\]/)?.[1] || null;
    } else {
      baseBgHex = tailwindColorToHex(baseBgClass.replace('bg-', ''));
    }
  }
  if (!baseBgHex) { baseBgHex = isAppDark ? '#374151' : '#E5E7EB'; }
  const baseBorderClass = themeStyles.cardClasses.match(/border-\S+/)?.[0] || (isAppDark ? 'border-gray-600' : 'border-gray-300');
  const baseShadowClass = themeStyles.cardClasses.match(/shadow-\S+/)?.[0] || 'shadow-lg';
  const mainTextColor = getContrastingTextColor(baseBgHex);

  const containerStyle: React.CSSProperties = {
    backgroundColor: baseBgHex,
    color: mainTextColor,
    cursor: 'grab',
  };

  if (position) {
    containerStyle.position = 'fixed';
    containerStyle.left = `${position.x}px`;
    containerStyle.top = `${position.y}px`;
  }

  const buttonPartClasses = `relative flex items-center px-3 py-2 hover:bg-black/10 dark:hover:bg-white/10 focus:outline-none focus:ring-1 focus:ring-inset transition-colors duration-150`;
  const buttonStyle = { borderColor: mainTextColor };
  const divider = <div className={`w-px self-stretch`} style={{ backgroundColor: mainTextColor, opacity: 0.3 }}></div>;
  
  const activeWidgets = [
      { condition: isUserMenuMinimized, render: () => (
          <div onClick={() => handleRestoreClick(onRestoreUserMenu)} className={`${buttonPartClasses} group`} style={buttonStyle} role="button" tabIndex={0} aria-label={translations['userMenu.restoreButton.ariaLabel']} title={translations['userMenu.restoreButton.title']} onKeyDown={(e) => { if (e.key === 'Enter') handleRestoreClick(onRestoreUserMenu)}}>
              <button onClick={(e) => handleCloseClick(e, onCloseUserMenu)} className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity z-10" title={translations['userMenu.closeButton.title']}>&times;</button>
              <MaterialAccountCircleIcon className="w-5 h-5 mr-2" />
              <span className="text-xs font-medium">{translations['userMenu.restore']}</span>
          </div>
      )},
      { condition: isManualMinimized, render: () => (
          <div onClick={() => handleRestoreClick(onRestoreManual)} className={`${buttonPartClasses} group`} style={buttonStyle} role="button" tabIndex={0} aria-label={translations['userManual.restoreManualFloatingButton.ariaLabel']} title={translations['userManual.restoreManualFloatingButton.title']} onKeyDown={(e) => { if (e.key === 'Enter') handleRestoreClick(onRestoreManual)}}>
              <button onClick={(e) => handleCloseClick(e, onCloseManual)} className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold opacity-0 group-hover:opacity-100 z-10" title={translations['userManual.closeFloatingButton.title']}>&times;</button>
              <MaterialMenuBookIcon className="w-5 h-5 mr-2" />
              <span className="text-xs font-medium">{translations['userManual.restoreGlobally']}</span>
          </div>
      )},
      { condition: isDiceMinimized, render: () => (
          <div onClick={() => handleRestoreClick(onRestoreDice)} className={`${buttonPartClasses} group`} style={buttonStyle} role="button" tabIndex={0} aria-label={translations['diceRoller.restoreDiceRollerFloatingButton.ariaLabel']} title={translations['diceRoller.restoreDiceRollerFloatingButton.title']} onKeyDown={(e) => { if (e.key === 'Enter') handleRestoreClick(onRestoreDice)}}>
              <button onClick={(e) => handleCloseClick(e, onCloseDice)} className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold opacity-0 group-hover:opacity-100 z-10" title={translations['diceRoller.closeFloatingButton.title']}>&times;</button>
              <MaterialDiceIcon className="w-5 h-5 mr-2" />
              <span className="text-xs font-medium">{translations['sidebar.rollDice']}</span>
          </div>
      )},
      { condition: isRPGSystemMinimized, render: () => (
          <div onClick={() => handleRestoreClick(onRestoreRPGSystem)} className={`${buttonPartClasses} group`} style={buttonStyle} role="button" tabIndex={0} aria-label={translations['rpgSystem.restoreButton.ariaLabel']} title={translations['rpgSystem.restoreButton.title']} onKeyDown={(e) => { if (e.key === 'Enter') handleRestoreClick(onRestoreRPGSystem)}}>
              <button onClick={(e) => handleCloseClick(e, onCloseRPGSystem)} className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold opacity-0 group-hover:opacity-100 z-10" title={translations['rpgSystem.closeButton.title']}>&times;</button>
              <MaterialRPGSystemIcon className="w-5 h-5 mr-2" />
              <span className="text-xs font-medium">{translations['sidebar.rpgSystem']}</span>
          </div>
      )}
  ].filter(w => w.condition);

  return (
    <div
      ref={containerRef}
      onMouseDown={handleInteractionStart}
      onTouchStart={handleInteractionStart}
      className={`z-[9999] flex items-center rounded-md border ${baseBorderClass} ${baseShadowClass} animate-fade-in-scale-up overflow-hidden ${position ? 'fixed' : 'fixed bottom-4 right-4'}`}
      style={containerStyle}
      role="group"
    >
      {activeWidgets.map((widget, index) => (
          <React.Fragment key={index}>
              {widget.render()}
              {index < activeWidgets.length - 1 && divider}
          </React.Fragment>
      ))}
    </div>
  );
};

export default MinimizedWidgetGroup;
