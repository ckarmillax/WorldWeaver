import { useState, useRef, useEffect, useCallback } from 'react';
import type { MainApplicationView, SearchResultItem, Translations, UserProfile, Tome, World, Biome, Culture, Character, RPGSheet, InteractiveBook, FormFile, GlossaryEntry, Calendar, TimeSetting, Event, MapItem, Plant, Herbarium, Obra, CustomCulturalAttribute, Creature } from '../../types';
import { getAllItems as dbGetAllItems, STORE_NAMES } from '../../utils/db';
import { loadDataList as tcgLoadDataList, STORES as tcgSTORES, TCGCard } from '../../TCG_game';

interface StaticSearchableItemInternal {
  id: string;
  nameKey: string;
  defaultName: string;
  typeKey: string;
  defaultType: string;
  icon: React.ReactNode;
  navigateTo: MainApplicationView;
  devOnly?: boolean;
  specialAction?: 'openLanguageModal' | 'triggerAbout' | 'openTutorialModal';
}

interface UseSearchOptions {
  activeUserId: number | null;
  translations: Translations;
  staticNavigableItems: StaticSearchableItemInternal[];
  isDevModeActive: boolean;
}

export function useSearch({
  activeUserId,
  translations,
  staticNavigableItems,
  isDevModeActive,
}: UseSearchOptions) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [isSearchResultsVisible, setIsSearchResultsVisible] = useState(false);
  const [tcgCards, setTcgCards] = useState<TCGCard[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchResultsRef = useRef<HTMLDivElement>(null);

  // Load TCG cards once on mount
  useEffect(() => {
    tcgLoadDataList<TCGCard>(tcgSTORES.CARDS).then(setTcgCards).catch(() => setTcgCards([]));
  }, []);

  useEffect(() => {
    const handler = window.setTimeout(async () => {
      if (searchTerm.trim() === '') {
        setSearchResults([]);
        if (document.activeElement !== searchInputRef.current) {
          setIsSearchResultsVisible(false);
        }
        return;
      }
      setIsSearchLoading(true);
      setIsSearchResultsVisible(true);

      const results: SearchResultItem[] = [];
      const term = searchTerm.toLowerCase();

      const addResultsFromDB = (items: any[], typeLabelKey: string, defaultTypeLabel: string, icon: React.ReactNode, navigateToView: MainApplicationView, idField: string = 'id', nameField: string = 'name') => {
        items.forEach(item => {
          if (!item || !item[nameField]) return;
          if (item[nameField].toLowerCase().startsWith(term)) {
            results.push({ id: item[idField], name: item[nameField], type: translations[typeLabelKey] || defaultTypeLabel, icon, navigateTo: navigateToView, itemId: item[idField], itemObject: item });
          }
        });
      };

      try {
        const profiles = await dbGetAllItems<UserProfile>(STORE_NAMES.USER_PROFILES, null);
        addResultsFromDB(profiles, 'search.type.userProfile', 'Perfil de Usuário', null as any, 'userCreator');

        if (activeUserId) {
          const items = await Promise.all([
            dbGetAllItems<Tome>(STORE_NAMES.TOMES, activeUserId),
            dbGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId),
            dbGetAllItems<Biome>(STORE_NAMES.BIOMES, activeUserId),
            dbGetAllItems<Culture>(STORE_NAMES.CULTURES, activeUserId),
            dbGetAllItems<Character>(STORE_NAMES.CHARACTERS, activeUserId),
            dbGetAllItems<RPGSheet>(STORE_NAMES.RPGSHEETS, activeUserId),
            dbGetAllItems<InteractiveBook>(STORE_NAMES.INTERACTIVE_BOOKS, activeUserId),
            dbGetAllItems<FormFile>(STORE_NAMES.FORMS, activeUserId),
            dbGetAllItems<GlossaryEntry>(STORE_NAMES.GLOSSARY_ENTRIES, activeUserId),
            dbGetAllItems<Calendar>(STORE_NAMES.CALENDARS, activeUserId),
            dbGetAllItems<TimeSetting>(STORE_NAMES.TIME_SETTINGS, activeUserId),
            dbGetAllItems<Event>(STORE_NAMES.EVENTS, activeUserId),
            dbGetAllItems<MapItem>(STORE_NAMES.MAPS, activeUserId),
            dbGetAllItems<Plant>(STORE_NAMES.PLANTS, activeUserId),
            dbGetAllItems<Herbarium>(STORE_NAMES.HERBARIA, activeUserId),
            dbGetAllItems<Obra>(STORE_NAMES.LITERARY_WORKS, activeUserId),
            dbGetAllItems<CustomCulturalAttribute>(STORE_NAMES.CUSTOM_CULTURAL_ATTRIBUTES, activeUserId),
            dbGetAllItems<Creature>(STORE_NAMES.CREATURES, activeUserId),
          ]);
          addResultsFromDB(items[0], 'search.type.tome', 'Tomo', null as any, 'tomesSubMenu');
          addResultsFromDB(items[1], 'search.type.world', 'Mundo', null as any, 'worldViewer');
          addResultsFromDB(items[2], 'search.type.biome', 'Bioma', null as any, 'biomeViewer');
          addResultsFromDB(items[3], 'search.type.culture', 'Cultura', null as any, 'cultureViewer');
          addResultsFromDB(items[4], 'search.type.character', 'Personagem', null as any, 'characterSubMenu');
          addResultsFromDB(items[5], 'search.type.rpgSheet', 'Ficha de RPG', null as any, 'rpgSheetsSubMenu');
          addResultsFromDB(items[6], 'search.type.interactiveBook', 'Livro Interativo', null as any, 'interactiveBookSubMenu');
          addResultsFromDB(items[7], 'search.type.form', 'Formulário', null as any, 'formsSubMenu');
          addResultsFromDB(items[8], 'search.type.glossaryEntry', 'Entrada de Glossário', null as any, 'glossaryViewer');
          addResultsFromDB(items[9], 'search.type.calendar', 'Calendário', null as any, 'calendarViewer');
          addResultsFromDB(items[10], 'search.type.timeSetting', 'Configuração de Tempo', null as any, 'timeViewer');
          addResultsFromDB(items[11], 'search.type.event', 'Evento', null as any, 'eventViewer');
          addResultsFromDB(items[12], 'search.type.map', 'Mapa', null as any, 'mapViewer');
        }

        try {
          const tcgCards = await tcgLoadDataList<TCGCard>(tcgSTORES.CARDS);
          if (tcgCards && tcgCards.length > 0) {
            results.push(...tcgCards
              .filter(card => card.name?.toLowerCase().startsWith(term))
              .map(card => ({
                id: card.id, name: card.name,
                type: translations['search.type.tcgCard'] || 'Carta TCG',
                icon: null as any,
                navigateTo: 'cardWeaverStudio' as MainApplicationView,
                itemId: card.id, itemObject: card,
              })));
          }
        } catch (_) { /* TCG store may not exist yet */ }

        staticNavigableItems.forEach(item => {
          if (item.devOnly && !isDevModeActive) return;
          if ((translations[item.nameKey] || item.defaultName).toLowerCase().startsWith(term)) {
            results.push({
              id: item.id,
              name: translations[item.nameKey] || item.defaultName,
              type: translations[item.typeKey] || item.defaultType,
              icon: item.icon,
              navigateTo: item.navigateTo,
              itemObject: item,
            });
          }
        });

        setSearchResults(results);
      } catch (error) {
        console.error("Search failed:", error);
        setSearchResults([]);
      } finally {
        setIsSearchLoading(false);
      }
    }, 300);
    return () => window.clearTimeout(handler);
  }, [searchTerm, activeUserId, translations, staticNavigableItems, isDevModeActive]);

  const handleSearchBlur = useCallback(() => {
    window.setTimeout(() => {
      if (searchResultsRef.current && !searchResultsRef.current.contains(document.activeElement) &&
          searchInputRef.current && document.activeElement !== searchInputRef.current) {
        setIsSearchResultsVisible(false);
      }
    }, 150);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchTerm('');
    setIsSearchResultsVisible(false);
  }, []);

  return {
    searchTerm, setSearchTerm,
    searchResults, isSearchLoading,
    isSearchResultsVisible, setIsSearchResultsVisible,
    searchInputRef, searchResultsRef,
    handleSearchBlur, clearSearch,
  };
}
