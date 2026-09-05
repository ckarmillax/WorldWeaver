

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { AppTheme, ThemeModeStyles } from '../themes/defaultTheme';
import { ThemeName, ThemeMode, MainApplicationView, SettingsOptionKey, UserProfile, Translations, LanguageDisplayNames as LanguageDisplayNamesType, SearchResultItem, Tome, Character, RPGSheet, InteractiveBook, FormFile, Biome, World, GlossaryEntry, Culture, UserMenuOptionKey, MapItem, Calendar, TimeSetting, Event, Plant, Herbarium, Obra, CustomCulturalAttribute, Creature } from '../types'; 
import AppearanceSettingsModal from './AppearanceSettingsModal';
import Sidebar from './Sidebar'; 
import { appImages } from '../images';
import { 
  MaterialHomeIcon, 
  MaterialSearchIcon, 
  MaterialMenuIcon, 
  MaterialAccountCircleIcon,
  MaterialMenuBookIcon,
  MaterialAssignmentIcon,
  MaterialAutoStoriesIcon,
  MaterialDescriptionIcon,
  MaterialStyleIcon,
  MaterialPublicIcon,
  MaterialMapIcon,
  MaterialTranslateIcon,
  MaterialPetsIcon,
  MaterialGroupsIcon,
  MaterialLanIcon,
  MaterialShieldIcon,
  MaterialSwordsIcon,
  MaterialDiamondIcon,
  MaterialSmartToyIcon,
  MaterialCalendarMonthIcon,
  MaterialHistoryEduIcon,
  MaterialTempleHinduIcon,
  MaterialPestControlRodentIcon,
  MaterialForestIcon,
  MaterialPsychologyIcon,
  MaterialScienceIcon,
  MaterialFilterVintageIcon,
  MaterialGrassIcon,
  MaterialRestaurantMenuIcon,
  MaterialBugReportIcon,
  MaterialPaletteIcon,
  MaterialNoteAddIcon,
  MaterialFolderSpecialIcon,
  MaterialCreateNewFolderIcon,
  MaterialLocalLibraryIcon,
  MaterialPersonAddIcon,
  MaterialPersonSearchIcon,
  MaterialStorageIcon,
  MaterialDataObjectIcon,
  MaterialInfoIcon,
  MaterialBuildIcon,
  MaterialAddLocationAltIcon, 
  MaterialViewListIcon, 
  MaterialChatbubblesOutlineIcon,
  MaterialSchoolIcon, // Added for settings menu
  MaterialSaveIcon, // Added for save button
  MaterialCloseIcon, // For notification
  MaterialCheckCircleIcon, // For notification
  MaterialEventIcon,
  MaterialDiceIcon,
  MaterialRPGSystemIcon,
  MaterialEditIcon,
  MaterialCoinsIcon,
} from './shared/MaterialIcons';
import { WindowControls } from './shared/CommonControls';
import MinimizedWidgetGroup from './shared/MinimizedWidgetGroup';
import { UserMenuApp } from '../usermenu/UserMenuApp';
import TCGStudioApp from '../TCG_game/TCGStudioApp';
import TomesSubMenu from '../tomes_of_creation/TomesSubMenu';
import TomesExplorer from './TomesExplorer'; 
import WorldsSubMenu from '../tomes_of_creation/worlds/WorldsSubMenu'; 
import WorldCreator from '../tomes_of_creation/worlds/WorldCreator';
import WorldViewer from '../tomes_of_creation/worlds/WorldViewer';
import CartografarioSubMenu from '../tomes_of_creation/cartography/CartografarioSubMenu';
import MapCreator from '../tomes_of_creation/cartography/MapCreator';
import MapViewer from '../tomes_of_creation/cartography/MapViewer';
import CalendarioSubMenu from '../tomes_of_creation/calendario/CalendarioSubMenu';
import CalendarCreator from '../tomes_of_creation/calendario/CalendarCreator';
import CalendarViewer from '../tomes_of_creation/calendario/CalendarViewer';
import TimeCreator from '../tomes_of_creation/calendario/TimeCreator';
import TimeViewer from '../tomes_of_creation/calendario/TimeViewer';
import EventCreator from '../tomes_of_creation/calendario/EventCreator';
import EventViewer from '../tomes_of_creation/calendario/EventViewer';
import ChronologicalEventViewer from '../tomes_of_creation/calendario/ChronologicalEventViewer';
import EcossistarioSubMenu from '../tomes_of_creation/EcossistarioSubMenu';
import HerbarioSubMenu from '../tomes_of_creation/herbario/HerbarioSubMenu';
import PlantCreator from '../tomes_of_creation/herbario/PlantCreator';
import HerbariumCreator from '../tomes_of_creation/herbario/HerbariumCreator';
import HerbariumViewer from '../tomes_of_creation/herbario/HerbariumViewer';
import HerbariumDetailViewer from '../tomes_of_creation/herbario/HerbariumDetailViewer';
import LiterarioSubMenu from '../tomes_of_creation/literario/LiterarioSubMenu';
import ObraCreator from '../tomes_of_creation/literario/ObraCreator';
import ObraViewer from '../tomes_of_creation/literario/ObraViewer';
import MonetarioSubMenu from '../tomes_of_creation/monetario/MonetarioSubMenu';
import CurrencyCreator from '../tomes_of_creation/monetario/CurrencyCreator';
import CurrencyViewer from '../tomes_of_creation/monetario/CurrencyViewer';
import BiomesSubMenu from '../tomes_of_creation/BiomesSubMenu'; 
import BiomeCreator from '../tomes_of_creation/BiomeCreator';   
import BiomeViewer from '../tomes_of_creation/BiomeViewer';     
import GlossarySubMenu from '../tomes_of_creation/glossary/GlossarySubMenu';
import GlossaryCreator from '../tomes_of_creation/glossary/GlossaryCreator';
import GlossaryViewer from '../tomes_of_creation/glossary/GlossaryViewer';
import CulturesSubMenu from '../tomes_of_creation/cultures/CulturesSubMenu';
import CultureCreator from '../tomes_of_creation/cultures/CultureCreator';
import CultureViewer from '../tomes_of_creation/cultures/CultureViewer';
import CharacterCreator from '../character_creation/CharacterCreator';
import CharacterSubMenu from '../character_creation/CharacterSubMenu';
import { CharApp } from '../character_creation/char_app/char_App'; // Import Character Studio App
import RPGSheets from '../rpg_sheets/RPGSheetsMenu';
import RPGSheetsSubMenu from '../rpg_sheets/RPGSheetsSubMenu'; 
import InteractiveBookEditor from './InteractiveBookEditor';
import InteractiveBookSubMenu from '../interactive_book/InteractiveBookSubMenu';
import FormsSubMenu from './FormsSubMenu';
import FormCreator from './FormCreator'; 
import FormLibraryViewer from './FormLibraryViewer'; 
import InteractiveAssistantMenu from '../interactive/InteractiveAssistantMenu'; // New Module
import { DiceRollerApp } from '../dice_roll/DiceRollerApp';
import { RPGSystemApp } from '../rpg_system/RPGSystemApp'; // New
import SettingsSubMenu from '../settings/SettingsSubMenu';
import LanguageSelectionModal from '../settings/LanguageSelectionModal';
import DataManagementSubMenu from '../app_data/DataManagementSubMenu';
import DataSheetMenu from '../data_sheet/DataSheetMenu';
import UserMenuSubMenu from '../usermenu/UserMenuSubMenu';
import UserCreator from '../usermenu/UserCreator';
import { UserSelector } from '../usermenu/UserSelector';
import TutorialStartModal from '../tutorial_mode/TutorialStartModal';
import TutorialPlayer from '../tutorial_mode/TutorialPlayer';
import UserManual from '../tutorial_mode/UserManual'; 
import SearchResultsDropdown from './SearchResultsDropdown';
import { getAllItems as dbGetAllItems, STORE_NAMES, initDB, getItemById } from '../utils/db';
import { loadDataList as tcgLoadDataList, STORES as tcgSTORES } from '../TCG_game/tcg_services/indexedDBService';
import { Card as TCGCard } from '../TCG_game/tcg_types';
import BestiarioSubMenu from '../tomes_of_creation/bestiario/BestiarioSubMenu';
import CreatureCreator from '../tomes_of_creation/bestiario/CreatureCreator';
import CreatureViewer from '../tomes_of_creation/bestiario/CreatureViewer';


interface MainApplicationProps {
  activeThemeName: ThemeName; 
  themeMode: ThemeMode; 
  onSetThemeName: (name: ThemeName) => void;
  onSetThemeMode: (mode: ThemeMode) => void;
  themes: Record<ThemeName, AppTheme>;
  translations: Translations;
  isDevModeActive: boolean;
  toggleDevModeActive: () => void;
  activeUserProfile: UserProfile | null;
  setActiveUserProfile: (profile: UserProfile | null) => void;
  setActiveUserProfileId: (id: number | null) => void;
  showFirstTimeTutorialPrompt: boolean;
  onFirstTimeTutorialPromptAction: (startTutorial: boolean) => void;
  shouldNavigateToTutorial: boolean;
  onTutorialNavigationComplete: (value: boolean) => void;
  currentLanguage: string;
  onSetLanguage: (language: string) => void;
  availableLanguages: string[];
  onAppResetToInitialIntro: () => void;
  areIntrosEnabled: boolean;
  toggleIntrosEnabled: () => void;
  // User Manual Global State Props
  isUserManualGloballyMinimized: boolean;
  setIsUserManualGloballyMinimized: (isMinimized: boolean) => void;
  userManualReturnView: MainApplicationView | null;
  setUserManualReturnView: (view: MainApplicationView | null) => void;
  onCloseUserManualCompletelyGlobal: () => void; 
  // Dice Roller Global State Props
  isDiceRollerMinimized: boolean;
  setIsDiceRollerMinimized: (isMinimized: boolean) => void;
  diceRollerReturnView: MainApplicationView | null;
  setDiceRollerReturnView: (view: MainApplicationView | null) => void;
  onCloseDiceRollerCompletelyGlobal: () => void;
  appVersion: string;
}

interface StaticSearchableItemInternal {
  id: string;
  nameKey: string;
  defaultName: string;
  typeKey: string;
  defaultType: string;
  icon: React.ReactNode;
  navigateTo: MainApplicationView;
  devOnly?: boolean;
  specialAction?: 'openLanguageModal' | 'triggerAbout' | 'openTutorialModal'; // Added openTutorialModal
  descriptionKey?: string; 
}

const MODULE_VIEWS_CONFIG = {
  tomes: {
    views: ['tomesSubMenu', 'tomesExplorer', 'worldsSubMenu', 'worldCreator', 'worldViewer', 'cartografarioSubMenu', 'mapCreator', 'mapViewer', 'ecossistarioSubMenu', 'herbarioSubMenu', 'plantCreator', 'herbariumCreator', 'herbariumViewer', 'herbariumDetailViewer', 'calendarioSubMenu', 'calendarCreator', 'calendarViewer', 'timeCreator', 'timeViewer', 'eventCreator', 'eventViewer', 'chronologicalEventViewer', 'biomesSubMenu', 'biomeCreator', 'biomeViewer', 'glossarySubMenu', 'glossaryCreator', 'glossaryViewer', 'culturesSubMenu', 'cultureCreator', 'cultureViewer', 'literarioSubMenu', 'obraCreator', 'obraViewer', 'monetarioSubMenu', 'currencyCreator', 'currencyViewer', 'bestiarioSubMenu', 'creatureCreator', 'creatureViewer', 'creatureViewModal'] as MainApplicationView[],
    entry: 'tomesSubMenu' as MainApplicationView,
  },
  characters: {
    views: ['characterSubMenu', 'characterCreator', 'characterStudio'] as MainApplicationView[], // Added 'characterStudio'
    entry: 'characterSubMenu' as MainApplicationView,
  },
  rpgSheets: {
    views: ['rpgSheetsSubMenu', 'rpgSheets'] as MainApplicationView[],
    entry: 'rpgSheetsSubMenu' as MainApplicationView,
  },
  interactiveBook: {
    views: ['interactiveBookSubMenu', 'interactiveBookEditor'] as MainApplicationView[],
    entry: 'interactiveBookSubMenu' as MainApplicationView,
  },
  forms: {
    views: ['formsSubMenu', 'formCreator', 'formLibraryViewer', 'formViewer'] as MainApplicationView[],
    entry: 'formsSubMenu' as MainApplicationView,
  },
  cardWeaver: {
    views: ['cardWeaverStudio'] as MainApplicationView[],
    entry: 'cardWeaverStudio' as MainApplicationView,
  },
  rpgSystem: { // New module config
    views: ['rpgSystem'] as MainApplicationView[],
    entry: 'rpgSystem' as MainApplicationView,
  },
};

type ModuleGroupName = keyof typeof MODULE_VIEWS_CONFIG;

const getModuleGroup = (view: MainApplicationView | null): ModuleGroupName | null => {
  if (!view) return null;
  for (const groupName in MODULE_VIEWS_CONFIG) {
    if (MODULE_VIEWS_CONFIG[groupName as ModuleGroupName].views.includes(view)) {
      return groupName as ModuleGroupName;
    }
  }
  return null;
};


const StarIcon: React.FC<{className?: string}> = ({className = "w-3 h-3"}) => (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8-2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

export const MainApplication: React.FC<MainApplicationProps> = ({
  activeThemeName,
  themeMode,
  onSetThemeName,
  onSetThemeMode,
  themes,
  translations,
  isDevModeActive,
  toggleDevModeActive,
  activeUserProfile,
  setActiveUserProfile,
  setActiveUserProfileId,
  showFirstTimeTutorialPrompt,
  onFirstTimeTutorialPromptAction,
  shouldNavigateToTutorial,
  onTutorialNavigationComplete,
  currentLanguage,
  onSetLanguage,
  availableLanguages,
  onAppResetToInitialIntro, 
  areIntrosEnabled,
  toggleIntrosEnabled,
  // User Manual Global State Props
  isUserManualGloballyMinimized,
  setIsUserManualGloballyMinimized,
  userManualReturnView,
  setUserManualReturnView,
  onCloseUserManualCompletelyGlobal,
  // Dice Roller Global State Props
  isDiceRollerMinimized,
  setIsDiceRollerMinimized,
  diceRollerReturnView,
  setDiceRollerReturnView,
  onCloseDiceRollerCompletelyGlobal,
  appVersion,
}) => {
  const [currentView, setCurrentView] = useState<MainApplicationView>('dashboard');
  const [previousView, setPreviousView] = useState<MainApplicationView | null>('dashboard');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isAppearanceModalOpen, setIsAppearanceModalOpen] = useState<boolean>(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState<boolean>(false);
  
  const [editingUserProfileId, setEditingUserProfileId] = useState<number | null>(null);
  const [editingFormFileId, setEditingFormFileId] = useState<number | null>(null); 
  
  // Success message states
  const [formViewSuccessMessage, setFormViewSuccessMessage] = useState<string | null>(null); 
  const [userMenuSuccessMessage, setUserMenuSuccessMessage] = useState<string | null>(null);
  const [tomeSectionSuccessMessage, setTomeSectionSuccessMessage] = useState<string | null>(null);
  
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [sidebarLockedOpen, setSidebarLockedOpen] = useState<boolean>(false);
  const sidebarCloseTimeoutRef = useRef<number | undefined>(undefined);

  const [isTutorialModalOpenFromSidebar, setIsTutorialModalOpenFromSidebar] = useState<boolean>(false);
  
  const [isTcgIntroActive, setIsTcgIntroActive] = useState<boolean>(false);
  const [isTomesIntroActive, setIsTomesIntroActive] = useState<boolean>(false);
  const [isCharacterIntroActive, setIsCharacterIntroActive] = useState<boolean>(false);
  const [isRPGSheetsIntroActive, setIsRPGSheetsIntroActive] = useState<boolean>(false);
  const [isInteractiveBookIntroActive, setIsInteractiveBookIntroActive] = useState<boolean>(false);
  const [isFormsIntroActive, setIsFormsIntroActive] = useState<boolean>(false);

  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [isSearchLoading, setIsSearchLoading] = useState<boolean>(false);
  const [isSearchResultsVisible, setIsSearchResultsVisible] = useState<boolean>(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchResultsRef = useRef<HTMLDivElement>(null);

  const [editingBiomeId, setEditingBiomeId] = useState<number | null>(null);
  const [editingPlantId, setEditingPlantId] = useState<number | null>(null);
  const [editingHerbariumId, setEditingHerbariumId] = useState<number | null>(null);
  const [viewingHerbariumId, setViewingHerbariumId] = useState<number | null>(null);
  const [editingWorldId, setEditingWorldId] = useState<number | null>(null);
  const [editingGlossaryEntryId, setEditingGlossaryEntryId] = useState<number | null>(null);
  const [editingCultureId, setEditingCultureId] = useState<number | null>(null);
  const [editingMapId, setEditingMapId] = useState<number | null>(null);
  const [editingCalendarId, setEditingCalendarId] = useState<number | null>(null);
  const [editingTimeSettingId, setEditingTimeSettingId] = useState<number | null>(null);
  const [editingEventId, setEditingEventId] = useState<number | null>(null);
  const [editingObraId, setEditingObraId] = useState<number | null>(null);
  const [editingCurrencyId, setEditingCurrencyId] = useState<number | null>(null);
  const [editingCreatureId, setEditingCreatureId] = useState<number | null>(null);
  const [isCreatureViewerFossilMode, setIsCreatureViewerFossilMode] = useState(false);

  const [notification, setNotification] = useState<{type: 'warning' | 'success', messageKey: string} | null>(null);
  const notificationTimeoutRef = useRef<number | undefined>(undefined);

  // State for dashboard floating warning
  const [dashboardWarningVisible, setDashboardWarningVisible] = useState<boolean>(false);
  const [dashboardWarningAnimation, setDashboardWarningAnimation] = useState<string>('');
  const dashboardWarningTimerRef = useRef<number | undefined>(undefined);
  const dashboardWarningFadeOutTimerRef = useRef<number | undefined>(undefined);

  // New states for RPG System window
  const [isRPGSystemMinimized, setIsRPGSystemMinimized] = useState<boolean>(false);
  const [rpgSystemReturnView, setRPGSystemReturnView] = useState<MainApplicationView | null>(null);

  // New state for User Menu window
  const [isUserMenuMinimized, setIsUserMenuMinimized] = useState<boolean>(false);
  const [userMenuReturnView, setUserMenuReturnView] = useState<MainApplicationView | null>(null);

  // New state for the entire floating widget group
  const [floatingWidgetGroupPosition, setFloatingWidgetGroupPosition] = useState<{ x: number, y: number } | null>(() => {
    const storedPos = localStorage.getItem('worldweaver-floating-widget-group-pos');
    if (storedPos) {
        try {
            const pos = JSON.parse(storedPos);
            if (typeof pos.x === 'number' && typeof pos.y === 'number') {
                return pos;
            }
        } catch (e) {
            console.error("Failed to parse floating widget group position from localStorage", e);
        }
    }
    return null; // Default position will be handled by CSS if null
  });
  
  // New useEffect to save the group position
  useEffect(() => {
    if (floatingWidgetGroupPosition) {
        localStorage.setItem('worldweaver-floating-widget-group-pos', JSON.stringify(floatingWidgetGroupPosition));
    }
  }, [floatingWidgetGroupPosition]);


  const activeThemeObject = useMemo(() => themes[activeThemeName] || themes['oldScroll'], [activeThemeName, themes]);
  const currentThemeStyles: ThemeModeStyles = useMemo(() => 
    themeMode === 'light' ? activeThemeObject.light : activeThemeObject.dark,
    [activeThemeObject, themeMode]
  );
  
  const activeUserId = useMemo(() => activeUserProfile?.id || null, [activeUserProfile]);

  const showNotification = useCallback((args: {type: 'warning' | 'success', messageKey: string}) => {
      if (notificationTimeoutRef.current) {
        window.clearTimeout(notificationTimeoutRef.current);
      }
      setNotification({ type: args.type, messageKey: args.messageKey });
      notificationTimeoutRef.current = window.setTimeout(() => {
          setNotification(null);
      }, 8000); // 8 seconds for the warning message to be read
  }, []);

  const handleSaveClick = () => {
      // Since IndexedDB saves are transactional and happen on each operation,
      // this button serves mainly as a user-assurance mechanism.
      showNotification({type: 'success', messageKey: 'notifications.sessionSavedSuccess'});
  };

  const fetchActiveUserProfile = useCallback((id: number | null) => {
    if (id === null) {
      setActiveUserProfile(null);
      return;
    }
    getItemById<UserProfile>(STORE_NAMES.USER_PROFILES, id)
      .then(profile => {
        if (profile) {
          setActiveUserProfile(profile);
        } else {
          localStorage.removeItem('worldweaver-activeUserProfileId');
          setActiveUserProfileId(null);
          setActiveUserProfile(null);
        }
      })
      .catch(err => {
        console.error("Failed to fetch active user profile:", err);
        setActiveUserProfile(null);
      });
  }, [setActiveUserProfile, setActiveUserProfileId]);

  const navigateTo = useCallback((view: MainApplicationView, message?: string, associatedViewType?: 'userMenu' | 'formView' | 'tomeSection') => {
    setSearchTerm('');
    setIsSearchResultsVisible(false);

    if (view === 'dashboard' && currentView !== 'dashboard') {
        if(dashboardWarningTimerRef.current) clearTimeout(dashboardWarningTimerRef.current);
        if(dashboardWarningFadeOutTimerRef.current) clearTimeout(dashboardWarningFadeOutTimerRef.current);
        
        setDashboardWarningVisible(true);
        setDashboardWarningAnimation('animate-fade-in-scale-up');
        
        dashboardWarningTimerRef.current = window.setTimeout(() => {
            setDashboardWarningAnimation('animate-modal-close');
            dashboardWarningFadeOutTimerRef.current = window.setTimeout(() => {
                setDashboardWarningVisible(false);
            }, 300); // Corresponds to animation duration
        }, 5700); // Total display time approx 6s
    } else if (view !== 'dashboard' && dashboardWarningVisible) {
        if (dashboardWarningTimerRef.current) clearTimeout(dashboardWarningTimerRef.current);
        if (dashboardWarningFadeOutTimerRef.current) clearTimeout(dashboardWarningFadeOutTimerRef.current);
        setDashboardWarningVisible(false);
    }

    // If we are navigating away from editing the *active* user's profile, we should refetch it.
    if (currentView === 'userCreator' && editingUserProfileId && editingUserProfileId === activeUserId) {
      fetchActiveUserProfile(activeUserId);
    }

    setPreviousView(currentView);
    setCurrentView(view);
    
    if (view === 'userManual' && currentView !== 'userManual') {
      setUserManualReturnView(currentView);
    }
    
    if (view === 'userManual') {
        setIsUserManualGloballyMinimized(false);
    }

    if (associatedViewType === 'userMenu' && message) {
      setUserMenuSuccessMessage(message);
    } else if (associatedViewType === 'formView' && message) {
      setFormViewSuccessMessage(message);
    } else if (associatedViewType === 'tomeSection' && message) {
      setTomeSectionSuccessMessage(message);
    } else {
      setUserMenuSuccessMessage(null);
      setFormViewSuccessMessage(null);
      setTomeSectionSuccessMessage(null);
    }

    if (view !== MODULE_VIEWS_CONFIG.cardWeaver.entry) setIsTcgIntroActive(false);
    if (getModuleGroup(view) !== 'tomes') setIsTomesIntroActive(false);
    if (getModuleGroup(view) !== 'characters') { 
        setIsCharacterIntroActive(false); 
    }
    if (getModuleGroup(view) !== 'rpgSheets') setIsRPGSheetsIntroActive(false);
    if (getModuleGroup(view) !== 'interactiveBook') setIsInteractiveBookIntroActive(false);
    if (getModuleGroup(view) !== 'forms') setIsFormsIntroActive(false);
  }, [currentView, editingUserProfileId, activeUserId, fetchActiveUserProfile, setUserManualReturnView, setIsUserManualGloballyMinimized, dashboardWarningVisible]);

  useEffect(() => {
    if (shouldNavigateToTutorial) {
      navigateTo('tutorialPlayer');
      onTutorialNavigationComplete(false); 
    }
  }, [shouldNavigateToTutorial, onTutorialNavigationComplete, navigateTo]);
  

  const handleSelectSearchResult = (result: SearchResultItem) => {
    setSearchTerm(''); 
    setIsSearchResultsVisible(false); 
  
    const staticItem = result.itemObject as StaticSearchableItemInternal | undefined;
    if (staticItem?.specialAction) {
      if (staticItem.specialAction === 'openLanguageModal') {
        navigateTo('settingsSubMenu');
        setIsLanguageModalOpen(true);
      } else if (staticItem.specialAction === 'triggerAbout') {
        // About is handled by direct click in SettingsSubMenu
        if (result.navigateTo) navigateTo(result.navigateTo);
      } else if (staticItem.specialAction === 'openTutorialModal') {
        navigateTo('settingsSubMenu');
        setIsTutorialModalOpenFromSidebar(true);
      }
      return;
    }

    if (result.navigateTo === 'userCreator' && typeof result.itemId === 'number') {
      handleEditUserProfile(result.itemId);
    } else if (result.navigateTo === 'worldCreator' && typeof result.itemId === 'number') {
      handleEditWorld(result.itemId);
    } else if (result.navigateTo === 'cultureCreator' && typeof result.itemId === 'number') {
      handleEditCulture(result.itemId);
    } else if (result.navigateTo === 'biomeCreator' && typeof result.itemId === 'number') { 
      handleEditBiome(result.itemId);
    } else if (result.navigateTo === 'glossaryCreator' && typeof result.itemId === 'number') { 
      handleEditGlossaryEntry(result.itemId);
    } else if (result.navigateTo === 'formCreator' && typeof result.itemId === 'number') { 
      handleEditFormFile(result.itemId);
    } else if (result.navigateTo === 'calendarCreator' && typeof result.itemId === 'number') {
      handleEditCalendar(result.itemId);
    } else if (result.navigateTo === 'timeCreator' && typeof result.itemId === 'number') {
      handleEditTimeSetting(result.itemId);
    } else if (result.navigateTo === 'eventCreator' && typeof result.itemId === 'number') {
      handleEditEvent(result.itemId);
    } else {
      if (result.navigateTo) navigateTo(result.navigateTo);
    }
  };

  const staticNavigableItems = useMemo((): StaticSearchableItemInternal[] => [
    // Tomes of Creation Sub-Items
    { id: 'tomes-geogravario', nameKey: 'tomesSubMenu.geogravario.title', defaultName: 'Geogravário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialPublicIcon className="w-4 h-4" />, navigateTo: 'worldsSubMenu' },
    { id: 'tomes-cartografario', nameKey: 'tomesSubMenu.cartografario.title', defaultName: 'Cartografário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialMapIcon className="w-4 h-4" />, navigateTo: 'cartografarioSubMenu' },
    { id: 'tomes-glossario', nameKey: 'tomesSubMenu.glossario.title', defaultName: 'Glossário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialMenuBookIcon className="w-4 h-4" />, navigateTo: 'glossarySubMenu' },
    { id: 'tomes-bestiario', nameKey: 'tomesSubMenu.bestiario.title', defaultName: 'Bestiário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialPetsIcon className="w-4 h-4" />, navigateTo: 'bestiarioSubMenu' },
    { id: 'tomes-cultuario', nameKey: 'tomesSubMenu.cultuario.title', defaultName: 'Cultuário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialGroupsIcon className="w-4 h-4" />, navigateTo: 'culturesSubMenu' },
    { id: 'tomes-nexuario', nameKey: 'tomesSubMenu.nexuario.title', defaultName: 'Nexuário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialLanIcon className="w-4 h-4" />, navigateTo: 'tomesSubMenu' },
    { id: 'tomes-guildario', nameKey: 'tomesSubMenu.guildario.title', defaultName: 'Guildário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialShieldIcon className="w-4 h-4" />, navigateTo: 'tomesSubMenu' },
    { id: 'tomes-grimorio', nameKey: 'tomesSubMenu.grimorio.title', defaultName: 'Grimório', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialAutoStoriesIcon className="w-4 h-4" />, navigateTo: 'tomesSubMenu' },
    { id: 'tomes-arsenalario', nameKey: 'tomesSubMenu.arsenalario.title', defaultName: 'Arsenalário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialSwordsIcon className="w-4 h-4" />, navigateTo: 'tomesSubMenu' },
    { id: 'tomes-monetario', nameKey: 'tomesSubMenu.monetario.title', defaultName: 'Monetário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialCoinsIcon className="w-4 h-4" />, navigateTo: 'monetarioSubMenu' },
    { id: 'tomes-lapidario', nameKey: 'tomesSubMenu.lapidario.title', defaultName: 'Lapidário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialDiamondIcon className="w-4 h-4" />, navigateTo: 'tomesSubMenu' },
    { id: 'tomes-maquinario', nameKey: 'tomesSubMenu.maquinario.title', defaultName: 'Maquinário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialSmartToyIcon className="w-4 h-4" />, navigateTo: 'tomesSubMenu' },
    { id: 'tomes-calendario', nameKey: 'tomesSubMenu.calendario.title', defaultName: 'Calendário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialCalendarMonthIcon className="w-4 h-4" />, navigateTo: 'calendarioSubMenu' },
    { id: 'tomes-ecossistario', nameKey: 'tomesSubMenu.ecossistario.title', defaultName: 'Ecossistário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialForestIcon className="w-4 h-4" />, navigateTo: 'ecossistarioSubMenu' }, 
    { id: 'tomes-worlds-create', nameKey: 'worldsSubMenu.createWorld.title', defaultName: 'Criar Mundo', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialAddLocationAltIcon className="w-4 h-4" />, navigateTo: 'worldCreator' },
    { id: 'tomes-worlds-view', nameKey: 'worldsSubMenu.viewWorlds.title', defaultName: 'Ver Mundos', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialViewListIcon className="w-4 h-4" />, navigateTo: 'worldViewer' },
    { id: 'tomes-biomes-create', nameKey: 'biomesSubMenu.createBiome.title', defaultName: 'Criar Bioma', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialAddLocationAltIcon className="w-4 h-4" />, navigateTo: 'biomeCreator' },
    { id: 'tomes-biomes-view', nameKey: 'biomesSubMenu.viewBiomes.title', defaultName: 'Ver Biomas', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialViewListIcon className="w-4 h-4" />, navigateTo: 'biomeViewer' },
    { id: 'tomes-boticario', nameKey: 'tomesSubMenu.boticario.title', defaultName: 'Boticário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialScienceIcon className="w-4 h-4" />, navigateTo: 'tomesSubMenu' },
    { id: 'tomes-alquimiario', nameKey: 'tomesSubMenu.alquimiario.title', defaultName: 'Alquimiário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialFilterVintageIcon className="w-4 h-4" />, navigateTo: 'tomesSubMenu' },
    { id: 'tomes-herbario', nameKey: 'tomesSubMenu.herbario.title', defaultName: 'Herbário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialGrassIcon className="w-4 h-4" />, navigateTo: 'herbarioSubMenu' },
    { id: 'tomes-receituario', nameKey: 'tomesSubMenu.receituario.title', defaultName: 'Receituário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialRestaurantMenuIcon className="w-4 h-4" />, navigateTo: 'tomesSubMenu' },
    { id: 'tomes-pragario', nameKey: 'tomesSubMenu.pragario.title', defaultName: 'Pragário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialBugReportIcon className="w-4 h-4" />, navigateTo: 'tomesSubMenu' },
    { id: 'tomes-literario', nameKey: 'tomesSubMenu.literario.title', defaultName: 'Literário', typeKey: 'search.type.tomeSection', defaultType: 'Seção de Tomos', icon: <MaterialHistoryEduIcon className="w-4 h-4" />, navigateTo: 'literarioSubMenu' },
    
    { id: 'character-sheet-editor', nameKey: 'characterSubMenu.sheetEditor.title', defaultName: 'Ficha de Personagens', typeKey: 'search.type.characterSection', defaultType: 'Seção de Personagem', icon: <MaterialAssignmentIcon className="w-4 h-4" />, navigateTo: 'characterCreator' },
    { id: 'character-studio', nameKey: 'characterSubMenu.characterStudio.title', defaultName: 'Estúdio de Personagem', typeKey: 'search.type.characterSection', defaultType: 'Seção de Personagem', icon: <MaterialPaletteIcon className="w-4 h-4" />, navigateTo: 'characterStudio' }, 

    { id: 'forms-new', nameKey: 'formsSubMenu.newFormFile.title', defaultName: 'Novo Arquivo', typeKey: 'search.type.formSection', defaultType: 'Seção de Formulários', icon: <MaterialNoteAddIcon className="w-4 h-4" />, navigateTo: 'formCreator', devOnly: true },
    { id: 'forms-library', nameKey: 'formsSubMenu.formFileLibrary.title', defaultName: 'Biblioteca de Arquivos', typeKey: 'search.type.formSection', defaultType: 'Seção de Formulários', icon: <MaterialFolderSpecialIcon className="w-4 h-4" />, navigateTo: 'formLibraryViewer', devOnly: true },

    { id: 'rpgsheets-new', nameKey: 'rpgSheetsSubMenu.createNewSheet.title', defaultName: 'Criar Novo Registro', typeKey: 'search.type.rpgSheetSection', defaultType: 'Seção de Fichas RPG', icon: <MaterialNoteAddIcon className="w-4 h-4" />, navigateTo: 'rpgSheets' },
    { id: 'rpgsheets-library', nameKey: 'rpgSheetsSubMenu.viewSheetLibrary.title', defaultName: 'Galeria de Registros', typeKey: 'search.type.rpgSheetSection', defaultType: 'Seção de Fichas RPG', icon: <MaterialStyleIcon className="w-4 h-4" />, navigateTo: 'rpgSheetsSubMenu' },

    { id: 'interactivebook-new', nameKey: 'interactiveBookSubMenu.createNewBook.title', defaultName: 'Criar Novo Livro', typeKey: 'search.type.interactiveBookSection', defaultType: 'Seção de Livro Interativo', icon: <MaterialCreateNewFolderIcon className="w-4 h-4" />, navigateTo: 'interactiveBookEditor' },
    { id: 'interactivebook-library', nameKey: 'interactiveBookSubMenu.viewBookLibrary.title', defaultName: 'Ver Minhas Teias', typeKey: 'search.type.interactiveBookSection', defaultType: 'Seção de Livro Interativo', icon: <MaterialLocalLibraryIcon className="w-4 h-4" />, navigateTo: 'interactiveBookSubMenu' },
    
    { id: 'module-tomes', nameKey: 'dashboard.tomes.title', defaultName: 'Tomos da Criação', typeKey: 'search.type.module', defaultType: 'Módulo', icon: <MaterialMenuBookIcon className="w-4 h-4" />, navigateTo: 'tomesSubMenu' },
    { id: 'module-characters', nameKey: 'dashboard.characters.title', defaultName: 'Forja das Almas', typeKey: 'search.type.module', defaultType: 'Módulo', icon: <MaterialAssignmentIcon className="w-4 h-4" />, navigateTo: 'characterSubMenu' },
    { id: 'module-rpgsheets', nameKey: 'dashboard.rpgSheets.title', defaultName: 'Registros de Personas', typeKey: 'search.type.module', defaultType: 'Módulo', icon: <MaterialAssignmentIcon className="w-4 h-4" />, navigateTo: 'rpgSheetsSubMenu' },
    { id: 'module-interactivebook', nameKey: 'dashboard.interactiveBook.title', defaultName: 'Teia das Narrativas', typeKey: 'search.type.module', defaultType: 'Módulo', icon: <MaterialAutoStoriesIcon className="w-4 h-4" />, navigateTo: 'interactiveBookSubMenu' },
    { id: 'module-cardweaver', nameKey: 'dashboard.cardWeaverStudio.title', defaultName: 'CardWeaver Studio', typeKey: 'search.type.module', defaultType: 'Módulo', icon: <MaterialStyleIcon className="w-4 h-4" />, navigateTo: 'cardWeaverStudio' },
    { id: 'module-forms', nameKey: 'dashboard.forms.title', defaultName: 'Formulários Mágicos', typeKey: 'search.type.module', defaultType: 'Módulo', icon: <MaterialDescriptionIcon className="w-4 h-4" />, navigateTo: 'formsSubMenu', devOnly: true },
    
    // Tools
    { id: 'tool-dice-roller', nameKey: 'sidebar.rollDice', defaultName: 'Rolador de Dados', typeKey: 'search.type.diceRoller', defaultType: 'Ferramenta', icon: <MaterialDiceIcon className="w-4 h-4" />, navigateTo: 'diceRoller' },
    { id: 'tool-rpg-system', nameKey: 'sidebar.rpgSystem', defaultName: 'Sistema RPG', typeKey: 'search.type.rpgSystem', defaultType: 'Ferramenta', icon: <MaterialRPGSystemIcon className="w-4 h-4" />, navigateTo: 'rpgSystem' },
    { id: 'tool-user-menu', nameKey: 'sidebar.userOptions', defaultName: 'Opções de Usuário', typeKey: 'search.type.userMenu', defaultType: 'Ferramenta', icon: <MaterialAccountCircleIcon className="w-4 h-4" />, navigateTo: 'userMenuApp' },

    { id: 'usermenu-create', nameKey: 'userMenuSubMenu.createNewUser.title', defaultName: 'Criar Novo Usuário', typeKey: 'search.type.userOption', defaultType: 'Opção de Usuário', icon: <MaterialPersonAddIcon className="w-4 h-4" />, navigateTo: 'userCreator' },
    { id: 'usermenu-select', nameKey: 'userMenuSubMenu.selectExistingUser.title', defaultName: 'Selecionar Usuário', typeKey: 'search.type.userOption', defaultType: 'Opção de Usuário', icon: <MaterialPersonSearchIcon className="w-4 h-4" />, navigateTo: 'userSelector' },
    
    { id: 'settings-datamanagement', nameKey: 'settingsSubMenu.dataManagement.title', defaultName: 'Dados do Aplicativo', typeKey: 'search.type.settingsOption', defaultType: 'Opção de Configuração', icon: <MaterialStorageIcon className="w-4 h-4" />, navigateTo: 'dataManagementSubMenu' },
    { id: 'settings-datasheet', nameKey: 'settingsSubMenu.generateCompleteSheet.title', defaultName: 'Gerar Ficha Completa', typeKey: 'search.type.settingsOption', defaultType: 'Opção de Configuração', icon: <MaterialDataObjectIcon className="w-4 h-4" />, navigateTo: 'dataSheetMenu' },
    { id: 'settings-language', nameKey: 'settingsSubMenu.language.title', defaultName: 'Idioma', typeKey: 'search.type.settingsOption', defaultType: 'Opção de Configuração', icon: <MaterialTranslateIcon className="w-4 h-4" />, navigateTo: 'settingsSubMenu', specialAction: 'openLanguageModal' },
    { id: 'settings-assistant', nameKey: 'settingsSubMenu.interactiveAssistant.title', defaultName: 'Assistente Interativo', typeKey: 'search.type.settingsOption', defaultType: 'Opção de Configuração', icon: <MaterialChatbubblesOutlineIcon className="w-4 h-4" />, navigateTo: 'interactiveAssistantSubMenu' },
    { id: 'settings-usermanual', nameKey: 'settingsSubMenu.userManual.title', defaultName: 'Manual do Usuário', typeKey: 'search.type.settingsOption', defaultType: 'Opção de Configuração', icon: <MaterialMenuBookIcon className="w-4 h-4" />, navigateTo: 'userManual'},
    { id: 'settings-tutorialmode', nameKey: 'settingsSubMenu.tutorialMode.title', defaultName: 'Modo Tutorial', typeKey: 'search.type.settingsOption', defaultType: 'Opção de Configuração', icon: <MaterialSchoolIcon className="w-4 h-4" />, navigateTo: 'tutorialPlayer', specialAction: 'openTutorialModal'},
    { id: 'settings-about', nameKey: 'settingsSubMenu.about.title', defaultName: 'Sobre', typeKey: 'search.type.settingsOption', defaultType: 'Opção de Configuração', icon: <MaterialInfoIcon className="w-4 h-4" />, navigateTo: 'settingsSubMenu', specialAction: 'triggerAbout' },
    { id: 'settings-devmode', nameKey: 'settingsSubMenu.devMode.on.title', defaultName: 'Modo Dev On/Off', typeKey: 'search.type.settingsOption', defaultType: 'Opção de Configuração', icon: <MaterialBuildIcon className="w-4 h-4" />, navigateTo: 'settingsSubMenu', devOnly: true }, 
  ], [translations, isDevModeActive]); 

  useEffect(() => {
    if (shouldNavigateToTutorial) {
      navigateTo('tutorialPlayer');
      onTutorialNavigationComplete(false); 
    }
  }, [shouldNavigateToTutorial, onTutorialNavigationComplete, navigateTo]);
  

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

      const addResultsFromDB = (items: any[], typeLabelKey: string, defaultTypeLabel: string, icon: React.ReactNode, navigateToView: MainApplicationView, idField: string = 'id', nameField: string = 'name', descFields: string[] = []) => {
        items.forEach(item => {
            if (!item || !item[nameField]) return;
            const nameMatch = item[nameField].toLowerCase().startsWith(term);
            
            if (nameMatch) {
                results.push({
                    id: item[idField],
                    name: item[nameField],
                    type: translations[typeLabelKey] || defaultTypeLabel,
                    icon: icon,
                    navigateTo: navigateToView,
                    itemId: item[idField],
                    itemObject: item,
                });
            }
        });
      };

      try {
        const profiles = await dbGetAllItems<UserProfile>(STORE_NAMES.USER_PROFILES, null);
        addResultsFromDB(profiles, 'search.type.userProfile', 'Perfil de Usuário', <MaterialAccountCircleIcon className="w-4 h-4" />, 'userCreator', 'id', 'name', ['nickname', 'bio']);

        if (activeUserId) {
          const [tomes, worlds, biomes, cultures, characters, rpgSheets, interactiveBooks, forms, glossaryEntries, calendars, timeSettings, events, maps, plants, herbaria, obras, customAttrs, creatures] = await Promise.all([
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
          
          addResultsFromDB(tomes, 'search.type.tome', 'Tomo', <MaterialMenuBookIcon className="w-4 h-4" />, 'tomesSubMenu', 'id', 'name', ['description']);
          addResultsFromDB(worlds, 'search.type.world', 'Mundo', <MaterialPublicIcon className="w-4 h-4" />, 'worldViewer', 'id', 'name', ['mainLore', 'fundamentalLaws']);
          addResultsFromDB(biomes, 'search.type.biome', 'Bioma', <MaterialForestIcon className="w-4 h-4" />, 'biomeViewer', 'id', 'name', ['characteristics']);
          addResultsFromDB(cultures, 'search.type.culture', 'Cultura', <MaterialGroupsIcon className="w-4 h-4" />, 'cultureViewer', 'id', 'name', ['summary']);
          addResultsFromDB(characters, 'search.type.character', 'Personagem', <MaterialAssignmentIcon className="w-4 h-4" />, 'characterSubMenu');
          addResultsFromDB(rpgSheets, 'search.type.rpgSheet', 'Ficha de RPG', <MaterialAssignmentIcon className="w-4 h-4" />, 'rpgSheetsSubMenu');
          addResultsFromDB(interactiveBooks, 'search.type.interactiveBook', 'Livro Interativo', <MaterialAutoStoriesIcon className="w-4 h-4" />, 'interactiveBookSubMenu', 'id', 'name', ['summary']);
          addResultsFromDB(forms, 'search.type.form', 'Formulário', <MaterialDescriptionIcon className="w-4 h-4" />, 'formsSubMenu');
          addResultsFromDB(glossaryEntries, 'search.type.glossaryEntry', 'Entrada de Glossário', <MaterialMenuBookIcon className="w-4 h-4" />, 'glossaryViewer', 'id', 'name', ['meaning', 'description']);
          addResultsFromDB(calendars, 'search.type.calendar', 'Calendário', <MaterialCalendarMonthIcon className="w-4 h-4" />, 'calendarViewer', 'id', 'name', ['description']);
          addResultsFromDB(timeSettings, 'search.type.timeSetting', 'Configuração de Tempo', <MaterialCalendarMonthIcon className="w-4 h-4" />, 'timeViewer', 'id', 'name', ['additionalInfo']);
          addResultsFromDB(events, 'search.type.event', 'Evento', <MaterialEventIcon className="w-4 h-4" />, 'eventViewer', 'id', 'name', ['description', 'occurrenceDescription']);
          addResultsFromDB(maps, 'search.type.map', 'Mapa', <MaterialMapIcon className="w-4 h-4" />, 'mapViewer', 'id', 'name', ['description']);
          addResultsFromDB(plants, 'search.type.plant', 'Planta/Fungo', <MaterialGrassIcon className="w-4 h-4" />, 'herbarioSubMenu', 'id', 'name', ['characteristics']);
          addResultsFromDB(herbaria, 'search.type.herbarium', 'Herbário', <MaterialFilterVintageIcon className="w-4 h-4" />, 'herbariumViewer', 'id', 'name', ['description']);
          addResultsFromDB(obras, 'search.type.literaryWork', 'Obra Literária', <MaterialHistoryEduIcon className="w-4 h-4" />, 'obraViewer', 'id', 'name', ['description']);
          addResultsFromDB(customAttrs, 'search.type.customCulturalAttribute', 'Atributo Cultural', <MaterialEditIcon className="w-4 h-4" />, 'culturesSubMenu');
          addResultsFromDB(creatures, 'search.type.creature', 'Criatura', <MaterialPetsIcon className="w-4 h-4" />, 'creatureViewer', 'id', 'name', ['description']);
        }

        const tcgCards = await tcgLoadDataList<TCGCard>(tcgSTORES.CARDS);
        addResultsFromDB(tcgCards, 'search.type.tcgCard', 'Carta de TCG', <MaterialStyleIcon className="w-4 h-4" />, 'cardWeaverStudio', 'id', 'name', ['effectText', 'flavorText']);

        staticNavigableItems.forEach(staticItem => {
          if (staticItem.devOnly && !isDevModeActive) return;

          const itemName = translations[staticItem.nameKey] || staticItem.defaultName;
          
          if (itemName.toLowerCase().startsWith(term)) {
            results.push({
              id: staticItem.id,
              name: itemName,
              type: translations[staticItem.typeKey] || staticItem.defaultType,
              icon: staticItem.icon,
              navigateTo: staticItem.navigateTo,
              itemId: staticItem.id, 
              itemObject: staticItem.specialAction ? staticItem : undefined 
            });
          }
        });

      } catch (e) {
        console.error("Search error:", e);
        setSearchResults([]); 
      }

      setSearchResults(results.slice(0, 20)); 
      setIsSearchLoading(false);
      setIsSearchResultsVisible(true);

    }, 300); 

    return () => window.clearTimeout(handler);
  }, [searchTerm, activeUserId, translations, staticNavigableItems, isDevModeActive]);

  const handleSearchBlur = () => {
    window.setTimeout(() => {
      if (searchResultsRef.current && !searchResultsRef.current.contains(document.activeElement) && 
          searchInputRef.current && document.activeElement !== searchInputRef.current) {
        setIsSearchResultsVisible(false);
      }
    }, 150); 
  };
  
  const toggleThemeMode = () => {
    onSetThemeMode(themeMode === 'light' ? 'dark' : 'light');
  };

  const openAppearanceModal = () => setIsAppearanceModalOpen(true);
  const closeAppearanceModal = () => setIsAppearanceModalOpen(false);
  const openLanguageModal = () => setIsLanguageModalOpen(true);
  const closeLanguageModal = () => setIsLanguageModalOpen(false);
  const openTutorialModalFromSidebar = () => setIsTutorialModalOpenFromSidebar(true);
  const closeTutorialModalFromSidebar = useCallback(() => setIsTutorialModalOpenFromSidebar(false), []);

  const handleStartTutorial = useCallback((isFirstTime: boolean) => {
    if (isFirstTime) {
      onFirstTimeTutorialPromptAction(true);
    } else {
      navigateTo('tutorialPlayer');
      closeTutorialModalFromSidebar();
    }
  }, [navigateTo, onFirstTimeTutorialPromptAction, closeTutorialModalFromSidebar]);
  
  const handleCancelTutorial = useCallback((isFirstTime: boolean) => {
    if (isFirstTime) {
      onFirstTimeTutorialPromptAction(false);
    } else {
      closeTutorialModalFromSidebar();
    }
  }, [onFirstTimeTutorialPromptAction, closeTutorialModalFromSidebar]);


  const handleSelectTheme = (themeName: string) => {
    if (themes[themeName as ThemeName]) { 
      onSetThemeName(themeName as ThemeName);
    }
    closeAppearanceModal();
  };
  
  const mainContentContainerClasses = `min-h-screen flex flex-col items-center transition-colors duration-300 ${
    currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''
  }`;
  const mainContentContainerStyles: React.CSSProperties = !currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {};

  const languageDisplayNames: LanguageDisplayNamesType = useMemo(() => {
    const names: LanguageDisplayNamesType = {};
    availableLanguages.forEach(langCode => {
      names[langCode] = translations[`lang.${langCode}`] || langCode;
    });
    return names;
  }, [translations, availableLanguages]);

  const handleTomeSubMenuSelection = useCallback((optionKey: string) => {
    switch (optionKey) {
        case 'geogravario':
            navigateTo('worldsSubMenu', undefined, 'tomeSection');
            break;
        case 'cartografario':
            navigateTo('cartografarioSubMenu', undefined, 'tomeSection');
            break;
        case 'calendario':
            navigateTo('calendarioSubMenu', undefined, 'tomeSection');
            break;
        case 'ecossistario':
            navigateTo('ecossistarioSubMenu', undefined, 'tomeSection');
            break;
        case 'herbario':
            navigateTo('herbarioSubMenu', undefined, 'tomeSection');
            break;
        case 'bestiario':
            navigateTo('bestiarioSubMenu', undefined, 'tomeSection');
            break;
        case 'glossario':
            navigateTo('glossarySubMenu', undefined, 'tomeSection');
            break;
        case 'cultuario':
            navigateTo('culturesSubMenu', undefined, 'tomeSection');
            break;
        case 'literario':
            navigateTo('literarioSubMenu', undefined, 'tomeSection');
            break;
        case 'monetario':
            navigateTo('monetarioSubMenu', undefined, 'tomeSection');
            break;
        default:
            navigateTo('tomesExplorer');
            break;
    }
  }, [navigateTo]);
  
  const handleBestiarioNavigation = useCallback((view: 'creatureCreator' | 'creatureViewer', isFossilMode: boolean = false) => {
    if (view === 'creatureViewer') {
      setIsCreatureViewerFossilMode(isFossilMode);
      navigateTo('creatureViewer');
    } else if (view === 'creatureCreator') {
      setEditingCreatureId(null);
      navigateTo('creatureCreator');
    }
  }, [navigateTo, setIsCreatureViewerFossilMode, setEditingCreatureId]);

  const navigateToDiceRoller = useCallback(() => {
    if (currentView !== 'diceRoller') {
      setDiceRollerReturnView(currentView);
    }
    setIsDiceRollerMinimized(false); // Always show the full view when navigating
    navigateTo('diceRoller');
  }, [currentView, navigateTo, setDiceRollerReturnView, setIsDiceRollerMinimized]);
  
  const navigateToRPGSystem = useCallback(() => {
    if (currentView !== 'rpgSystem') {
      setRPGSystemReturnView(currentView);
    }
    setIsRPGSystemMinimized(false);
    navigateTo('rpgSystem');
  }, [currentView, navigateTo, setRPGSystemReturnView, setIsRPGSystemMinimized]);
  
  const navigateToUserMenuApp = useCallback(() => {
    if (currentView !== 'userMenuApp') {
      setUserMenuReturnView(currentView);
    }
    setIsUserMenuMinimized(false);
    navigateTo('userMenuApp');
  }, [currentView, navigateTo, setUserMenuReturnView, setIsUserMenuMinimized]);
  
  const navigateToUserManual = useCallback(() => {
    if (currentView !== 'userManual') {
      setUserManualReturnView(currentView);
    }
    setIsUserManualGloballyMinimized(false); 
    navigateTo('userManual');
  }, [currentView, navigateTo, setUserManualReturnView, setIsUserManualGloballyMinimized]);

  const handleMinimizeUserManualGlobal = useCallback(() => {
    setIsUserManualGloballyMinimized(true);
    navigateTo(userManualReturnView || 'settingsSubMenu'); 
  }, [navigateTo, userManualReturnView, setIsUserManualGloballyMinimized]);
  
  const handleCloseUserManualCompletelyLocal = useCallback(() => { 
    onCloseUserManualCompletelyGlobal(); 
    navigateTo(userManualReturnView || 'settingsSubMenu'); 
  }, [onCloseUserManualCompletelyGlobal, navigateTo, userManualReturnView]);

  const handleRestoreUserManualGlobal = useCallback(() => {
    setIsUserManualGloballyMinimized(false);
    navigateTo('userManual');
  }, [navigateTo, setIsUserManualGloballyMinimized]);
  
  const handleMinimizeDiceRoller = useCallback(() => {
    setIsDiceRollerMinimized(true);
    navigateTo(diceRollerReturnView || 'dashboard');
  }, [navigateTo, diceRollerReturnView, setIsDiceRollerMinimized]);

  const handleCloseDiceRollerCompletely = useCallback(() => {
    onCloseDiceRollerCompletelyGlobal();
    navigateTo(diceRollerReturnView || 'dashboard');
  }, [onCloseDiceRollerCompletelyGlobal, navigateTo, diceRollerReturnView]);

  const handleRestoreDiceRoller = useCallback(() => {
    setIsDiceRollerMinimized(false);
    navigateTo('diceRoller');
  }, [navigateTo, setIsDiceRollerMinimized]);

  const handleMinimizeRPGSystem = useCallback(() => {
    setIsRPGSystemMinimized(true);
    navigateTo(rpgSystemReturnView || 'dashboard');
  }, [navigateTo, rpgSystemReturnView, setIsRPGSystemMinimized]);

  const handleCloseRPGSystemCompletely = useCallback(() => {
    setIsRPGSystemMinimized(false); // Reset state
    navigateTo(rpgSystemReturnView || 'dashboard');
  }, [navigateTo, rpgSystemReturnView]);
  
  const handleRestoreRPGSystem = useCallback(() => {
    setIsRPGSystemMinimized(false);
    navigateTo('rpgSystem');
  }, [navigateTo, setIsRPGSystemMinimized]);
  
  const handleMinimizeUserMenu = useCallback(() => {
    setIsUserMenuMinimized(true);
    navigateTo(userMenuReturnView || 'dashboard');
  }, [navigateTo, userMenuReturnView, setIsUserMenuMinimized]);

  const handleCloseUserMenuCompletely = useCallback(() => {
    setIsUserMenuMinimized(false);
    navigateTo(userMenuReturnView || 'dashboard');
  }, [navigateTo, userMenuReturnView]);
  
  const handleRestoreUserMenu = useCallback(() => {
    setIsUserMenuMinimized(false);
    navigateTo('userMenuApp');
  }, [navigateTo, setIsUserMenuMinimized]);

  const handleEditUserProfile = useCallback((profileId: number) => {
    setEditingUserProfileId(profileId);
    navigateTo('userCreator');
  }, [navigateTo, setEditingUserProfileId]);
  
  const handleEditWorld = useCallback((worldId: number) => {
    setEditingWorldId(worldId);
    navigateTo('worldCreator');
  }, [navigateTo, setEditingWorldId]);

  const handleEditCulture = useCallback((cultureId: number) => {
    setEditingCultureId(cultureId);
    navigateTo('cultureCreator');
  }, [navigateTo, setEditingCultureId]);
  
  const handleEditBiome = useCallback((biomeId: number) => {
    setEditingBiomeId(biomeId);
    navigateTo('biomeCreator');
  }, [navigateTo, setEditingBiomeId]);

  const handleEditPlant = useCallback((plantId: number) => {
    setEditingPlantId(plantId);
    navigateTo('plantCreator');
  }, [navigateTo, setEditingPlantId]);

  const handleEditHerbarium = useCallback((herbariumId: number) => {
    setEditingHerbariumId(herbariumId);
    navigateTo('herbariumCreator');
  }, [navigateTo, setEditingHerbariumId]);
  
  const handleViewHerbarium = useCallback((herbariumId: number) => {
    setViewingHerbariumId(herbariumId);
    navigateTo('herbariumDetailViewer');
  }, [navigateTo, setViewingHerbariumId]);
  
  const handleEditGlossaryEntry = useCallback((entryId: number) => {
    setEditingGlossaryEntryId(entryId);
    navigateTo('glossaryCreator');
  }, [navigateTo, setEditingGlossaryEntryId]);

  const handleEditObra = useCallback((obraId: number) => {
    setEditingObraId(obraId);
    navigateTo('obraCreator');
  }, [navigateTo, setEditingObraId]);

  const handleEditCurrency = useCallback((currencyId: number) => {
    setEditingCurrencyId(currencyId);
    navigateTo('currencyCreator');
  }, [navigateTo, setEditingCurrencyId]);

  const handleEditMap = useCallback((mapId: number) => {
    setEditingMapId(mapId);
    navigateTo('mapCreator');
  }, [navigateTo, setEditingMapId]);

  const handleEditFormFile = useCallback((formFileId: number) => {
    setEditingFormFileId(formFileId);
    navigateTo('formCreator');
  }, [navigateTo, setEditingFormFileId]);

  const handleEditCalendar = useCallback((calendarId: number) => {
    setEditingCalendarId(calendarId);
    navigateTo('calendarCreator');
  }, [navigateTo, setEditingCalendarId]);

  const handleEditTimeSetting = useCallback((timeSettingId: number) => {
    setEditingTimeSettingId(timeSettingId);
    navigateTo('timeCreator');
  }, [navigateTo, setEditingTimeSettingId]);

  const handleEditEvent = useCallback((eventId: number) => {
    setEditingEventId(eventId);
    navigateTo('eventCreator');
  }, [navigateTo, setEditingEventId]);
  
  const handleEditCreature = useCallback((creatureId: number) => {
    setEditingCreatureId(creatureId);
    navigateTo('creatureCreator');
  }, [navigateTo, setEditingCreatureId]);


  const clearUserMenuSuccessMessage = useCallback(() => {
    setUserMenuSuccessMessage(null);
  }, [setUserMenuSuccessMessage]);
   const clearFormViewSuccessMessage = useCallback(() => {
    setFormViewSuccessMessage(null);
   }, [setFormViewSuccessMessage]);
   const clearTomeSectionSuccessMessage = useCallback(() => {
    setTomeSectionSuccessMessage(null);
   }, [setTomeSectionSuccessMessage]);


  const handleSidebarButtonClick = () => {
    if (sidebarCloseTimeoutRef.current) window.clearTimeout(sidebarCloseTimeoutRef.current); 
    if (isSidebarOpen) { 
      setIsSidebarOpen(false);
      setSidebarLockedOpen(false); 
    } else { 
      setIsSidebarOpen(true);
      setSidebarLockedOpen(true); 
    }
  };

  const handleSidebarButtonMouseEnter = () => {
    if (sidebarCloseTimeoutRef.current) window.clearTimeout(sidebarCloseTimeoutRef.current);
    if (!sidebarLockedOpen) {
        setIsSidebarOpen(true);
    }
  };
  
  const handleSidebarButtonMouseLeave = () => {
    if (!sidebarLockedOpen) {
      sidebarCloseTimeoutRef.current = window.setTimeout(() => {
        setIsSidebarOpen(false);
      }, 300); 
    }
  };
  
  const handleSidebarContentMouseEnter = () => {
    if (sidebarCloseTimeoutRef.current) window.clearTimeout(sidebarCloseTimeoutRef.current);
  };
  
  const handleSidebarContentMouseLeave = () => {
    if (!sidebarLockedOpen) {
      setIsSidebarOpen(false);
    }
  };
  
  const handleSidebarExplicitClose = () => { 
    setIsSidebarOpen(false);
    setSidebarLockedOpen(false);
    if (sidebarCloseTimeoutRef.current) window.clearTimeout(sidebarCloseTimeoutRef.current);
  };

  const isFullScreenView = 
    currentView === 'tutorialPlayer' || 
    (currentView === 'userManual' && !isUserManualGloballyMinimized) ||
    (currentView === 'diceRoller' && !isDiceRollerMinimized) || 
    (currentView === 'rpgSystem' && !isRPGSystemMinimized) ||
    (currentView === 'userMenuApp' && !isUserMenuMinimized) ||
    (currentView === MODULE_VIEWS_CONFIG.cardWeaver.entry && isTcgIntroActive) ||
    (getModuleGroup(currentView) === 'tomes' && currentView === MODULE_VIEWS_CONFIG.tomes.entry && isTomesIntroActive) ||
    (getModuleGroup(currentView) === 'characters' && currentView === MODULE_VIEWS_CONFIG.characters.entry && isCharacterIntroActive) ||
    (getModuleGroup(currentView) === 'rpgSheets' && currentView === MODULE_VIEWS_CONFIG.rpgSheets.entry && isRPGSheetsIntroActive) ||
    (getModuleGroup(currentView) === 'interactiveBook' && currentView === MODULE_VIEWS_CONFIG.interactiveBook.entry && isInteractiveBookIntroActive) ||
    (getModuleGroup(currentView) === 'forms' && currentView === MODULE_VIEWS_CONFIG.forms.entry && isFormsIntroActive); 
  
  const skipTomesIntro = !areIntrosEnabled || (previousView !== 'dashboard' && getModuleGroup(previousView) === 'tomes' && currentView === MODULE_VIEWS_CONFIG.tomes.entry);
  const skipCharactersIntro = !areIntrosEnabled || (previousView !== 'dashboard' && getModuleGroup(previousView) === 'characters' && currentView === MODULE_VIEWS_CONFIG.characters.entry);
  const skipRPGSheetsIntro = !areIntrosEnabled || (previousView !== 'dashboard' && getModuleGroup(previousView) === 'rpgSheets' && currentView === MODULE_VIEWS_CONFIG.rpgSheets.entry);
  const skipInteractiveBookIntro = !areIntrosEnabled || (previousView !== 'dashboard' && getModuleGroup(previousView) === 'interactiveBook' && currentView === MODULE_VIEWS_CONFIG.interactiveBook.entry);
  const skipFormsIntro = !areIntrosEnabled || (previousView !== 'dashboard' && getModuleGroup(previousView) === 'forms' && currentView === MODULE_VIEWS_CONFIG.forms.entry);
  const skipTcgIntro = !areIntrosEnabled || (previousView !== 'dashboard' && getModuleGroup(previousView) === 'cardWeaver' && currentView === MODULE_VIEWS_CONFIG.cardWeaver.entry);

  const minimizedWidgetsCount = [isUserManualGloballyMinimized, isDiceRollerMinimized, isRPGSystemMinimized, isUserMenuMinimized].filter(Boolean).length;


  return (
    <div className={mainContentContainerClasses} style={mainContentContainerStyles}>
      {!isFullScreenView && (
        <Sidebar 
            isOpen={isSidebarOpen} 
            onClose={handleSidebarExplicitClose}
            userProfile={activeUserProfile} 
            themeStyles={currentThemeStyles}
            translations={translations}
            toggleThemeMode={toggleThemeMode}
            openAppearanceModal={openAppearanceModal}
            openTutorialModal={openTutorialModalFromSidebar}
            navigateToUserMenu={navigateToUserMenuApp}
            navigateToSettingsSubMenu={() => navigateTo('settingsSubMenu')}
            navigateToDiceRoller={navigateToDiceRoller}
            navigateToRPGSystem={navigateToRPGSystem}
            currentThemeMode={themeMode}
            onMouseEnter={handleSidebarContentMouseEnter}
            onMouseLeave={handleSidebarContentMouseLeave}
        />
      )}

      {!isFullScreenView && (
        <header className={`${currentThemeStyles.headerClasses} ${isSidebarOpen ? 'md:pr-[280px]' : ''} transition-all duration-300 ease-in-out`}>
          <div className="max-w-7xl mx-auto flex items-stretch justify-between">
            <div className="flex items-stretch space-x-1 sm:space-x-2">
              <button
                onClick={() => navigateTo('dashboard')}
                className={`${currentThemeStyles.secondaryButtonClasses} flex items-center ${activeThemeName === 'kawaiiDreams' ? 'space-x-0' : 'space-x-2'}`}
                aria-label={translations['general.home'] || "Início"}
                title={translations['general.home'] || "Início"}
              >
                <MaterialHomeIcon />
                {activeThemeName !== 'kawaiiDreams' && <span className="hidden sm:inline">{translations['general.home'] || "Início"}</span>}
              </button>
              <button
                onClick={handleSaveClick}
                className={`${currentThemeStyles.secondaryButtonClasses} flex justify-center items-center`}
                aria-label={translations['header.saveSessionTitle'] || "Salvar Sessão"}
                title={translations['header.saveSessionTitle'] || "Salvar Sessão"}
              >
                <MaterialSaveIcon />
              </button>
            </div>

            <div className="relative flex-grow max-w-md mx-2 sm:mx-4 flex items-center">
              <div className={`absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none ${currentThemeStyles.searchIconColorClass}`}>
                <MaterialSearchIcon />
              </div>
              <input
                ref={searchInputRef}
                type="search"
                name="global-search"
                id="global-search"
                className={`${currentThemeStyles.searchInputClasses} focus:ring-offset-[${currentThemeStyles.searchInputFocusRingOffset || currentThemeStyles.bodyBg}] w-full`}
                placeholder={translations['general.searchPlaceholder'] || "Buscar..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setIsSearchResultsVisible(searchTerm.trim() !== '' || isSearchLoading || searchResults.length > 0)}
                onBlur={handleSearchBlur}
                aria-label={translations['general.searchPlaceholder'] || "Buscar em WorldWeaver"}
              />
               {isSearchResultsVisible && (
                <SearchResultsDropdown
                  dropdownRef={searchResultsRef}
                  results={searchResults}
                  isLoading={isSearchLoading}
                  onSelectResult={handleSelectSearchResult}
                  themeStyles={currentThemeStyles}
                  translations={translations}
                  searchTerm={searchTerm}
                />
              )}
            </div>

            <div className="flex items-stretch space-x-1 sm:space-x-2">
               <button
                onClick={handleSidebarButtonClick}
                onMouseEnter={handleSidebarButtonMouseEnter}
                onMouseLeave={handleSidebarButtonMouseLeave}
                className={`${currentThemeStyles.secondaryButtonClasses} flex justify-center items-center`}
                aria-label={isSidebarOpen ? (translations['sidebar.closeMenu'] || "Fechar Menu Lateral") : (translations['sidebar.openMenu'] || "Abrir Menu Lateral")}
                title={isSidebarOpen ? (translations['sidebar.closeMenu'] || "Fechar Menu Lateral") : (translations['sidebar.openMenu'] || "Abrir Menu Lateral")}
              >
                <MaterialMenuIcon />
              </button>
            </div>
          </div>
        </header>
      )}

      <main className={`w-full ${isFullScreenView ? 'p-0' : 'max-w-5xl p-4 sm:p-6 lg:p-8'} flex-grow ${isSidebarOpen && !isFullScreenView ? 'md:pr-[280px]' : ''} transition-all duration-300 ease-in-out overflow-y-auto custom-scrollbar`}>
        
        {currentView === 'dashboard' && (
          <div className={currentThemeStyles.cardClasses}>
            <div className={currentThemeStyles.cardTitleBarClasses}>
                <WindowControls />
                <h2 className="font-bold text-sm">{translations['dashboard.title'] || "Painel Principal"}</h2>
                <StarIcon className={`w-3.5 h-3.5 ${currentThemeStyles.cardTitleBarIconColorClass}`} />
            </div>
            <div className={`p-5 sm:p-6`}>
              {dashboardWarningVisible && (
                  <div 
                      className={`relative mb-6 p-3 rounded-lg shadow-lg flex items-center text-sm text-center
                                  bg-yellow-400/80 dark:bg-yellow-600/80 text-black dark:text-white 
                                  border border-yellow-500 dark:border-yellow-700
                                  ${dashboardWarningAnimation}`}
                      role="status"
                  >
                      <MaterialInfoIcon className="w-5 h-5 mr-3 flex-shrink-0" />
                      <p>{translations['notifications.autoSaveWarning.message']}</p>
                  </div>
              )}
              <header className="mb-6 text-center">
                <div className="flex justify-center items-center mb-2">
                  <img src={appImages.mainIcon} alt={translations['alt.worldweaverIcon'] || "WorldWeaver Icon"} className="w-[72px] h-[72px] mr-4"/>
                  <h1 className="text-3xl sm:text-4xl font-extrabold">
                    <span className={currentThemeStyles.welcomeGradientClasses}>
                      {translations['dashboard.welcomeMessage'] || "Bem-vindo ao WorldWeaver!"}
                    </span>
                  </h1>
                </div>
                <p className={`text-md sm:text-lg`}>{translations['dashboard.welcomeSubtitle'] || "Sua jornada criativa começa aqui."}</p>
              </header>
              
              <div className="space-y-6">
                <section className={currentThemeStyles.dashboardSectionClasses} aria-labelledby="tomes-title">
                  <div className="flex flex-col sm:flex-row items-center sm:justify-center sm:space-x-4 space-y-3 sm:space-y-0">
                    <div className="text-center sm:text-left">
                      <h3 id="tomes-title" className={`${currentThemeStyles.dashboardSectionHeaderTextClasses} flex items-center justify-center sm:justify-start`}>
                        <MaterialMenuBookIcon className="w-6 h-6 mr-3 flex-shrink-0" />
                        <span>{translations['dashboard.tomes.title'] || "Tomos da Criação"}</span>
                      </h3>
                      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>
                        {translations['dashboard.tomes.description'] || "Explore e gerencie os livros sagrados, grimórios antigos e enciclopédias que fundamentam seu universo."}
                      </p>
                    </div>
                    <div className="flex-shrink-0 mt-4 sm:mt-0">
                      <button
                        onClick={() => navigateTo('tomesSubMenu')}
                        className={`${currentThemeStyles.primaryButtonClasses} px-5 text-base w-52 h-16 flex items-center justify-center text-center`}
                      >
                        {translations['dashboard.tomes.button'] || "Abrir Tomos"}
                      </button>
                    </div>
                  </div>
                </section>

                <section className={currentThemeStyles.dashboardSectionClasses} aria-labelledby="characters-title">
                  <div className="flex flex-col sm:flex-row items-center sm:justify-center sm:space-x-4 space-y-3 sm:space-y-0">
                    <div className="text-center sm:text-left">
                      <h3 id="characters-title" className={`${currentThemeStyles.dashboardSectionHeaderTextClasses} flex items-center justify-center sm:justify-start`}>
                        <MaterialAssignmentIcon className="w-6 h-6 mr-3 flex-shrink-0" />
                        <span>{translations['dashboard.characters.title'] || "Forja das Almas"}</span>
                      </h3>
                      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>
                        {translations['dashboard.characters.description'] || "Dê vida a heróis, vilões e coadjuvantes com um sistema completo de criação e personalização."}
                      </p>
                    </div>
                    <div className="flex-shrink-0 mt-4 sm:mt-0">
                      <button
                        onClick={() => navigateTo('characterSubMenu')}
                        className={`${currentThemeStyles.primaryButtonClasses} px-5 text-base w-52 h-16 flex items-center justify-center text-center`}
                      >
                        {translations['dashboard.characters.button'] || "Forjar Personagem"}
                      </button>
                    </div>
                  </div>
                </section>

                <section className={currentThemeStyles.dashboardSectionClasses} aria-labelledby="rpg-sheets-title">
                  <div className="flex flex-col sm:flex-row items-center sm:justify-center sm:space-x-4 space-y-3 sm:space-y-0">
                    <div className="text-center sm:text-left">
                      <h3 id="rpg-sheets-title" className={`${currentThemeStyles.dashboardSectionHeaderTextClasses} flex items-center justify-center sm:justify-start`}>
                        <MaterialAssignmentIcon className="w-6 h-6 mr-3 flex-shrink-0" />
                        <span>{translations['dashboard.rpgSheets.title'] || "Registros de Personas"}</span>
                      </h3>
                      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>
                        {translations['dashboard.rpgSheets.description'] || "Crie, edite e gerencie fichas detalhadas de suas personas, heróis, vilões e NPCs para suas crônicas."}
                      </p>
                    </div>
                    <div className="flex-shrink-0 mt-4 sm:mt-0">
                      <button
                        onClick={() => navigateTo('rpgSheetsSubMenu')}
                        className={`${currentThemeStyles.primaryButtonClasses} px-5 text-base w-52 h-16 flex items-center justify-center text-center`}
                      >
                        {translations['dashboard.rpgSheets.button'] || "Gerenciar Fichas"}
                      </button>
                    </div>
                  </div>
                </section>
                
                <section className={currentThemeStyles.dashboardSectionClasses} aria-labelledby="interactive-book-title">
                  <div className="flex flex-col sm:flex-row items-center sm:justify-center sm:space-x-4 space-y-3 sm:space-y-0">
                    <div className="text-center sm:text-left">
                      <h3 id="interactive-book-title" className={`${currentThemeStyles.dashboardSectionHeaderTextClasses} flex items-center justify-center sm:justify-start`}>
                        <MaterialAutoStoriesIcon className="w-6 h-6 mr-3 flex-shrink-0" />
                        <span>{translations['dashboard.interactiveBook.title'] || "Teia das Narrativas"}</span>
                      </h3>
                      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>
                        {translations['dashboard.interactiveBook.description'] || "Construa narrativas onde as escolhas do leitor tecem o destino. Crie aventuras épicas e ramificadas na Teia das Narrativas."}
                      </p>
                    </div>
                    <div className="flex-shrink-0 mt-4 sm:mt-0">
                      <button
                        onClick={() => navigateTo('interactiveBookSubMenu')}
                        className={`${currentThemeStyles.primaryButtonClasses} px-5 text-base w-52 h-16 flex items-center justify-center text-center`}
                      >
                        {translations['dashboard.interactiveBook.button'] || "Tecer Histórias"}
                      </button>
                    </div>
                  </div>
                </section>

                <section className={currentThemeStyles.dashboardSectionClasses} aria-labelledby="card-weaver-title">
                  <div className="flex flex-col sm:flex-row items-center sm:justify-center sm:space-x-4 space-y-3 sm:space-y-0">
                    <div className="text-center sm:text-left">
                      <h3 id="card-weaver-title" className={`${currentThemeStyles.dashboardSectionHeaderTextClasses} flex items-center justify-center sm:justify-start`}>
                        <MaterialStyleIcon className="w-6 h-6 mr-3 flex-shrink-0" />
                        <span>{translations['dashboard.cardWeaverStudio.title'] || "CardWeaver Studio"}</span>
                      </h3>
                      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>
                        {translations['dashboard.cardWeaverStudio.description'] || "Desenvolva seu próprio Trading Card Game. Crie cartas, defina regras e prepare-se para o duelo!"}
                      </p>
                    </div>
                    <div className="flex-shrink-0 mt-4 sm:mt-0">
                      <button
                        onClick={() => navigateTo('cardWeaverStudio')}
                        className={`${currentThemeStyles.primaryButtonClasses} px-5 text-base w-52 h-16 flex items-center justify-center text-center`}
                      >
                        {translations['dashboard.cardWeaverStudio.button'] || "Entrar no Estúdio"}
                      </button>
                    </div>
                  </div>
                </section>

                {isDevModeActive && (
                  <section className={currentThemeStyles.dashboardSectionClasses} aria-labelledby="forms-title">
                    <div className="flex flex-col sm:flex-row items-center sm:justify-center sm:space-x-4 space-y-3 sm:space-y-0">
                      <div className="text-center sm:text-left">
                        <h3 id="forms-title" className={`${currentThemeStyles.dashboardSectionHeaderTextClasses} flex items-center justify-center sm:justify-start`}>
                          <MaterialDescriptionIcon className="w-6 h-6 mr-3 flex-shrink-0" />
                          <span>{translations['dashboard.forms.title'] || "Formulários Mágicos"}</span>
                        </h3>
                        <p className={currentThemeStyles.dashboardSectionParagraphClasses}>
                          {translations['dashboard.forms.description'] || "Crie e gerencie formulários dinâmicos. Uma ferramenta auxiliar para desenvolvimento das outras ferramentas."}
                        </p>
                      </div>
                      <div className="flex-shrink-0 mt-4 sm:mt-0">
                        <button
                          onClick={() => navigateTo('formsSubMenu')}
                          className={`${currentThemeStyles.primaryButtonClasses} px-5 text-base w-52 h-16 flex items-center justify-center text-center`}
                        >
                          {translations['dashboard.forms.button'] || "Acessar Escritório"}
                        </button>
                      </div>
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>
        )}

        {currentView === 'tomesSubMenu' && (
          <TomesSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('dashboard')}
            onSelectSubMenuOption={handleTomeSubMenuSelection}
            activeThemeName={activeThemeName}
            themeMode={themeMode}
            onSetTomesIntroActive={setIsTomesIntroActive}
            skipIntro={skipTomesIntro}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'tomesExplorer' && (
          <TomesExplorer 
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('tomesSubMenu', undefined, 'tomeSection')}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'worldsSubMenu' && (
          <WorldsSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('tomesSubMenu', undefined, 'tomeSection')}
            onNavigateToWorldCreator={() => navigateTo('worldCreator')}
            onNavigateToWorldViewer={() => navigateTo('worldViewer')}
            successMessage={tomeSectionSuccessMessage}
            clearSuccessMessage={clearTomeSectionSuccessMessage}
          />
        )}
        {currentView === 'worldCreator' && (
          <WorldCreator
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={(message) => navigateTo('worldsSubMenu', message, 'tomeSection')}
            activeUserId={activeUserId}
            editingWorldId={editingWorldId}
            setEditingWorldId={setEditingWorldId}
          />
        )}
         {currentView === 'worldViewer' && (
          <WorldViewer
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('worldsSubMenu')}
            onEditWorld={handleEditWorld}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'cartografarioSubMenu' && (
          <CartografarioSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('tomesSubMenu', undefined, 'tomeSection')}
            onNavigateToAddMap={() => navigateTo('mapCreator')}
            onNavigateToViewMaps={() => navigateTo('mapViewer')}
            successMessage={tomeSectionSuccessMessage}
            clearSuccessMessage={clearTomeSectionSuccessMessage}
          />
        )}
        {currentView === 'mapCreator' && (
          <MapCreator
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={(message) => navigateTo('cartografarioSubMenu', message, 'tomeSection')}
            activeUserId={activeUserId}
            editingMapId={editingMapId}
          />
        )}
        {currentView === 'mapViewer' && (
          <MapViewer
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('cartografarioSubMenu')}
            onEditMap={handleEditMap}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'calendarioSubMenu' && (
          <CalendarioSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('tomesSubMenu', undefined, 'tomeSection')}
            onNavigate={(view) => navigateTo(view)}
            successMessage={tomeSectionSuccessMessage}
            clearSuccessMessage={clearTomeSectionSuccessMessage}
          />
        )}
        {currentView === 'calendarCreator' && (
          <CalendarCreator
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={(message) => navigateTo('calendarioSubMenu', message, 'tomeSection')}
            activeUserId={activeUserId}
            editingCalendarId={editingCalendarId}
          />
        )}
        {currentView === 'calendarViewer' && (
            <CalendarViewer
                currentThemeStyles={currentThemeStyles}
                translations={translations}
                onGoBack={() => navigateTo('calendarioSubMenu')}
                onEditCalendar={handleEditCalendar}
                activeUserId={activeUserId}
            />
        )}
        {currentView === 'timeCreator' && (
            <TimeCreator
                currentThemeStyles={currentThemeStyles}
                translations={translations}
                onGoBack={(message) => navigateTo('calendarioSubMenu', message, 'tomeSection')}
                activeUserId={activeUserId}
                editingTimeSettingId={editingTimeSettingId}
            />
        )}
        {currentView === 'timeViewer' && (
            <TimeViewer
                currentThemeStyles={currentThemeStyles}
                translations={translations}
                onGoBack={() => navigateTo('calendarioSubMenu')}
                onEdit={handleEditTimeSetting}
                activeUserId={activeUserId}
            />
        )}
        {currentView === 'eventCreator' && (
             <EventCreator
                currentThemeStyles={currentThemeStyles}
                translations={translations}
                onGoBack={(message) => navigateTo('calendarioSubMenu', message, 'tomeSection')}
                activeUserId={activeUserId}
                editingEventId={editingEventId}
            />
        )}
         {currentView === 'eventViewer' && (
            <EventViewer
                currentThemeStyles={currentThemeStyles}
                translations={translations}
                onGoBack={() => navigateTo('calendarioSubMenu')}
                onEdit={handleEditEvent}
                activeUserId={activeUserId}
            />
        )}
        {currentView === 'chronologicalEventViewer' && (
             <ChronologicalEventViewer
                currentThemeStyles={currentThemeStyles}
                translations={translations}
                onGoBack={() => navigateTo('calendarioSubMenu')}
                activeUserId={activeUserId}
            />
        )}
        {currentView === 'ecossistarioSubMenu' && (
          <EcossistarioSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('tomesSubMenu', undefined, 'tomeSection')}
            onNavigateToBiomesSubMenu={() => navigateTo('biomesSubMenu', undefined, 'tomeSection')}
          />
        )}
        {currentView === 'herbarioSubMenu' && (
          <HerbarioSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('tomesSubMenu', undefined, 'tomeSection')}
            onNavigate={(view) => navigateTo(view)}
            successMessage={tomeSectionSuccessMessage}
            clearSuccessMessage={clearTomeSectionSuccessMessage}
          />
        )}
        {currentView === 'plantCreator' && (
          <PlantCreator
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={(message) => navigateTo('herbarioSubMenu', message, 'tomeSection')}
            activeUserId={activeUserId}
            editingPlantId={editingPlantId}
          />
        )}
        {currentView === 'herbariumCreator' && (
          <HerbariumCreator
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={(message) => navigateTo('herbarioSubMenu', message, 'tomeSection')}
            activeUserId={activeUserId}
            editingHerbariumId={editingHerbariumId}
            setEditingHerbariumId={setEditingHerbariumId}
          />
        )}
        {currentView === 'herbariumViewer' && (
          <HerbariumViewer
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('herbarioSubMenu')}
            onEditHerbarium={handleEditHerbarium}
            onViewHerbarium={handleViewHerbarium}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'herbariumDetailViewer' && (
          <HerbariumDetailViewer
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('herbariumViewer')}
            onEditPlant={handleEditPlant}
            activeUserId={activeUserId}
            herbariumId={viewingHerbariumId}
          />
        )}
         {currentView === 'literarioSubMenu' && (
          <LiterarioSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('tomesSubMenu', undefined, 'tomeSection')}
            onNavigate={(view) => navigateTo(view)}
            successMessage={tomeSectionSuccessMessage}
            clearSuccessMessage={clearTomeSectionSuccessMessage}
          />
        )}
         {currentView === 'obraCreator' && (
          <ObraCreator
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={(message) => navigateTo('literarioSubMenu', message, 'tomeSection')}
            activeUserId={activeUserId}
            editingObraId={editingObraId}
          />
        )}
        {currentView === 'obraViewer' && (
          <ObraViewer
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('literarioSubMenu')}
            onEditObra={handleEditObra}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'monetarioSubMenu' && (
          <MonetarioSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('tomesSubMenu', undefined, 'tomeSection')}
            onNavigate={(view) => navigateTo(view)}
          />
        )}
         {currentView === 'currencyCreator' && (
          <CurrencyCreator
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={(message) => navigateTo('monetarioSubMenu', message, 'tomeSection')}
            activeUserId={activeUserId}
            editingCurrencyId={editingCurrencyId}
          />
        )}
        {currentView === 'currencyViewer' && (
          <CurrencyViewer
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('monetarioSubMenu')}
            onEditCurrency={handleEditCurrency}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'biomesSubMenu' && (
          <BiomesSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('ecossistarioSubMenu', undefined, 'tomeSection')}
            onNavigateToBiomeCreator={() => navigateTo('biomeCreator')}
            onNavigateToBiomeViewer={() => navigateTo('biomeViewer')}
            successMessage={tomeSectionSuccessMessage}
            clearSuccessMessage={clearTomeSectionSuccessMessage}
          />
        )}
        {currentView === 'biomeCreator' && (
          <BiomeCreator
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={(message) => navigateTo('biomesSubMenu', message, 'tomeSection')}
            activeUserId={activeUserId}
            editingBiomeId={editingBiomeId}
          />
        )}
        {currentView === 'biomeViewer' && (
          <BiomeViewer
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('biomesSubMenu')}
            onEditBiome={handleEditBiome}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'bestiarioSubMenu' && (
          <BestiarioSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('tomesSubMenu', undefined, 'tomeSection')}
            onNavigateTo={handleBestiarioNavigation}
            successMessage={tomeSectionSuccessMessage}
            clearSuccessMessage={clearTomeSectionSuccessMessage}
          />
        )}
        {currentView === 'creatureCreator' && (
            <CreatureCreator
                currentThemeStyles={currentThemeStyles}
                translations={translations}
                onGoBack={(message) => navigateTo('bestiarioSubMenu', message, 'tomeSection')}
                activeUserId={activeUserId}
                editingCreatureId={editingCreatureId}
            />
        )}
        {currentView === 'creatureViewer' && (
          <CreatureViewer
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('bestiarioSubMenu')}
            onEditCreature={handleEditCreature}
            activeUserId={activeUserId}
            isFossilViewer={isCreatureViewerFossilMode}
          />
        )}
        {currentView === 'glossarySubMenu' && (
          <GlossarySubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('tomesSubMenu', undefined, 'tomeSection')}
            onNavigate={(view) => navigateTo(view)}
            successMessage={tomeSectionSuccessMessage}
            clearSuccessMessage={clearTomeSectionSuccessMessage}
          />
        )}
        {currentView === 'glossaryCreator' && (
          <GlossaryCreator
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={(message) => navigateTo('glossarySubMenu', message, 'tomeSection')}
            activeUserId={activeUserId}
            editingEntryId={editingGlossaryEntryId}
          />
        )}
        {currentView === 'glossaryViewer' && (
          <GlossaryViewer
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('glossarySubMenu')}
            onEditEntry={handleEditGlossaryEntry}
            activeUserId={activeUserId}
          />
        )}
         {currentView === 'culturesSubMenu' && (
          <CulturesSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('tomesSubMenu', undefined, 'tomeSection')}
            onNavigateToCultureCreator={() => navigateTo('cultureCreator')}
            onNavigateToCultureViewer={() => navigateTo('cultureViewer')}
            successMessage={tomeSectionSuccessMessage}
            clearSuccessMessage={clearTomeSectionSuccessMessage}
          />
        )}
         {currentView === 'cultureCreator' && (
          <CultureCreator
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={(message) => navigateTo('culturesSubMenu', message, 'tomeSection')}
            activeUserId={activeUserId}
            editingCultureId={editingCultureId}
          />
        )}
        {currentView === 'cultureViewer' && (
          <CultureViewer
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('culturesSubMenu')}
            onEditCulture={handleEditCulture}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'characterSubMenu' && (
          <CharacterSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('dashboard')}
            onSelectSubMenuOption={(option) => navigateTo(option)}
            activeThemeName={activeThemeName}
            themeMode={themeMode}
            onSetCharacterIntroActive={setIsCharacterIntroActive}
            skipIntro={skipCharactersIntro}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'characterCreator' && (
          <CharacterCreator
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('characterSubMenu')}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'characterStudio' && (
            <CharApp 
              onGoBack={() => navigateTo('characterSubMenu')}
              currentThemeStyles={currentThemeStyles}
              translations={translations}
            />
        )}
        {currentView === 'rpgSheetsSubMenu' && (
          <RPGSheetsSubMenu 
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('dashboard')}
            onSelectSubMenuOption={(optionKey) => {
              if (optionKey === 'createNewSheet') navigateTo('rpgSheets');
              if (optionKey === 'viewSheetLibrary') navigateTo('rpgSheets'); // Simplified: both go to same place
            }}
            activeThemeName={activeThemeName}
            themeMode={themeMode}
            onSetRPGSheetsIntroActive={setIsRPGSheetsIntroActive}
            skipIntro={skipRPGSheetsIntro}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'rpgSheets' && (
          <RPGSheets
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('rpgSheetsSubMenu')}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'interactiveBookSubMenu' && (
          <InteractiveBookSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('dashboard')}
            onSelectSubMenuOption={(optionKey) => {
              if (optionKey === 'createNewBook') navigateTo('interactiveBookEditor');
              if (optionKey === 'viewBookLibrary') navigateTo('interactiveBookEditor'); // Simplified for now
            }}
            activeThemeName={activeThemeName}
            themeMode={themeMode}
            onSetInteractiveBookIntroActive={setIsInteractiveBookIntroActive}
            skipIntro={skipInteractiveBookIntro}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'interactiveBookEditor' && (
          <InteractiveBookEditor
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('interactiveBookSubMenu')}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'formsSubMenu' && (
          <FormsSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('dashboard')}
            onSelectSubMenuOption={(option) => navigateTo(option)}
            activeThemeName={activeThemeName}
            themeMode={themeMode}
            onSetFormsIntroActive={setIsFormsIntroActive}
            skipIntro={skipFormsIntro}
            successMessage={formViewSuccessMessage}
            clearSuccessMessage={clearFormViewSuccessMessage}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'formCreator' && (
          <FormCreator 
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={(message) => navigateTo('formsSubMenu', message, 'formView')}
            activeUserId={activeUserId}
            editingFormFileId={editingFormFileId}
            setEditingFormFileId={setEditingFormFileId}
          />
        )}
        {currentView === 'formLibraryViewer' && (
          <FormLibraryViewer 
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('formsSubMenu')}
            activeUserId={activeUserId}
            onEditForm={handleEditFormFile}
          />
        )}
        {currentView === 'cardWeaverStudio' && (
          <TCGStudioApp
            onGoBack={() => navigateTo('dashboard')}
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            activeThemeName={activeThemeName}
            themeMode={themeMode}
            onSetTcgIntroActive={setIsTcgIntroActive}
            skipIntro={skipTcgIntro}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'interactiveAssistantSubMenu' && (
          <InteractiveAssistantMenu 
            currentThemeStyles={currentThemeStyles} 
            translations={translations} 
            onGoBack={() => navigateTo('settingsSubMenu')} 
          />
        )}
        {currentView === 'diceRoller' && (
          <DiceRollerApp
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onMinimize={handleMinimizeDiceRoller}
            onClose={handleCloseDiceRollerCompletely}
          />
        )}
         {currentView === 'rpgSystem' && (
          <RPGSystemApp
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onMinimize={handleMinimizeRPGSystem}
            onClose={handleCloseRPGSystemCompletely}
            activeUserId={activeUserId}
          />
        )}
        {currentView === 'userMenuApp' && (
          <UserMenuApp
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onMinimize={handleMinimizeUserMenu}
            onClose={handleCloseUserMenuCompletely}
            activeUserProfileId={activeUserId}
            editingProfileId={editingUserProfileId}
            onSetEditingProfileId={setEditingUserProfileId}
            setActiveUserProfileId={setActiveUserProfileId}
            themeMode={themeMode}
            initialView={editingUserProfileId ? 'creator' : 'submenu'}
          />
        )}
        {currentView === 'tutorialPlayer' && (
          <TutorialPlayer 
            currentThemeStyles={currentThemeStyles} 
            translations={translations}
            onGoBack={() => navigateTo('dashboard')}
          />
        )}
        {currentView === 'userManual' && (
          <UserManual
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={handleCloseUserManualCompletelyLocal}
            onMinimizeGlobally={handleMinimizeUserManualGlobal}
            onCloseCompletely={handleCloseUserManualCompletelyLocal}
            themeMode={themeMode}
          />
        )}
        {currentView === 'settingsSubMenu' && (
          <SettingsSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('dashboard')}
            onSelectSubMenuOption={(key) => {
              if (key === 'dataManagement') navigateTo('dataManagementSubMenu');
              if (key === 'generateCompleteSheet') navigateTo('dataSheetMenu');
              if (key === 'interactiveAssistant') navigateTo('interactiveAssistantSubMenu');
              if (key === 'userManual') navigateToUserManual();
              if (key === 'tutorialMode') openTutorialModalFromSidebar();
            }}
            onOpenLanguageModal={openLanguageModal}
            isDevModeActive={isDevModeActive}
            toggleDevModeActive={toggleDevModeActive}
            areIntrosEnabled={areIntrosEnabled}
            toggleIntrosEnabled={toggleIntrosEnabled}
            appVersion={appVersion}
          />
        )}
        {currentView === 'dataManagementSubMenu' && (
          <DataManagementSubMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('settingsSubMenu')}
            onAppResetToInitialIntro={onAppResetToInitialIntro}
          />
        )}
        {currentView === 'dataSheetMenu' && (
          <DataSheetMenu
            currentThemeStyles={currentThemeStyles}
            translations={translations}
            onGoBack={() => navigateTo('settingsSubMenu')}
          />
        )}
         {currentView === 'userMenuSubMenu' && (
            <UserMenuSubMenu
              currentThemeStyles={currentThemeStyles}
              translations={translations}
              onGoBack={() => navigateTo('userMenuApp')} // Go back to the UserMenuApp main screen
              onSelectSubMenuOption={(option) => {
                if(option === 'userCreator') {
                  setEditingUserProfileId(null); // Ensure it's a new profile
                  navigateTo('userCreator');
                } else {
                  navigateTo(option);
                }
              }}
              successMessage={userMenuSuccessMessage}
              clearSuccessMessage={clearUserMenuSuccessMessage}
            />
        )}
        {currentView === 'userCreator' && (
            <UserCreator 
              currentThemeStyles={currentThemeStyles}
              translations={translations}
              onGoBack={(message) => navigateTo('userMenuSubMenu', message, 'userMenu')}
              editingProfileId={editingUserProfileId}
              setEditingProfileId={setEditingUserProfileId}
              setActiveUserProfileId={setActiveUserProfileId}
              themeMode={themeMode}
            />
        )}
        {currentView === 'userSelector' && (
            <UserSelector
              currentThemeStyles={currentThemeStyles}
              translations={translations}
              onGoBack={() => navigateTo('userMenuSubMenu')}
              onEditProfile={handleEditUserProfile}
              activeUserProfileId={activeUserId}
              onActivateProfile={setActiveUserProfileId}
              themeMode={themeMode}
            />
        )}
      </main>
      
      {notification && (
        <div className={`fixed top-4 right-4 z-[9999] p-3 rounded-lg shadow-2xl flex items-center text-sm
          ${notification.type === 'success' ? 'bg-green-600 text-white border border-green-400' : 'bg-yellow-500 text-black border border-yellow-600'}
          animate-toast-in`}
          role="status" aria-live="polite">
          {notification.type === 'success' ? <MaterialCheckCircleIcon className="w-5 h-5 mr-2 flex-shrink-0" /> : <MaterialInfoIcon className="w-5 h-5 mr-2 flex-shrink-0" />}
          <p>{translations[notification.messageKey] || notification.messageKey}</p>
          <button onClick={() => setNotification(null)} className="ml-4 p-1 rounded-full hover:bg-black/10">
            <MaterialCloseIcon className="w-4 h-4"/>
          </button>
        </div>
      )}

      {minimizedWidgetsCount > 0 && (
        <MinimizedWidgetGroup
          isManualMinimized={isUserManualGloballyMinimized}
          onRestoreManual={handleRestoreUserManualGlobal}
          onCloseManual={onCloseUserManualCompletelyGlobal}

          isDiceMinimized={isDiceRollerMinimized}
          onRestoreDice={handleRestoreDiceRoller}
          onCloseDice={handleCloseDiceRollerCompletely}

          isRPGSystemMinimized={isRPGSystemMinimized}
          onRestoreRPGSystem={handleRestoreRPGSystem}
          onCloseRPGSystem={handleCloseRPGSystemCompletely}
          
          isUserMenuMinimized={isUserMenuMinimized}
          onRestoreUserMenu={handleRestoreUserMenu}
          onCloseUserMenu={handleCloseUserMenuCompletely}

          themeStyles={currentThemeStyles}
          translations={translations}
          position={floatingWidgetGroupPosition}
          setPosition={setFloatingWidgetGroupPosition}
        />
      )}

      <AppearanceSettingsModal
        isOpen={isAppearanceModalOpen}
        onClose={closeAppearanceModal}
        themeStyles={currentThemeStyles}
        translations={translations}
        onSelectTheme={handleSelectTheme}
        activeThemeName={activeThemeName}
        themeMode={themeMode}
      />
      
      <LanguageSelectionModal 
        isOpen={isLanguageModalOpen}
        onClose={closeLanguageModal}
        themeStyles={currentThemeStyles}
        translations={translations}
        currentLanguage={currentLanguage}
        onSelectLanguage={onSetLanguage}
        availableLanguages={availableLanguages}
        languageDisplayNames={languageDisplayNames}
      />

      <TutorialStartModal
        isOpen={showFirstTimeTutorialPrompt || isTutorialModalOpenFromSidebar}
        onClose={() => handleCancelTutorial(showFirstTimeTutorialPrompt)}
        onStartTutorial={() => handleStartTutorial(showFirstTimeTutorialPrompt)}
        themeStyles={currentThemeStyles}
        translations={translations}
      />
    </div>
  );
};