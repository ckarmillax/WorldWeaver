

import React, { forwardRef } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Translations } from '../../types';
import { tailwindColorToHex, getContrastingTextColor, calculateBrightness } from '../../utils/colorUtils';

export interface TooltipProps {
  isVisible: boolean;
  content: React.ReactNode; // Changed from Biome | null to React.ReactNode
  position: { x: number; y: number };
  themeStyles: ThemeModeStyles;
  translations: Translations;
  id?: string;
}

const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(({
  isVisible,
  content,
  position,
  themeStyles,
  translations,
  id,
}, ref) => { 
  if (!isVisible || !content) return null;

  const appIsDarkTheme = document.documentElement.classList.contains('dark');

  // Logic from SimpleTooltip to derive colors dynamically
  let tooltipBackgroundColor = appIsDarkTheme ? '#374151' : '#F3F4F6'; // Fallback
  let tooltipTextColor = appIsDarkTheme ? '#F9FAFB' : '#1F2937'; // Fallback
  
  const titleBarClasses = themeStyles.cardTitleBarClasses || '';

  let bgMatch = titleBarClasses.match(/bg-\[(#[0-9a-fA-F]{3,6})\]/); 
  if (bgMatch) {
    const hex = bgMatch[1].length === 4 ? `#${bgMatch[1][1]}${bgMatch[1][1]}${bgMatch[1][2]}${bgMatch[1][2]}${bgMatch[1][3]}${bgMatch[1][3]}` : bgMatch[1];
    tooltipBackgroundColor = hex;
  } else {
    bgMatch = titleBarClasses.match(/bg-([a-zA-Z0-9-]+)(?:\/\d+)?/); 
    if (bgMatch) {
      const resolvedColor = tailwindColorToHex(bgMatch[1]);
      if (resolvedColor) tooltipBackgroundColor = resolvedColor;
    }
  }

  let textMatch = titleBarClasses.match(/text-\[(#[0-9a-fA-F]{3,6})\]/);
  if (textMatch) {
    const hex = textMatch[1].length === 4 ? `#${textMatch[1][1]}${textMatch[1][1]}${textMatch[1][2]}${textMatch[1][2]}${textMatch[1][3]}${textMatch[1][3]}` : textMatch[1];
    tooltipTextColor = hex;
  } else {
    textMatch = titleBarClasses.match(/text-([a-zA-Z0-9-]+)/);
    if (textMatch) {
      const resolvedColor = tailwindColorToHex(textMatch[1]);
      if (resolvedColor && resolvedColor !== 'transparent') tooltipTextColor = resolvedColor;
      else tooltipTextColor = getContrastingTextColor(tooltipBackgroundColor);
    } else {
      tooltipTextColor = getContrastingTextColor(tooltipBackgroundColor);
    }
  }
  
  const tooltipBorderColor = calculateBrightness(tooltipBackgroundColor) > 128 ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)';

  const tooltipStyle: React.CSSProperties = {
    position: 'fixed',
    left: `${position.x + 15}px`,
    top: `${position.y + 15}px`,
    zIndex: 99999,
    pointerEvents: 'auto',
    width: '280px',
    maxWidth: '320px',
    padding: '12px',
    borderRadius: '8px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    maxHeight: '288px',
    overflowY: 'auto',
    fontSize: '0.875rem',
    lineHeight: '1.25rem',
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    backgroundColor: tooltipBackgroundColor,
    color: tooltipTextColor,
    border: `1px solid ${tooltipBorderColor}`,
  };

  return (
    <div
      ref={ref}
      style={tooltipStyle}
      className="custom-scrollbar"
      role="tooltip"
      id={id}
      aria-live="polite"
    >
      {content}
    </div>
  );
});

Tooltip.displayName = 'Tooltip';

export default Tooltip;