import React, { forwardRef } from 'react';
import { WorldTooltipProps } from '@/core/types';
import { getContrastingTextColor, calculateBrightness, tailwindColorToHex } from '@/core/utils/colorUtils';

const WorldTooltip = forwardRef<HTMLDivElement, WorldTooltipProps>(({
  isVisible,
  content,
  position,
  themeStyles,
  translations,
}, ref) => { 
  if (!isVisible || !content) return null;

  const mainLorePreview = content.mainLore.length > 150
    ? `${content.mainLore.substring(0, 150)}...`
    : content.mainLore;
    
  const fundamentalLawsPreview = content.fundamentalLaws.length > 100
    ? `${content.fundamentalLaws.substring(0, 100)}...`
    : content.fundamentalLaws;

  const appIsDarkTheme = document.documentElement.classList.contains('dark');

  let tooltipBackgroundColor = appIsDarkTheme ? '#2D3748' : '#FFFFFF';
  let tooltipTextColor = appIsDarkTheme ? '#F7FAFC' : '#1A202C';
  
  const titleBarClasses = themeStyles.cardTitleBarClasses || '';

  let bgMatch = titleBarClasses.match(/bg-\[(#[0-9a-fA-F]{3,6})\]/); 
  if (bgMatch) {
    tooltipBackgroundColor = bgMatch[1].length === 4 ? `#${bgMatch[1][1]}${bgMatch[1][1]}${bgMatch[1][2]}${bgMatch[1][2]}${bgMatch[1][3]}${bgMatch[1][3]}` : bgMatch[1];
  } else {
    bgMatch = titleBarClasses.match(/bg-([a-zA-Z0-9-]+)(?:\/\d+)?/); 
    if (bgMatch) {
      const resolvedColor = tailwindColorToHex(bgMatch[1]);
      if (resolvedColor) tooltipBackgroundColor = resolvedColor;
    }
  }

  let textMatch = titleBarClasses.match(/text-\[(#[0-9a-fA-F]{3,6})\]/);
  if (textMatch) {
    tooltipTextColor = textMatch[1].length === 4 ? `#${textMatch[1][1]}${textMatch[1][1]}${textMatch[1][2]}${textMatch[1][2]}${textMatch[1][3]}${textMatch[1][3]}` : textMatch[1];
  } else {
    textMatch = titleBarClasses.match(/text-([a-zA-Z0-9-]+)/);
    if (textMatch) {
      const resolvedColor = tailwindColorToHex(textMatch[1]);
      if (resolvedColor) tooltipTextColor = resolvedColor;
      else tooltipTextColor = getContrastingTextColor(tooltipBackgroundColor);
    } else {
      tooltipTextColor = getContrastingTextColor(tooltipBackgroundColor);
    }
  }
  
  const tooltipBorderColor = calculateBrightness(tooltipBackgroundColor) > 128 ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)';
  const internalBorderColor = calculateBrightness(tooltipBackgroundColor) > 128 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)';

  const tooltipStyle: React.CSSProperties = {
    position: 'fixed',
    left: `${position.x + 15}px`,
    top: `${position.y + 15}px`,
    zIndex: 99999,
    pointerEvents: 'auto', 
    width: '320px',
    maxWidth: '350px',
    padding: '12px',
    borderRadius: '8px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    maxHeight: '350px',
    overflowY: 'auto',
    fontSize: '0.875rem',
    lineHeight: '1.25rem',
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    backgroundColor: tooltipBackgroundColor,
    color: tooltipTextColor,
    border: `1px solid ${tooltipBorderColor}`,
  };

  const titleStyle: React.CSSProperties = {
    fontWeight: 600,
    marginBottom: '0.5rem',
    paddingBottom: '0.5rem',
    borderBottom: `1px solid ${internalBorderColor}`,
    color: 'inherit',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  };
  
  const textLineStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    color: 'inherit',
    marginBottom: '0.5rem',
  };

  const textKeyStyle: React.CSSProperties = {
    fontWeight: 500,
    opacity: 0.8,
    display: 'block',
    marginBottom: '2px',
  };
  
  const imageBorderStyle: React.CSSProperties = {
    border: `1px solid ${internalBorderColor}`,
  };

  return (
    <div
      ref={ref}
      style={tooltipStyle}
      className="custom-scrollbar"
      role="tooltip"
      id={`world-tooltip-${content.id}`}
      aria-live="polite"
    >
      <h4 style={titleStyle}>
        {content.photo && (
          <img src={content.photo} alt={content.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', ...imageBorderStyle }} />
        )}
        <span>{content.name}</span>
      </h4>
      <div style={{ fontSize: '0.75rem' /* text-xs */ }}>
        <div style={textLineStyle}>
          <span style={textKeyStyle}>{translations['worldCreator.mainLore.label'] || "Lore Principal"}:</span>
          <p style={{ margin: 0 }}>{mainLorePreview}</p>
        </div>
        <div style={textLineStyle}>
          <span style={textKeyStyle}>{translations['worldCreator.fundamentalLaws.label'] || "Leis Fundamentais"}:</span>
          <p style={{ margin: 0 }}>{fundamentalLawsPreview}</p>
        </div>
      </div>
    </div>
  );
});

WorldTooltip.displayName = 'WorldTooltip';

export default WorldTooltip;