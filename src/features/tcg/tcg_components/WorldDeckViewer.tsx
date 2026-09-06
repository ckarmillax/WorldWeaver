
import React, { useState, useMemo } from 'react';
import { Card, Deck, CardGameSystem } from '@/features/tcg/tcg_types';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import Button from '@/features/tcg/tcg_components/tcg_common/Button';
import { TrashIcon, PencilAltIcon } from '@/features/tcg/tcg_components/icons/HeroIcons';

interface WorldDeckViewerProps {
  decks: Deck[];
  currentThemeStyles: ThemeModeStyles;
  translations: Record<string, string>;
  onEditDeck: (deck: Deck) => void;
  requestDeleteDeck: (deck: Deck) => void;
}

const WorldDeckViewer: React.FC<WorldDeckViewerProps> = ({ decks, currentThemeStyles, translations, onEditDeck, requestDeleteDeck }) => {

  const sortedDecks = useMemo(() => {
    return [...decks].sort((a, b) => a.name.localeCompare(b.name));
  }, [decks]);

  const headingClasses = `text-2xl font-semibold mb-4 ${currentThemeStyles.welcomeGradientClasses}`;
  const subHeadingClasses = `text-xl font-semibold mb-4 ${currentThemeStyles.welcomeGradientClasses.replace('text-transparent', '')}`;

  return (
    <div className="space-y-6">
      <h2 className={headingClasses}>Decks Salvos</h2>

      <div>
        <h3 className={subHeadingClasses}>Todos os Decks ({sortedDecks.length})</h3>
        {sortedDecks.length > 0 ? (
            <ul className="space-y-3 max-h-[calc(100vh-400px)] overflow-y-auto pr-2 custom-scrollbar">
                {sortedDecks.map(deck => (
                    <li key={deck.id} className={`${currentThemeStyles.dashboardSectionClasses} !p-3 flex items-center justify-between !bg-opacity-50`}>
                        <div className="flex-grow min-w-0">
                            <p className="font-semibold truncate" title={deck.name}>{deck.name}</p>
                            <div className="flex items-center space-x-2 text-xs opacity-80 mt-1">
                                <span>({deck.cards.length} cartas)</span>
                                {deck.worldName && (
                                    <span className="px-2 py-0.5 rounded-full" style={{backgroundColor: currentThemeStyles.bodyBg, color: 'inherit'}}>{deck.worldName}</span>
                                )}
                            </div>
                        </div>
                        <div className="flex-shrink-0 flex items-center space-x-1">
                            <Button themeStyles={currentThemeStyles} variant="ghost" size="sm" onClick={() => onEditDeck(deck)}><PencilAltIcon className="w-4 h-4"/> Editar</Button>
                            <Button themeStyles={currentThemeStyles} variant="ghost" size="sm" className="!text-red-500 hover:!text-red-400" onClick={() => requestDeleteDeck(deck)}><TrashIcon className="w-4 h-4"/></Button>
                        </div>
                    </li>
                ))}
            </ul>
        ) : (
            <p className="opacity-70 mt-4">
                Nenhum deck criado ainda.
            </p>
        )}
      </div>
    </div>
  );
};

export default WorldDeckViewer;