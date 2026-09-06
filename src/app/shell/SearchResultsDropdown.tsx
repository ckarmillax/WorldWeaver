
import React from 'react';
import { SearchResultItem, Translations } from '@/core/types';
import { ThemeModeStyles } from '@/themes/defaultTheme';


interface SearchResultsDropdownProps {
  results: SearchResultItem[];
  isLoading: boolean;
  onSelectResult: (result: SearchResultItem) => void;
  themeStyles: ThemeModeStyles;
  translations: Translations;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
  searchTerm: string; // Added searchTerm prop
}

const SearchResultsDropdown: React.FC<SearchResultsDropdownProps> = ({
  results,
  isLoading,
  onSelectResult,
  themeStyles,
  translations,
  dropdownRef,
  searchTerm, // Destructure searchTerm
}) => {
  const themeMode = document.documentElement.classList.contains('dark') ? 'dark' : 'light'; // Moved declaration up

  let dropdownBgClass = themeStyles.cardClasses.match(/bg-\[?(#[0-9a-fA-F]{3,6})\]?/)?.[1] || 
                        themeStyles.cardClasses.match(/bg-([a-zA-Z]+-\d{2,3})/)?.[0] || 
                        themeStyles.bodyBg;

  let isTailwindBg = dropdownBgClass.startsWith('bg-') && !dropdownBgClass.startsWith('bg-[');
  
  if (dropdownBgClass === themeStyles.bodyBg && !isTailwindBg) {
      // If cardClasses didn't provide a specific bg, and bodyBg is a raw color,
      // we might want a slightly offset color for the dropdown, or use a generic Tailwind class.
      // If cardClasses is simple like 'bg-white', dropdownBgClass would be 'bg-white'.
      // If cardClasses is 'bg-[#ABCDEF]', dropdownBgClass would be '#ABCDEF'.
  } else if (!isTailwindBg && !dropdownBgClass.startsWith('#') && !dropdownBgClass.startsWith('rgb')) {
      // Fallback if parsing complex themeStyles.cardClasses fails to get a usable bg
      dropdownBgClass = themeMode === 'dark' ? 'bg-gray-700' : 'bg-white';
      isTailwindBg = true;
  }
  

  let inlineBgStyle: React.CSSProperties = {};
  if (!isTailwindBg) {
    inlineBgStyle.backgroundColor = dropdownBgClass;
    dropdownBgClass = ''; // Clear class if style is inline
  }

  const textColor = themeStyles.text.startsWith('text-') ? themeStyles.text : '';
  const inlineTextStyle: React.CSSProperties = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};
  
  // Determine border color. Prefer a slightly contrasting border.
  let borderColorClass = 'border-gray-300 dark:border-gray-600'; // Generic fallback
  if (themeStyles.secondaryButtonClasses) {
    const match = themeStyles.secondaryButtonClasses.match(/border-(.+?)(?:\s|$|\[)/);
    if (match && match[0]) {
      borderColorClass = match[0];
    }
  }
  // If the determined dropdownBgClass is very dark or very light, adjust border for visibility
  const bodyBgIsDark = themeMode === 'dark';
  if (isTailwindBg) {
    if (dropdownBgClass.includes('black') || dropdownBgClass.includes('gray-800') || dropdownBgClass.includes('gray-900') || dropdownBgClass.includes('indigo-900') || dropdownBgClass.includes('purple-900')) {
      borderColorClass = 'border-gray-600';
    } else if (dropdownBgClass.includes('white') || dropdownBgClass.includes('gray-100') || dropdownBgClass.includes('yellow-50')) {
      borderColorClass = 'border-gray-300';
    }
  } else if (inlineBgStyle.backgroundColor) {
     // Basic check for inline bg color brightness, crude but better than nothing
    const color = inlineBgStyle.backgroundColor.toString().toLowerCase();
    if (color.startsWith('#') && (color.length === 4 || color.length === 7)) {
        const r = parseInt(color.length === 4 ? color[1] + color[1] : color.substring(1, 3), 16);
        const g = parseInt(color.length === 4 ? color[2] + color[2] : color.substring(3, 5), 16);
        const b = parseInt(color.length === 4 ? color[3] + color[3] : color.substring(5, 7), 16);
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        borderColorClass = brightness < 128 ? 'border-gray-600' : 'border-gray-300';
    }
  }


  return (
    <div
      ref={dropdownRef}
      className={`absolute top-full left-0 right-0 mt-1 max-h-72 overflow-y-auto shadow-lg rounded-md z-40 
                 ${isTailwindBg ? dropdownBgClass : ''} ${textColor} ${borderColorClass} border`}
      style={{...inlineBgStyle, ...inlineTextStyle}}
      tabIndex={-1} // Make it focusable for blur event handling if needed, but items inside handle selection
    >
      {isLoading && (
        <div className="p-3 text-center opacity-75 text-sm" style={inlineTextStyle}>{translations['search.loading'] || 'Searching...'}</div>
      )}
      {!isLoading && results.length === 0 && searchTerm.trim() !== '' && (
        <div className="p-3 text-center opacity-75 text-sm" style={inlineTextStyle}>
          {(translations['search.noResultsForTerm'] || 'No results found for "{searchTerm}".').replace('{searchTerm}', searchTerm)}
        </div>
      )}
      {!isLoading && results.length === 0 && searchTerm.trim() === '' && ( // Handles empty results with empty search term
        <div className="p-3 text-center opacity-75 text-sm" style={inlineTextStyle}>{translations['search.noResults'] || 'No results found.'}</div>
      )}
      {!isLoading && results.length > 0 && (
        <ul role="listbox">
          {results.map((result) => (
            <li
              key={`${result.type}-${result.id}`}
              onClick={() => onSelectResult(result)}
              onMouseDown={(e) => e.preventDefault()} 
              className={`px-3 py-2.5 hover:bg-opacity-20 cursor-pointer flex items-center space-x-2.5
                          ${themeStyles.secondaryButtonClasses.match(/hover:bg-\[?(#[0-9a-fA-F]{3,6})\]?/)?.[0] || 
                            themeStyles.secondaryButtonClasses.match(/hover:bg-([a-zA-Z]+-\d{2,3})/)?.[0] || 
                            (bodyBgIsDark ? 'hover:bg-gray-600' : 'hover:bg-gray-200')
                          }`}
              role="option"
              aria-selected="false"
              tabIndex={0} 
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectResult(result);}}}
            >
              {result.icon && <span className="flex-shrink-0 w-4 h-4 opacity-80" style={inlineTextStyle}>{result.icon}</span>}
              <div className="flex-grow min-w-0">
                <p className="text-sm font-medium truncate" style={inlineTextStyle}>{result.name}</p>
                <p className="text-xs opacity-70 truncate" style={inlineTextStyle}>{result.type}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchResultsDropdown;
