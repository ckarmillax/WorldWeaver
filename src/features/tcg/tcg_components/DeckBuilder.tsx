
import React, { useState, useCallback, useMemo } from 'react';
import { Card, Deck, CardGameSystem } from '@/features/tcg/tcg_types';
import Button from '@/features/tcg/tcg_components/tcg_common/Button';
import Input from '@/features/tcg/tcg_components/tcg_common/Input';
import Select from '@/features/tcg/tcg_components/tcg_common/Select';
import CardPreview from '@/features/tcg/tcg_components/CardPreview';
import { GAME_SYSTEMS } from '@/features/tcg/tcg_constants';
import { PlusCircleIcon, TrashIcon } from '@/features/tcg/tcg_components/icons/HeroIcons';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import Modal from '@/features/character/char_app/char_components/Modal';


interface DeckBuilderProps {
  cards: Card[];
  decks: Deck[];
  onSaveDecks: (decks: Deck[]) => void;
  requestDeleteDeck: (deck: Deck) => void;
  currentThemeStyles: ThemeModeStyles;
  translations: Record<string, string>;
}

const DeckBuilder: React.FC<DeckBuilderProps> = ({ cards, decks, onSaveDecks, requestDeleteDeck, currentThemeStyles, translations }) => {
  const [currentDeck, setCurrentDeck] = useState<Partial<Deck>>({ name: '', cards: [], gameSystem: CardGameSystem.CUSTOM_SYSTEM, worldName: '' });
  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
  const [selectedCardToAdd, setSelectedCardToAdd] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [hoveredCard, setHoveredCard] = useState<Card | null>(null);
  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);


  const availableCardsForDeck = cards.filter(card => card.gameSystem === currentDeck.gameSystem && card.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (error) setError(null);
    if (name === "gameSystem") {
      setCurrentDeck(prev => ({ ...prev, [name]: value as CardGameSystem, cards: [] }));
    } else {
      setCurrentDeck(prev => ({ ...prev, [name]: value }));
    }
  };

  const addCardToDeck = () => {
    if (!selectedCardToAdd) return;
    const card = cards.find(c => c.id === selectedCardToAdd);
    if (card && currentDeck.cards) {
      const cardCountInDeck = currentDeck.cards.filter(c => c.id === card.id).length;
      let limit = 3; 
      if (currentDeck.gameSystem === CardGameSystem.MTG) {
        limit = card.cardSuperType?.toLowerCase().includes('lendário') || card.cardSuperType?.toLowerCase().includes('legendary') ? 1 : 4;
      }
      
      if (cardCountInDeck < limit) {
        setCurrentDeck(prev => ({ ...prev, cards: [...(prev.cards || []), card] }));
      } else {
        alert(`Não é possível adicionar mais de ${limit} cópias de "${card.name}" para este tipo de deck.`);
      }
    }
    setSelectedCardToAdd('');
  };

  const removeCardFromDeck = (cardIdToRemove: string) => {
    if (currentDeck.cards) {
      const cardIndex = currentDeck.cards.findIndex(c => c.id === cardIdToRemove);
      if (cardIndex !== -1) {
        const newCards = [...currentDeck.cards];
        newCards.splice(cardIndex, 1);
        setCurrentDeck(prev => ({ ...prev, cards: newCards }));
      }
    }
  };

  const handleSaveDeck = () => {
    if (!currentDeck.name || !currentDeck.gameSystem) {
      setError(translations['deckBuilder.error.nameAndSystemRequired'] || 'Nome do deck e sistema de jogo são obrigatórios.');
      return;
    }
    setError(null);
    const deckToSave: Deck = {
      id: editingDeckId || `deck-${Date.now()}`,
      name: currentDeck.name!,
      cards: currentDeck.cards || [],
      gameSystem: currentDeck.gameSystem!,
      worldName: currentDeck.worldName,
    };

    let updatedDecks;
    if (editingDeckId) {
      updatedDecks = decks.map(d => d.id === editingDeckId ? deckToSave : d);
    } else {
      updatedDecks = [...decks, deckToSave];
    }
    onSaveDecks(updatedDecks);
    handleClearForm();
  };
  
  const handleLoadDeck = (deck: Deck) => {
    setEditingDeckId(deck.id);
    setCurrentDeck(deck);
    setIsLoadModalOpen(false);
  };

  const handleDeleteDeckFromModal = (deck: Deck) => {
    requestDeleteDeck(deck);
  };
  
  const handleClearForm = () => {
    setCurrentDeck({ name: '', cards: [], gameSystem: CardGameSystem.CUSTOM_SYSTEM, worldName: '' });
    setEditingDeckId(null);
    setSearchTerm('');
  };

  const sectionClasses = `${currentThemeStyles.dashboardSectionClasses} p-6 rounded-lg shadow-xl space-y-4 custom-scrollbar`;
  const headingClasses = `text-2xl font-semibold mb-4 ${currentThemeStyles.welcomeGradientClasses}`;
  const subHeadingClasses = `text-xl font-semibold mb-4 ${currentThemeStyles.welcomeGradientClasses.replace('text-transparent', '')}`; // Ensure text visible for subheadings
  const listHoverBg = currentThemeStyles.secondaryButtonClasses.match(/hover:bg-([\w-]+)/)?.[0] || 'hover:bg-gray-600'; // Extract hover bg

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={sectionClasses}>
          <h2 className={headingClasses}>{editingDeckId ? 'Editar Deck' : 'Criar Novo Deck'}</h2>
          {error && <p className="text-red-700 dark:text-red-300 text-sm mb-3 p-2 bg-red-100 dark:bg-red-900/60 border border-red-300 dark:border-red-600 rounded-md font-medium">{error}</p>}
          <Input themeStyles={currentThemeStyles} name="name" label="Nome do Deck" value={currentDeck.name || ''} onChange={handleInputChange} placeholder="Ex: Poder do Dragão" maxLength={50} />
          <Select themeStyles={currentThemeStyles} name="gameSystem" label="Sistema de Jogo" value={currentDeck.gameSystem || CardGameSystem.CUSTOM_SYSTEM} onChange={handleInputChange} options={GAME_SYSTEMS.map(s => ({value: s, label: s}))} />
          <Select 
            themeStyles={currentThemeStyles} 
            name="worldName" 
            label="Associar a um Mundo" 
            value={currentDeck.worldName || ''}
            onChange={handleInputChange}
            options={[]}
            placeholder="Nenhum mundo associado"
          />
          
          <div className={`mt-4 pt-4 border-t ${currentThemeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0] || 'border-gray-700'}`}>
              <h3 className={`text-lg font-medium mb-2 ${currentThemeStyles.text}`}>Adicionar Cartas</h3>
              <Input themeStyles={currentThemeStyles} name="searchTerm" label="Buscar Cartas" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Filtrar cartas..." />
              <Select
                  themeStyles={currentThemeStyles}
                  label="Selecionar Carta para Adicionar"
                  value={selectedCardToAdd}
                  onChange={(e) => setSelectedCardToAdd(e.target.value)}
                  options={availableCardsForDeck.map(c => ({ value: c.id, label: `${c.name} (${c.cardType})` }))}
                  placeholder="-- Selecione uma Carta --"
              />
              <Button themeStyles={currentThemeStyles} onClick={addCardToDeck} disabled={!selectedCardToAdd} className="w-full mt-2" leftIcon={<PlusCircleIcon className="w-5 h-5"/>}>Adicionar ao Deck</Button>
          </div>

          <div className="flex space-x-3 mt-6">
              <Button themeStyles={currentThemeStyles} onClick={handleSaveDeck} className="flex-1">
                {editingDeckId ? 'Atualizar Deck' : 'Salvar Deck'}
              </Button>
              <Button themeStyles={currentThemeStyles} onClick={() => setIsLoadModalOpen(true)} variant="secondary">Carregar Deck</Button>
          </div>
           {editingDeckId && <Button themeStyles={currentThemeStyles} onClick={handleClearForm} variant="ghost" className="w-full mt-1">Cancelar Edição</Button>}

        </div>

        <div className={`${sectionClasses} md:col-span-2 relative`}>
          <h3 className={`${subHeadingClasses} break-words`}>
              Conteúdo do Deck: {currentDeck.name || "Deck Sem Título"} ({currentDeck.cards?.length || 0} cartas)
          </h3>
          {currentDeck.cards && currentDeck.cards.length > 0 ? (
            <ul className="space-y-2 max-h-[calc(100vh-350px)] overflow-y-auto pr-2 custom-scrollbar">
              {currentDeck.cards.map((card, index) => (
                <li 
                  key={`${card.id}-${index}`} 
                  className={`${currentThemeStyles.secondaryButtonClasses} !bg-opacity-40 ${listHoverBg} !py-2 !px-3 flex items-center justify-between cursor-pointer`}
                  onMouseEnter={() => setHoveredCard(card)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <span className="text-sm" style={{color: 'inherit'}}>{card.name} ({card.cardType})</span>
                  <Button themeStyles={currentThemeStyles} onClick={() => removeCardFromDeck(card.id)} size="sm" variant="ghost" className="!text-red-500 hover:!text-red-400"><TrashIcon className="w-4 h-4"/></Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className={currentThemeStyles.text} style={{opacity: 0.7}}>Este deck está vazio. Adicione algumas cartas!</p>
          )}
          {hoveredCard && (
              <div className={`absolute top-10 right-6 z-20 p-2 rounded-lg shadow-2xl ${currentThemeStyles.cardClasses} border ${currentThemeStyles.cardTitleBarClasses.match(/border-(.+?)(?:\s|$|\[)/)?.[0] || 'border-gray-700'}`}>
                  <CardPreview card={hoveredCard} currentThemeStyles={currentThemeStyles}/>
              </div>
          )}
        </div>
      </div>

      {isLoadModalOpen && (
          <Modal isOpen={isLoadModalOpen} onClose={() => setIsLoadModalOpen(false)} title="Carregar Deck" themeStyles={currentThemeStyles} translations={translations} size="xl">
             <div className="max-h-[70vh] overflow-y-auto custom-scrollbar -m-2 p-2">
                 {decks.length > 0 ? (
                      <ul className="space-y-2 mt-2">
                           {decks.map(deck => (
                               <li key={deck.id} className={`${currentThemeStyles.dashboardSectionClasses} p-2 rounded-md flex justify-between items-center`}>
                                   <div className="flex-grow min-w-0">
                                       <span className="font-semibold text-sm truncate" title={deck.name}>{deck.name}</span>
                                       <div className="flex items-center space-x-2 text-xs opacity-80 mt-1">
                                           <span>({deck.cards.length} cartas)</span>
                                           {deck.worldName && (
                                               <span className="px-2 py-0.5 rounded-full" style={{backgroundColor: currentThemeStyles.bodyBg, color: 'inherit'}}>{deck.worldName}</span>
                                           )}
                                       </div>
                                   </div>
                                   <div className="flex space-x-1 flex-shrink-0">
                                       <button onClick={() => handleLoadDeck(deck)} className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs`}>Carregar</button>
                                       <button onClick={() => handleDeleteDeckFromModal(deck)} className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs !bg-red-500 hover:!bg-red-700 !text-white`}><TrashIcon className="w-4 h-4"/></button>
                                   </div>
                               </li>
                           ))}
                        </ul>
                 ) : (
                     <p className="text-center opacity-70 p-4">Nenhum deck encontrado.</p>
                 )}
            </div>
          </Modal>
      )}

    </>
  );
};

export default DeckBuilder;
