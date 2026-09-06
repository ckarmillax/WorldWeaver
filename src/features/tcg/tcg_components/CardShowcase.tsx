
import React, { useState, useMemo } from 'react';
import { Card } from '@/features/tcg/tcg_types';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import Input from '@/features/tcg/tcg_components/tcg_common/Input';
import Button from '@/features/tcg/tcg_components/tcg_common/Button';
import CardPreview from '@/features/tcg/tcg_components/CardPreview';
import { TrashIcon, PencilAltIcon } from '@/features/tcg/tcg_components/icons/HeroIcons';

interface CardShowcaseProps {
  currentThemeStyles: ThemeModeStyles;
  allCards: Card[];
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
  onEditRequest: (card: Card) => void;
  onDeleteCard: (cardId: string) => void;
}

const CardShowcase: React.FC<CardShowcaseProps> = ({
  currentThemeStyles,
  allCards,
  searchTerm,
  onSearchTermChange,
  onEditRequest,
  onDeleteCard,
}) => {
  const [hoveredCard, setHoveredCard] = useState<Card | null>(null);

  const filteredCards = useMemo(() => 
    allCards.filter(card => 
      card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (card.cardType && card.cardType.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (card.gameSystem && card.gameSystem.toLowerCase().includes(searchTerm.toLowerCase()))
    ).sort((a,b) => a.name.localeCompare(b.name)),
    [allCards, searchTerm]
  );

  const headingClasses = `text-2xl font-semibold mb-6 ${currentThemeStyles.welcomeGradientClasses}`;
  const cardItemClasses = `p-3 rounded-md flex justify-between items-center transition-colors duration-150 ${currentThemeStyles.dashboardSectionClasses} !bg-opacity-60 hover:!bg-opacity-80`;

  return (
    <div className="relative">
      <h2 className={headingClasses}>Vitrine de Cartas ({filteredCards.length} / {allCards.length})</h2>
      
      <Input 
        themeStyles={currentThemeStyles}
        name="showcaseSearchTerm" 
        placeholder="Buscar por nome, tipo ou sistema..." 
        value={searchTerm} 
        onChange={(e) => onSearchTermChange(e.target.value)} 
        containerClassName="mb-6"
      />

      {allCards.length === 0 ? (
        <div className="min-h-[60vh] flex items-center justify-center">
          <p className={currentThemeStyles.text} style={{opacity: 0.8}}>
            Nenhuma carta criada ainda. Vá para a aba "Criador" para começar!
          </p>
        </div>
      ) : filteredCards.length === 0 && allCards.length > 0 ? (
         <div className="min-h-[60vh] flex items-center justify-center">
            <p className={currentThemeStyles.text} style={{opacity: 0.8}}>
              Nenhuma carta encontrada com o termo "{searchTerm}".
            </p>
         </div>
      ) : (
        <ul className="space-y-3 max-h-[calc(100vh-250px)] min-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          {filteredCards.map(card => (
            <li 
              key={card.id} 
              className={cardItemClasses}
              onMouseEnter={() => setHoveredCard(card)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div className="flex-grow overflow-hidden mr-2">
                <span className="font-medium break-words" style={{color: 'inherit'}}>{card.name}</span>
                <p className="text-xs opacity-70 break-words" style={{color: 'inherit'}}>
                  {card.gameSystem} - {card.cardType}
                </p>
              </div>
              <div className="flex-shrink-0 flex space-x-2">
                <Button 
                  themeStyles={currentThemeStyles} 
                  onClick={() => onEditRequest(card)} 
                  size="sm" 
                  variant="ghost" 
                  title={`Editar ${card.name}`}
                  className="!p-1.5"
                >
                  <PencilAltIcon className="w-4 h-4" />
                </Button>
                <Button 
                  themeStyles={currentThemeStyles} 
                  onClick={() => onDeleteCard(card.id)} 
                  size="sm" 
                  variant="ghost" 
                  title={`Excluir ${card.name}`}
                  className="!text-red-500 hover:!text-red-400 !p-1.5"
                >
                  <TrashIcon className="w-4 h-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {hoveredCard && (
        <div 
            className={`fixed top-1/2 -translate-y-1/2 left-4 lg:left-10 z-50 p-2 rounded-lg shadow-2xl transition-opacity duration-200 ease-in-out pointer-events-none
                        ${currentThemeStyles.cardClasses} border ${currentThemeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0] || 'border-gray-700'}`}
        >
            <CardPreview card={hoveredCard} currentThemeStyles={currentThemeStyles}/>
        </div>
      )}
    </div>
  );
};

export default CardShowcase;