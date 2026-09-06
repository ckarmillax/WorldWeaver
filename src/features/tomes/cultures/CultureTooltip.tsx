// tomes_of_creation/cultures/CultureTooltip.tsx
import React, { forwardRef, useMemo, useEffect } from 'react';
import { CultureTooltipProps, CustomCulturalAttribute } from '@/core/types';
import { getContrastingTextColor, calculateBrightness, tailwindColorToHex } from '@/core/utils/colorUtils';
import { ATTRIBUTE_DEFINITIONS } from '@/features/tomes/cultures/constants';
import { useGetAllItems } from '@/features/app-data/crudHooks';
import { STORE_NAMES } from '@/core/utils/db';

interface UnifiedAttributeDefinition {
    key: string;
    label: string;
    valueLabels: Record<string, string>;
}

const CultureTooltip = forwardRef<HTMLDivElement, CultureTooltipProps>(({
  isVisible,
  content,
  position,
  themeStyles,
  translations,
}, ref) => { 
  const { data: customAttributes, isLoading: isLoadingCustomAttrs } = useGetAllItems<CustomCulturalAttribute>(STORE_NAMES.CUSTOM_CULTURAL_ATTRIBUTES);
  
  const allAttributeDefinitions = useMemo(() => {
    const definitions = new Map<string, UnifiedAttributeDefinition>();

    // Add predefined attributes
    ATTRIBUTE_DEFINITIONS.forEach(def => {
        definitions.set(def.key, {
            key: def.key,
            label: translations[`culture.attribute.${def.key}.label`] || def.key,
            valueLabels: Object.fromEntries(Array.from({length: 7}, (_, i) => {
                const val = i - 3;
                const key = `culture.attribute.${def.key}.value${val === 0 ? '0' : val}`;
                return [String(val), translations[key] || String(val)];
            }))
        });
    });

    // Add custom attributes, using their DB ID as the key
    (customAttributes || []).forEach(attr => {
        if (attr.id !== undefined) {
             definitions.set(String(attr.id), {
                key: String(attr.id),
                label: attr.name,
                valueLabels: attr.labels
            });
        }
    });

    return definitions;
  }, [customAttributes, translations]);


  if (!isVisible || !content) return null;

  const summaryPreview = content.summary && content.summary.length > 150
    ? `${content.summary.substring(0, 150)}...`
    : content.summary;
    
  const characteristicsWithValue = Object.entries(content.characteristics || {}).filter(([_, value]) => !!value);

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
    width: '400px',
    maxWidth: '450px',
    padding: '12px',
    borderRadius: '8px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    maxHeight: '400px',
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
  
  return (
    <div
      ref={ref}
      style={tooltipStyle}
      className="custom-scrollbar"
      role="tooltip"
      id={`culture-tooltip-${content.id}`}
      aria-live="polite"
    >
      <h4 style={titleStyle}>
        <span>{content.name}</span>
      </h4>
      <div style={{ fontSize: '0.75rem' /* text-xs */ }} className="space-y-2">
        {summaryPreview && (
          <div>
            <span style={textKeyStyle}>{translations['cultureCreator.description.label'] || "Descrição"}:</span>
            <p style={{ margin: 0 }}>{summaryPreview}</p>
          </div>
        )}
        {Object.keys(content.attributes || {}).length > 0 && (
          <div>
            <span style={textKeyStyle}>{translations['cultureCreator.attributes.title'] || "Atributos"}:</span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-1 text-[10px]">
              {Object.entries(content.attributes).map(([key, value]) => {
                  const definition = allAttributeDefinitions.get(key);
                  if (!definition) return null;
                  const valueLabel = definition.valueLabels[String(value)] || value;
                  return (
                      <div key={key} className="flex justify-between items-center">
                          <span className="opacity-80 truncate" title={definition.label}>{definition.label}:</span>
                          <span className="font-semibold ml-1">{valueLabel}</span>
                      </div>
                  )
              })}
            </div>
          </div>
        )}
        {characteristicsWithValue.length > 0 && (
          <div>
            <span style={textKeyStyle}>{translations['cultureCreator.characteristics.title'] || "Características"}:</span>
            <div className="grid grid-cols-2 gap-x-3 text-[10px] mt-1">
              {characteristicsWithValue.map(([key, value]) => (
                <div key={key} className="truncate">
                  <strong className="opacity-80 ">{translations[`culture.characteristic.${key}`] || key}:</strong> {value as string}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

CultureTooltip.displayName = 'CultureTooltip';

export default CultureTooltip;
