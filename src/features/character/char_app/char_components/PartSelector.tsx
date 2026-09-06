
import React, { useState, useRef, useEffect } from 'react';
import { CharacterPart, PartCategory } from '@/features/character/char_app/char_types';
import { PART_CATEGORIES_ORDER } from '@/features/character/char_app/char_constants';
import PartItem from '@/features/character/char_app/char_components/PartItem';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Translations } from '@/core/types';

interface PartSelectorProps {
  availableParts: CharacterPart[];
  onAddPart: (part: CharacterPart) => void;
  onDeleteCustomPart: (part: CharacterPart) => void;
  onReplaceImage: (partId: string, imageData: string, width: number, height: number) => Promise<void>;
  themeStyles: ThemeModeStyles;
  translations: Translations;
  showNotification: (args: { type: 'success' | 'error' | 'info'; text: string }) => void;
}

const PartSelector: React.FC<PartSelectorProps> = ({ 
  availableParts, 
  onAddPart,
  onDeleteCustomPart,
  onReplaceImage,
  themeStyles,
  translations,
  showNotification
}) => {
  const [activeCategory, setActiveCategory] = useState<PartCategory>(PART_CATEGORIES_ORDER[0]);
  const scrollableCategoriesRef = useRef<HTMLDivElement>(null);
  const [isDraggingCategories, setIsDraggingCategories] = useState(false);
  const [startXCategories, setStartXCategories] = useState(0);
  const [scrollLeftStartCategories, setScrollLeftStartCategories] = useState(0);

  const partsForCategory = availableParts.filter(p => p.category === activeCategory);

  const handleCategoryChange = (category: PartCategory) => {
    setActiveCategory(category);
  };

  const handleMouseDownCategories = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!scrollableCategoriesRef.current || e.button !== 0) return;
    if (scrollableCategoriesRef.current.scrollWidth <= scrollableCategoriesRef.current.clientWidth) return;

    setIsDraggingCategories(true);
    setStartXCategories(e.pageX - scrollableCategoriesRef.current.offsetLeft);
    setScrollLeftStartCategories(scrollableCategoriesRef.current.scrollLeft);
    scrollableCategoriesRef.current.style.cursor = 'grabbing';
    scrollableCategoriesRef.current.style.userSelect = 'none';
  };

  const handleTouchStartCategories = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!scrollableCategoriesRef.current) return;
    if (scrollableCategoriesRef.current.scrollWidth <= scrollableCategoriesRef.current.clientWidth) return;
    
    const touch = e.touches[0];
    setIsDraggingCategories(true);
    setStartXCategories(touch.pageX - scrollableCategoriesRef.current.offsetLeft);
    setScrollLeftStartCategories(scrollableCategoriesRef.current.scrollLeft);
    scrollableCategoriesRef.current.style.userSelect = 'none'; 
  };

  useEffect(() => {
    const categoriesEl = scrollableCategoriesRef.current;

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingCategories || !categoriesEl) return;
      e.preventDefault();
      const x = e.pageX - categoriesEl.offsetLeft;
      const walk = x - startXCategories;
      categoriesEl.scrollLeft = scrollLeftStartCategories - walk;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDraggingCategories || !categoriesEl) return;
      if (categoriesEl.scrollWidth > categoriesEl.clientWidth) {
        e.preventDefault(); 
      }
      const touch = e.touches[0];
      const x = touch.pageX - categoriesEl.offsetLeft;
      const walk = x - startXCategories;
      categoriesEl.scrollLeft = scrollLeftStartCategories - walk;
    };

    const handleMouseUpOrTouchEnd = () => {
      if (!categoriesEl) return;
      setIsDraggingCategories(false);
      if (categoriesEl.scrollWidth > categoriesEl.clientWidth) {
        categoriesEl.style.cursor = 'grab';
      } else {
        categoriesEl.style.cursor = 'default';
      }
      categoriesEl.style.removeProperty('user-select');
    };

    if (isDraggingCategories) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUpOrTouchEnd);
      document.addEventListener('touchmove', handleTouchMove, { passive: false });
      document.addEventListener('touchend', handleMouseUpOrTouchEnd);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUpOrTouchEnd);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleMouseUpOrTouchEnd);
    };
  }, [isDraggingCategories, startXCategories, scrollLeftStartCategories]);
  
  useEffect(() => {
    const categoriesEl = scrollableCategoriesRef.current;
    if (categoriesEl) {
      const updateCursorAndGrabState = () => {
        if (categoriesEl.scrollWidth > categoriesEl.clientWidth) {
          categoriesEl.style.cursor = isDraggingCategories ? 'grabbing' : 'grab';
        } else {
          categoriesEl.style.cursor = 'default';
        }
      };
      updateCursorAndGrabState(); 
      const resizeObserver = new ResizeObserver(updateCursorAndGrabState);
      resizeObserver.observe(categoriesEl);
      return () => resizeObserver.disconnect();
    }
  }, [isDraggingCategories, availableParts]); // Re-check on availableParts and dragging state

  const partSelectorClasses = `flex flex-col p-3 md:p-4 rounded-lg h-full w-full overflow-hidden ${themeStyles.cardClasses.split(' ').filter(c => c.startsWith('bg-') || c.startsWith('border-')).join(' ')}`;
  const categoryButtonActiveClasses = `${themeStyles.primaryButtonClasses} scale-105`;
  const categoryButtonInactiveClasses = `${themeStyles.secondaryButtonClasses} opacity-80 hover:opacity-100`;
  const headingColorClass = themeStyles.dashboardSectionHeaderTextClasses.match(/text-\S+/)?.[0] || themeStyles.text;

  return (
    <div className={partSelectorClasses}>
      <div className="mb-3 md:mb-4">
        <h3 className={`text-base sm:text-lg font-semibold mb-1.5 sm:mb-2 ${headingColorClass}`}>{translations['characterStudio.partSelector.categories'] || "Categorias"}</h3>
        <div 
          ref={scrollableCategoriesRef}
          className={`flex overflow-x-auto whitespace-nowrap gap-1 sm:gap-2 pb-2 horizontal-scroll-tabs ${isDraggingCategories ? 'cursor-grabbing' : (scrollableCategoriesRef.current && scrollableCategoriesRef.current.scrollWidth > scrollableCategoriesRef.current.clientWidth ? 'cursor-grab' : 'cursor-default')}`}
          onMouseDown={handleMouseDownCategories}
          onTouchStart={handleTouchStartCategories}
        >
          {PART_CATEGORIES_ORDER.map(category => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-full transition-all duration-200 ease-in-out ${
                activeCategory === category ? categoryButtonActiveClasses : categoryButtonInactiveClasses
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-grow overflow-y-auto custom-scrollbar -m-2 p-2">
        {partsForCategory.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {partsForCategory.map(part => (
              <PartItem
                key={part.id}
                part={part}
                onAdd={onAddPart}
                onDeleteCustom={onDeleteCustomPart}
                onReplaceImage={onReplaceImage}
                themeStyles={themeStyles}
                translations={translations}
                showNotification={showNotification}
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-sm opacity-70 p-4">{translations['characterStudio.partSelector.noPartsInCategory'] || "Nenhuma parte nesta categoria."}</p>
        )}
      </div>
    </div>
  );
};

export default PartSelector;