// components/shared/SimpleTooltip.tsx
import React, { forwardRef } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { SimpleTooltipProps } from '../../types';
import { tailwindColorToHex, getContrastingTextColor, calculateBrightness } from '../../utils/colorUtils';

const SimpleTooltip = forwardRef<HTMLDivElement, SimpleTooltipProps>(({
  id,
  isVisible,
  text,
  position,
  themeStyles,
}, ref) => {
  if (!isVisible || !text || !position) return null;

  const appIsDarkTheme = document.documentElement.classList.contains('dark');

  // Determine background and text color from cardTitleBarClasses for consistency
  let tooltipBackgroundColor = appIsDarkTheme ? '#374151' : '#F3F4F6'; // Fallback (gray-700 / gray-100)
  let tooltipTextColor = appIsDarkTheme ? '#F9FAFB' : '#1F2937'; // Fallback (gray-50 / gray-800)
  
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
      else tooltipTextColor = getContrastingTextColor(tooltipBackgroundColor); // Fallback to contrast if text color is invalid/transparent
    } else {
      // If no explicit text color in titleBarClasses, derive from its background
      tooltipTextColor = getContrastingTextColor(tooltipBackgroundColor);
    }
  }
  
  // Ensure text color has enough contrast with the derived background
  if (calculateBrightness(tooltipBackgroundColor) > 128 && calculateBrightness(tooltipTextColor) > 128) { // Both light
    tooltipTextColor = '#1F2937'; // Dark gray for light background
  } else if (calculateBrightness(tooltipBackgroundColor) < 129 && calculateBrightness(tooltipTextColor) < 129) { // Both dark
    tooltipTextColor = '#F9FAFB'; // Light gray for dark background
  }


  const tooltipBorderColor = calculateBrightness(tooltipBackgroundColor) > 128 ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)';

  const tooltipDynamicStyle: React.CSSProperties = {
    position: 'fixed',
    left: `${position.x + 10}px`, // Offset slightly from cursor
    top: `${position.y + 10}px`,  // Offset slightly from cursor
    zIndex: 10000, // High z-index
    pointerEvents: 'none', // Tooltip itself should not be interactive
    padding: '6px 10px', // Slightly smaller padding
    borderRadius: '6px',  // Slightly smaller border radius
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    fontSize: '0.75rem', // text-xs
    lineHeight: '1rem',  // leading-tight
    maxWidth: '250px',   // Max width for readability
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    backgroundColor: tooltipBackgroundColor,
    color: tooltipTextColor,
    border: `1px solid ${tooltipBorderColor}`,
    // Viewport adjustment (basic example, more complex logic might be needed)
    transform: 'translate(0, 0)', // Placeholder for potential transform adjustments
  };
  
  // Basic viewport collision detection and adjustment
  // This logic needs to run after the component mounts to get its dimensions
  // For simplicity in this context, we're doing a basic adjustment.
  // A more robust solution would use useLayoutEffect and measure the tooltip.
  const viewportMargin = 10;
  if (typeof window !== 'undefined') {
    if (position.x + 250 + viewportMargin > window.innerWidth) { // 250 is maxWidth
      tooltipDynamicStyle.left = `${position.x - 250 - 10}px`; // Show on left
    }
    if (position.y + 100 + viewportMargin > window.innerHeight) { // Assuming approx 100px height
      tooltipDynamicStyle.top = `${position.y - 100 - 10}px`; // Show above
    }
  }


  return (
    <div ref={ref} id={id} style={tooltipDynamicStyle} role="tooltip" aria-live="polite">
      {text}
    </div>
  );
});

SimpleTooltip.displayName = 'SimpleTooltip';

export default SimpleTooltip;
