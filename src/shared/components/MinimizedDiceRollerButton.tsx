
import React, { useRef } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Translations } from '@/core/types';
import { MaterialDiceIcon, MaterialCloseIcon } from '@/shared/components/MaterialIcons';
import { tailwindColorToHex, getContrastingTextColor } from '@/core/utils/colorUtils';

interface MinimizedDiceRollerButtonProps {
  onRestore: () => void;
  onCloseCompletely: () => void;
  themeStyles: ThemeModeStyles;
  translations: Translations;
  position: { x: number; y: number } | null;
  setPosition: (position: { x: number; y: number }) => void;
}

const MinimizedDiceRollerButton: React.FC<MinimizedDiceRollerButtonProps> = ({
  onRestore,
  onCloseCompletely,
  themeStyles,
  translations,
  position,
  setPosition,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasDraggedRef = useRef(false);

  const handleInteractionStart = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if ('button' in e && e.button !== 0) return;
    
    hasDraggedRef.current = false;
    
    if (containerRef.current) {
      containerRef.current.style.cursor = 'grabbing';
    }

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
        if (containerRef.current) {
          containerRef.current.style.cursor = 'grab';
        }

        if ('touches' in e) {
            document.removeEventListener('touchmove', handleInteractionMove);
            document.removeEventListener('touchend', handleInteractionEnd);
        } else {
            document.removeEventListener('mousemove', handleInteractionMove);
            document.removeEventListener('mouseup', handleInteractionEnd);
        }
    };

    if ('touches' in e) {
        document.addEventListener('touchmove', handleInteractionMove, { passive: false });
        document.addEventListener('touchend', handleInteractionEnd);
    } else {
        document.addEventListener('mousemove', handleInteractionMove);
        document.addEventListener('mouseup', handleInteractionEnd);
    }
  };

  const handleRestoreClick = () => {
    if (hasDraggedRef.current) return;
    onRestore();
  };

  const handleCloseClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasDraggedRef.current) return;
    onCloseCompletely();
  };


  const isAppDark = document.documentElement.classList.contains('dark');

  // Determine background: Try cardClasses -> secondaryButton BG -> fallback
  let baseBgClass = themeStyles.cardClasses.match(/bg-\S+/)?.[0];
  let baseBgHex: string | null = null;

  if (baseBgClass) {
    if (baseBgClass.startsWith('bg-[')) { // e.g., bg-[#RRGGBB]
      baseBgHex = baseBgClass.match(/bg-\[(#[0-9a-fA-F]{3,6})\]/)?.[1] || null;
    } else { // e.g., bg-gray-800
      baseBgHex = tailwindColorToHex(baseBgClass.replace('bg-', ''));
    }
  }
  
  if (!baseBgHex) { // Fallback if cardClasses bg is complex or not found
    baseBgClass = themeStyles.secondaryButtonClasses.match(/bg-\S+/)?.[0];
    if (baseBgClass) {
        if (baseBgClass.startsWith('bg-[')) {
            baseBgHex = baseBgClass.match(/bg-\[(#[0-9a-fA-F]{3,6})\]/)?.[1] || null;
        } else {
            baseBgHex = tailwindColorToHex(baseBgClass.replace('bg-', ''));
        }
    }
  }

  if (!baseBgHex) { // Ultimate fallback
    baseBgHex = isAppDark ? '#374151' : '#E5E7EB'; // gray-700 : gray-200
  }
  
  const baseBorderClass = themeStyles.cardClasses.match(/border-\S+/)?.[0] || (isAppDark ? 'border-gray-600' : 'border-gray-300');
  const baseShadowClass = themeStyles.cardClasses.match(/shadow-\S+/)?.[0] || 'shadow-lg';
  
  const mainTextColor = getContrastingTextColor(baseBgHex);
  const iconColor = mainTextColor; 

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

  return (
    <div
      ref={containerRef}
      onMouseDown={handleInteractionStart}
      onTouchStart={handleInteractionStart}
      className={`z-[9999] flex items-center rounded-md border ${baseBorderClass} ${baseShadowClass} animate-fade-in-scale-up overflow-hidden ${position ? 'fixed' : 'fixed bottom-4 right-4'}`}
      style={containerStyle}
      role="group"
      aria-label={translations['diceRoller.restoreDiceRollerFloatingButton.ariaLabel'] || "Restaurar Rolador de Dados"}
    >
      <button
        onClick={handleRestoreClick}
        className={`flex items-center px-3 py-2 hover:bg-black/10 dark:hover:bg-white/10 focus:outline-none focus:ring-1 focus:ring-inset rounded-l-md transition-colors duration-150`}
        style={{ borderColor: mainTextColor }}
        title={translations['diceRoller.restoreDiceRollerFloatingButton.title'] || "Restaurar Rolador"}
        aria-label={translations['diceRoller.restoreDiceRollerFloatingButton.title'] || "Restaurar Rolador"}
      >
        <MaterialDiceIcon className="w-5 h-5 mr-2" style={{ color: iconColor }} />
        <span className="text-xs font-medium" style={{ color: mainTextColor }}>
          {translations['diceRoller.restoreDiceRoller'] || "Restaurar Rolador"}
        </span>
      </button>
      <div 
        className={`w-px self-stretch`} 
        style={{ backgroundColor: mainTextColor, opacity: 0.3 }}
      ></div> {/* Divider */}
      <button
        onClick={handleCloseClick}
        className={`p-2 hover:bg-black/10 dark:hover:bg-white/10 focus:outline-none focus:ring-1 focus:ring-inset rounded-r-md transition-colors duration-150`}
        style={{ borderColor: mainTextColor }}
        title={translations['diceRoller.closeFloatingButton.title'] || "Fechar Rolador"}
        aria-label={translations['diceRoller.closeFloatingButton.ariaLabel'] || "Fechar completamente o Rolador de Dados"}
      >
        <MaterialCloseIcon className="w-4 h-4" style={{ color: iconColor }} />
      </button>
    </div>
  );
};

export default MinimizedDiceRollerButton;
