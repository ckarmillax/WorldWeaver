

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Card, Deck, LoreEntry, InteractiveStory, GameRules, ActiveTab, TCGIntroPhaseType, CardGameSystem, CardRarity, CardTypeCustom, FoilType } from '@/features/tcg/tcg_types';
import { APP_TITLE } from '@/features/tcg/tcg_constants';
import CardCreator from '@/features/tcg/tcg_components/CardCreator';
import DeckBuilder from '@/features/tcg/tcg_components/DeckBuilder';
import RulesForge from '@/features/tcg/tcg_components/RulesForge';
import CardShowcase from '@/features/tcg/tcg_components/CardShowcase'; 
import WorldDeckViewer from '@/features/tcg/tcg_components/WorldDeckViewer';
import { putItem, deleteItem, loadDataList, STORES, saveDataList } from '@/features/tcg/tcg_services/indexedDBService';
import { CogIcon, PencilAltIcon, CollectionIcon, BookOpenIcon, AdjustmentsIcon, CreditCardIcon, TrashIcon } from '@/features/tcg/tcg_components/icons/HeroIcons'; 
import { MaterialCheckCircleIcon as CheckCircleIcon, MaterialPublicIcon, MaterialInfoIcon } from '@/shared/components/MaterialIcons';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import TCGIntroScreen from '@/features/tcg/tcg_intro';
import { ThemeName, ThemeMode, Translations } from '@/core/types'; 
import { WindowControls } from '@/shared/components/CommonControls';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import Modal from '@/features/character/char_app/char_components/Modal';


interface TCGStudioAppProps {
  onGoBack: () => void; 
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; // Added
  activeThemeName: ThemeName; 
  themeMode: ThemeMode;
  onSetTcgIntroActive: (isActive: boolean) => void;
  skipIntro?: boolean;
  activeUserId?: number | null;
}

const initialCardState: Partial<Card> = {
  name: '',
  gameSystem: CardGameSystem.CUSTOM_SYSTEM, 
  cardType: CardTypeCustom.CHARACTER,
  cost: '',
  effectText: '',
  rarity: CardRarity.COMMON,
  imageUrl: undefined,
  customBgColor: undefined, 
  customTextColor: undefined,
  foilType: 'none', 
  levelStar: undefined,
  rank: undefined,
  counter: undefined,
  tribe: undefined,
};

const initialRulesState: GameRules = {
  id: `rules-${Date.now()}`,
  name: 'Novo Conjunto de Regras',
  startingLife: 20,
  startingHandSize: 7,
  maxDeckSize: 60,
  minDeckSize: 40,
  turnPhases: ["Compra", "Principal 1", "Combate", "Principal 2", "Final"],
  winConditions: ["Reduzir a vida do oponente a 0."],
  customRules: "",
};


const TCGStudioApp: React.FC<TCGStudioAppProps> = ({ 
    onGoBack, 
    currentThemeStyles,
    translations, // Consumed
    activeThemeName,
    themeMode,
    onSetTcgIntroActive,
    skipIntro,
    activeUserId,
}) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('cardCreator');
  const [cards, setCards] = useState<Card[]>([]);
  const [decks, setDecks] = useState<Deck[]>([]);
  const [gameRules, setGameRules] = useState<GameRules[]>([]);
  const [editingRules, setEditingRules] = useState<GameRules>(initialRulesState);
  
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [tcgIntroPhase, setTcgIntroPhase] = useState<TCGIntroPhaseType>(
    skipIntro ? TCGIntroPhaseType.ShowStudio : TCGIntroPhaseType.Initial
  );

  const [currentCardForm, setCurrentCardForm] = useState<Partial<Card>>(initialCardState);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [showColorPickerBg, setShowColorPickerBg] = useState(false);
  const [showColorPickerText, setShowColorPickerText] = useState(false);
  
  const [showcaseSearchTerm, setShowcaseSearchTerm] = useState('');

  // State for modals and toasts
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [cardToDelete, setCardToDelete] = useState<Card | null>(null);
  const [deckToDelete, setDeckToDelete] = useState<Deck | null>(null);
  const [ruleToDelete, setRuleToDelete] = useState<GameRules | null>(null);
  const [isRulesGalleryOpen, setIsRulesGalleryOpen] = useState(false);

  useEffect(() => {
    onSetTcgIntroActive(tcgIntroPhase < TCGIntroPhaseType.ShowStudio);
  }, [tcgIntroPhase, onSetTcgIntroActive]);

  useEffect(() => {
    if (tcgIntroPhase === TCGIntroPhaseType.ShowStudio) {
        return;
    }
    let timerId: number | undefined;
    switch (tcgIntroPhase) {
      case TCGIntroPhaseType.Initial:
        timerId = window.setTimeout(() => setTcgIntroPhase(TCGIntroPhaseType.ShowName), 50);
        break;
      case TCGIntroPhaseType.ShowName:
        timerId = window.setTimeout(() => setTcgIntroPhase(TCGIntroPhaseType.ShowSlogan), 2000);
        break;
      case TCGIntroPhaseType.ShowSlogan:
        timerId = window.setTimeout(() => setTcgIntroPhase(TCGIntroPhaseType.FadeOut), 6000); 
        break;
      case TCGIntroPhaseType.FadeOut:
        timerId = window.setTimeout(() => setTcgIntroPhase(TCGIntroPhaseType.ShowStudio), 1500);
        break;
    }
    return () => {
      if (timerId) clearTimeout(timerId);
    };
  }, [tcgIntroPhase]);

  useEffect(() => {
    const loadAllData = async () => {
      try {
        setIsLoadingData(true);
        const loadedCards = await loadDataList<Card>(STORES.CARDS, []);
        setCards(loadedCards);

        const loadedDecks = await loadDataList<Deck>(STORES.DECKS, []);
        setDecks(loadedDecks);
        
        const loadedGameRules = await loadDataList<GameRules>(STORES.GAME_RULES, []);
        setGameRules(loadedGameRules);

      } catch (error) {
        console.error("Erro ao carregar dados do IndexedDB:", error);
      } finally {
        setIsLoadingData(false);
      }
    };
    if (tcgIntroPhase === TCGIntroPhaseType.ShowStudio) {
        loadAllData();
    }
  }, [tcgIntroPhase]);
  
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
        setToast(null);
    }, 3000);
  };

  const handleSaveDecks = useCallback(async (newDecks: Deck[]) => {
    await saveDataList(STORES.DECKS, newDecks);
    setDecks(newDecks);
    showToast("Deck salvo com sucesso!");
  }, []);

  const requestDeleteDeck = (deck: Deck) => {
    setDeckToDelete(deck);
  };

  const confirmDeleteDeck = async () => {
    if (!deckToDelete) return;
    const newDecks = decks.filter(d => d.id !== deckToDelete.id);
    await saveDataList(STORES.DECKS, newDecks);
    setDecks(newDecks);
    setDeckToDelete(null);
    showToast("Deck excluído!");
  };
  
  const handleClearCardFormStates = useCallback(() => {
    setCurrentCardForm(initialCardState); 
    setEditingCardId(null);
    setShowColorPickerBg(false);
    setShowColorPickerText(false);
  }, []);

  const handleSaveCardFromCreator = useCallback(async (cardToSave: Card) => {
    let updatedCards;
    if (editingCardId) {
      updatedCards = cards.map(c => c.id === editingCardId ? cardToSave : c);
    } else {
      updatedCards = [...cards, cardToSave];
    }
    await putItem(STORES.CARDS, cardToSave); // Use putItem for add/update
    setCards(updatedCards);
    handleClearCardFormStates();
    showToast(translations['cardCreator.saveSuccess'] || "Carta salva com sucesso!");
  }, [cards, editingCardId, handleClearCardFormStates, translations]);
  
  const requestDeleteCard = (cardId: string) => {
    const card = cards.find(c => c.id === cardId);
    if (card) setCardToDelete(card);
  };

  const confirmDeleteCard = async () => {
    if (!cardToDelete) return;
    await deleteItem(STORES.CARDS, cardToDelete.id);
    const newCards = cards.filter(c => c.id !== cardToDelete.id);
    setCards(newCards);
    setCardToDelete(null);
    showToast("Carta excluída!");
  };
  
  const handleEditCardRequest = useCallback((cardToEdit: Card) => {
    setCurrentCardForm({...initialCardState, ...cardToEdit}); 
    setEditingCardId(cardToEdit.id);
    setShowColorPickerBg(!!cardToEdit.customBgColor);
    setShowColorPickerText(!!cardToEdit.customTextColor);
    setActiveTab('cardCreator');
  }, []);

  const handleSaveGameRules = useCallback(async (rulesToSave: GameRules) => {
    await putItem(STORES.GAME_RULES, rulesToSave);
    setGameRules(prev => {
        const index = prev.findIndex(r => r.id === rulesToSave.id);
        if (index > -1) {
            const newRules = [...prev];
            newRules[index] = rulesToSave;
            return newRules;
        }
        return [...prev, rulesToSave];
    });
    showToast("Regras salvas com sucesso!");
  }, []);
  
  const handleLoadRule = (ruleId: string) => {
    const rule = gameRules.find(r => r.id === ruleId);
    if (rule) {
      setEditingRules({...rule});
    }
    setIsRulesGalleryOpen(false);
  };

  const requestDeleteRule = (rule: GameRules) => {
    setRuleToDelete(rule);
  };
  
  const confirmDeleteRule = async () => {
    if(!ruleToDelete) return;
    await deleteItem(STORES.GAME_RULES, ruleToDelete.id);
    setGameRules(prev => prev.filter(r => r.id !== ruleToDelete.id));
    if (editingRules.id === ruleToDelete.id) {
        setEditingRules(initialRulesState);
    }
    setRuleToDelete(null);
    showToast("Conjunto de regras excluído!");
  };
  
  const handleEditDeckRequestFromWorldView = (deck: Deck) => {
    setEditingCardId(deck.id);
    setActiveTab('deckBuilder');
  };

  const NavButton: React.FC<{ tabName: ActiveTab; labelKey: string; defaultLabel: string; icon: React.ReactNode }> = ({ tabName, labelKey, defaultLabel, icon }) => (
    <button
      onClick={() => {
        setActiveTab(tabName);
      }}
      className={`flex items-center space-x-2 text-xs sm:text-sm rounded-lg transition-all duration-200 ease-in-out focus:outline-none 
                  ${activeTab === tabName 
                    ? currentThemeStyles.primaryButtonClasses + ' scale-105' 
                    : currentThemeStyles.secondaryButtonClasses}
                  px-3 py-2 sm:px-4 sm:py-3`}
      aria-label={translations[labelKey] || defaultLabel}
      aria-current={activeTab === tabName ? "page" : undefined}
    >
      {icon}
      <span>{translations[labelKey] || defaultLabel}</span>
    </button>
  );

  if (tcgIntroPhase < TCGIntroPhaseType.ShowStudio) {
    return <TCGIntroScreen 
              currentPhase={tcgIntroPhase} 
              themeStyles={currentThemeStyles}
              activeThemeName={activeThemeName}
              themeMode={themeMode}
            />;
  }
  
  const tcgStudioWrapperClasses = `${currentThemeStyles.cardClasses} flex flex-col h-full overflow-hidden`; 
  const tcgTitleBarClasses = `${currentThemeStyles.cardTitleBarClasses} flex items-center justify-between px-2`;

  const infoBox = (
    <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
        <MaterialInfoIcon className="w-8 h-8 mb-3" />
        <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para continuar."}</p>
    </div>
  );

  return (
    <div className={tcgStudioWrapperClasses} style={{ color: currentThemeStyles.text.startsWith('text-') ? undefined : currentThemeStyles.text }}>
       <div className={tcgTitleBarClasses}>
            <div className="flex-shrink-0">
                <WindowControls />
            </div>
            <h2 className="font-bold text-sm truncate px-2 flex-grow text-center">{translations['cardWeaver.appTitle'] || APP_TITLE}</h2>
            <button
                onClick={onGoBack}
                className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
                aria-label={translations['general.goBack'] || "Voltar"}
                title={translations['general.goBack'] || "Voltar"}
            >
                {translations['general.goBack'] || "Voltar"}
            </button>
      </div>

      <div className="flex flex-col flex-grow overflow-hidden relative" style={{ backgroundColor: currentThemeStyles.bodyBg }}>
        <header className={`${currentThemeStyles.headerClasses} p-2 sm:p-3 sticky top-0 z-30`}>
          <div className="container mx-auto flex items-center justify-center sm:justify-start">
            <nav 
              className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto whitespace-nowrap horizontal-scroll-tabs py-1" 
              aria-label={translations['cardWeaver.nav.ariaLabel'] || "TCG Studio Navigation"}
            >
              <NavButton tabName="cardCreator" labelKey="cardWeaver.nav.cardCreator" defaultLabel="Criador" icon={<PencilAltIcon className="w-4 h-4 sm:w-5 sm:h-5" />} />
              <NavButton tabName="cardShowcase" labelKey="cardWeaver.nav.cardShowcase" defaultLabel="Vitrine" icon={<CreditCardIcon className="w-4 h-4 sm:w-5 sm:h-5" />} />
              <NavButton tabName="deckBuilder" labelKey="cardWeaver.nav.deckBuilder" defaultLabel="Decks" icon={<CollectionIcon className="w-4 h-4 sm:w-5 sm:h-5" />} />
              <NavButton tabName="worldDeckViewer" labelKey="cardWeaver.nav.worldDeckViewer" defaultLabel="Mundo" icon={<MaterialPublicIcon className="w-4 h-4 sm:w-5 sm:h-5" />} />
              <NavButton tabName="rulesForge" labelKey="cardWeaver.nav.rulesForge" defaultLabel="Regras" icon={<CogIcon className="w-4 h-4 sm:w-5 sm:h-5" />} />
            </nav>
          </div>
        </header>

        <main className="flex-grow container mx-auto p-2 sm:p-4 md:p-6 overflow-y-auto custom-scrollbar"
              style={{ color: currentThemeStyles.text.startsWith('text-') ? undefined : currentThemeStyles.text }}
        >
          {isLoadingData ? (
             <div className="flex items-center justify-center h-full min-h-[calc(100vh-300px)]"> 
                <div 
                    className="text-xl font-semibold animate-pulse" 
                    style={{ 
                        color: currentThemeStyles.welcomeGradientClasses.includes('text-transparent') 
                               ? (currentThemeStyles.text.startsWith('text-') ? undefined : currentThemeStyles.text) 
                               : 'inherit'
                    }}
                >
                    {translations['cardWeaver.loadingData'] || "Carregando dados do estúdio..."}
                </div>
              </div>
          ) : !activeUserId ? (
            <div className="flex items-center justify-center h-full min-h-[calc(100vh-300px)]">
              {infoBox}
            </div>
          ) : (
            <div 
                className={`${currentThemeStyles.dashboardSectionClasses} p-3 sm:p-4 md:p-6 min-h-[calc(100vh-400px)]`} 
                style={{color: 'inherit'}}
            >
              {activeTab === 'cardCreator' && (
                <CardCreator 
                  currentThemeStyles={currentThemeStyles} 
                  initialCardData={currentCardForm}
                  onFormChange={setCurrentCardForm}
                  onFormSave={handleSaveCardFromCreator}
                  onFormClear={handleClearCardFormStates}
                  editingCardId={editingCardId}
                  showColorPickerBg={showColorPickerBg}
                  setShowColorPickerBg={setShowColorPickerBg}
                  showColorPickerText={showColorPickerText}
                  setShowColorPickerText={setShowColorPickerText}
                  translations={translations}
                />
              )}
              {activeTab === 'cardShowcase' && (
                <CardShowcase
                  currentThemeStyles={currentThemeStyles}
                  allCards={cards}
                  searchTerm={showcaseSearchTerm}
                  onSearchTermChange={setShowcaseSearchTerm}
                  onEditRequest={handleEditCardRequest}
                  onDeleteCard={requestDeleteCard}
                />
              )}
              {activeTab === 'deckBuilder' && <DeckBuilder currentThemeStyles={currentThemeStyles} cards={cards} decks={decks} onSaveDecks={handleSaveDecks} requestDeleteDeck={requestDeleteDeck} translations={translations} />}
              {activeTab === 'worldDeckViewer' && <WorldDeckViewer decks={decks} currentThemeStyles={currentThemeStyles} translations={translations} onEditDeck={(deck) => { setActiveTab('deckBuilder'); }} requestDeleteDeck={requestDeleteDeck} />}
              {activeTab === 'rulesForge' && <RulesForge currentThemeStyles={currentThemeStyles} initialRules={editingRules} onSaveRules={handleSaveGameRules} onOpenGallery={() => setIsRulesGalleryOpen(true)} />}
            </div>
          )}
        </main>
        
        {toast && (
          <div className={`fixed bottom-5 right-5 p-3 rounded-lg shadow-lg z-[101] text-white flex items-center animate-toast-in ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
             <CheckCircleIcon className="w-5 h-5 mr-2" />
             {toast.message}
          </div>
        )}

        {cardToDelete && (
            <ConfirmationModal isOpen={!!cardToDelete} title="Confirmar Exclusão de Carta" message={`Tem certeza que deseja excluir permanentemente a carta "${cardToDelete.name}"?`} confirmButtonText="Excluir Carta" cancelButtonText={translations['general.cancel'] || "Cancelar"} onConfirm={confirmDeleteCard} onCancel={() => setCardToDelete(null)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning" />
        )}
        {deckToDelete && (
            <ConfirmationModal isOpen={!!deckToDelete} title="Confirmar Exclusão de Deck" message={`Tem certeza que deseja excluir permanentemente o deck "${deckToDelete.name}"?`} confirmButtonText="Excluir Deck" cancelButtonText={translations['general.cancel'] || "Cancelar"} onConfirm={confirmDeleteDeck} onCancel={() => setDeckToDelete(null)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning" />
        )}
        
        {isRulesGalleryOpen && (
            <Modal isOpen={isRulesGalleryOpen} onClose={() => setIsRulesGalleryOpen(false)} title="Galeria de Regras" themeStyles={currentThemeStyles} translations={translations} size="lg">
                <div className="max-h-96 overflow-y-auto custom-scrollbar -m-2 p-2">
                    {gameRules.length > 0 ? (
                        <ul className="space-y-2">
                           {gameRules.map(rule => (
                               <li key={rule.id} className={`${currentThemeStyles.dashboardSectionClasses} p-2 rounded-md flex justify-between items-center`}>
                                   <span className="font-semibold text-sm truncate" title={rule.name}>{rule.name}</span>
                                   <div className="flex space-x-1">
                                       <button onClick={() => handleLoadRule(rule.id)} className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs`}>Carregar</button>
                                       <button onClick={() => requestDeleteRule(rule)} className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs !bg-red-500 hover:!bg-red-700 !text-white`}><TrashIcon className="w-4 h-4"/></button>
                                   </div>
                               </li>
                           ))}
                        </ul>
                    ) : (
                         <p className="text-center opacity-70 p-4">Nenhum conjunto de regras salvo ainda.</p>
                    )}
                </div>
            </Modal>
        )}

        {ruleToDelete && (
            <ConfirmationModal isOpen={!!ruleToDelete} title="Confirmar Exclusão de Regras" message={`Tem certeza que deseja excluir permanentemente o conjunto de regras "${ruleToDelete.name}"?`} confirmButtonText="Excluir Regras" cancelButtonText="Cancelar" onConfirm={confirmDeleteRule} onCancel={() => setRuleToDelete(null)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning" />
        )}

      </div>
    </div>
  );
};

export default TCGStudioApp;
