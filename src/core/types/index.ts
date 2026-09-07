// types.ts

export enum IntroPhase {
  Initial,
  ShowName,
  ShowSlogan,
  FadeOutAll,
  ShowMainApp
}

export type ThemeName = 'default' | 'vampire' | 'acid' | 'purpleWitch' | 'oldScroll' | 'kawaiiDreams' | 'pumpkinVines' | 'comicStory' | 'necroIce' | 'cyberpunkWorld';
export type ThemeMode = 'light' | 'dark';

// --- Data Structures for IndexedDB ---

export interface BaseItem {
  id?: number; // Auto-incremented by IndexedDB
  name: string;
  createdAt: string; // ISO Date string
  updatedAt: string; // ISO Date string
  userId?: number; // Identifies the user profile this item belongs to
}

/** Referência híbrida a um item de outro tomo: guarda o ID (canônico) + nome (cache p/ exibir). */
export interface LinkRef {
  id: number;
  nome: string;
}

export interface Tome extends BaseItem {
  description?: string;
  // Add other Tome-specific fields
}

export interface Character extends BaseItem {
  class?: string;
  level?: number;
  // Add other Character-specific fields
}

export interface RPGSheet extends BaseItem {
  system?: string; // e.g., "D&D 5e", "Pathfinder"
  characterId?: number; // Link to a Character
  data?: Record<string, any>; // The actual sheet data
  // Add other RPGSheet-specific fields
}

export interface InteractiveBook extends BaseItem {
  summary?: string;
  // InteractiveBook might have related stores for nodes, choices, variables
}

export interface Obra extends BaseItem {
  type: 'poema' | 'conto' | 'crônica' | 'épico' | 'romance' | 'biografia' | string;
  genre: string;
  isCustomGenre?: boolean;
  description: string;
  worldId?: number;
  pages: string; // The full text of the work
}


export interface Card extends BaseItem {
  type?: string;
  cost?: number;
  attack?: number;
  defense?: number;
  effectText?: string;
  rarity?: string;
  imageUrl?: string; // Optional: path or base64
  // Note: TCG Cards are currently not user-profile-scoped in the TCG module itself.
  // If they were to be (e.g. if TCG module used the main app's DB), userId would be inherited.
}

// --- World Types ---
export interface World extends BaseItem {
  photo?: string; // Base64 string for image
  mainLore: string;
  fundamentalLaws: string;
  uniqueElements: string; // For now, just a text area. Later could be array of links.
}

// --- Biome Types ---
export type BiomeRarity = 'Comum' | 'Incomum' | 'Raro' | 'Muito Raro' | 'Lendário' | 'Único';
export type DegradationResistanceLevel = 'Muito Baixa' | 'Baixa' | 'Média' | 'Alta' | 'Muito Alta' | 'Imune';

export interface Biome extends BaseItem {
  photo?: string; // Base64 string for image
  characteristics: string;
  buff: number; // -10 to +10
  debuff: number; // -10 to +10
  races?: string[]; // For future integration, stores IDs/names of races. For now, form will show placeholder.
  colonizationCapacity: number; // -10 to +10
  degradationResistance: DegradationResistanceLevel;
  rarity: BiomeRarity;
}

// --- Bestiary Types ---
export interface CreatureAttribute {
  forca: number;
  destreza: number;
  constituicao: number;
  inteligencia: number;
  sabedoria: number;
  carisma: number;
  manipulacao: number;
  compostura: number;
  instinto: number;
  espiritual: number;
}

export interface CreatureResistance {
  id: string;
  name: string;
  value: number; // -3 to +3
}

export interface Creature extends BaseItem {
  photo?: string;
  description: string;
  type: 'Humanoide' | 'Besta';
  class: string[];
  isFossil: boolean;
  fossilPhoto?: string;
  attributes: CreatureAttribute;
  maturity: number;
  longevity: string;
  size: number;
  displacement: number;
  resistances: CreatureResistance[];
  worldId?: number | null;
  cultureId?: number | null;
  beliefId?: string; // placeholder
  isPoisonous: boolean;
  associatedPoison?: LinkRef; // → Boticário (veneno)
  hasMedicinalProperties: boolean;
  associatedPotion?: LinkRef; // → Boticário (poção/elixir)
  associatedCuisine?: string; // placeholder
  ecologicalRelationship?: string; // placeholder
  abilities?: string; // placeholder
  associatedElement?: LinkRef; // → Alquimiário (material)
}

// --- Herbario Types ---
export interface Herbarium extends BaseItem {
  description?: string;
  worldId?: number;
}

export type PlantType = 'Planta' | 'Fungo' | 'Alga';

export interface Plant extends BaseItem {
  photo?: string; // Base64 string for image
  type: PlantType;
  characteristics: string;
  worldId?: number; // Link to a World
  herbariumId?: number; // Link to a Herbarium
  isPoisonous: boolean;
  poisonLink?: LinkRef; // → Boticário (veneno)
  hasMedicinalProperties?: boolean;
  potionLink?: LinkRef; // → Boticário (poção/elixir)
}


// --- Map Types ---
export interface MapItem extends BaseItem {
  description: string;
  mapData: string; // Base64 for image/pdf file
  mapDataType: string; // MIME type like 'image/png' or 'application/pdf'
  worldId?: number; // Optional link to a World
}


// --- Glossary Types ---
export interface GlossaryEntry extends BaseItem {
  // `name` property from BaseItem will be the "Palavra" (Word)
  meaning: string;
  description: string;
  glossaryName: string; // The "tag" for grouping
  worldId?: number; // Optional link to a World
}

// --- Culture Types ---
export const CULTURAL_ATTRIBUTE_KEYS = [
  'xenophobiaXenophilia',
  'aggressiveness',
  'hierarchy',
  'innovationTradition',
  'traditionPreservation',
  'communalIndividualistic',
  'materialSpiritual',
  'libertarianTotalitarian',
  'scientificAntiScientific',
  'matriarchyPatriarchy',
] as const;

export type CulturalAttributeKey = typeof CULTURAL_ATTRIBUTE_KEYS[number];

export const CULTURAL_CHARACTERISTIC_KEYS = [
  'cuisine', 'potions', 'philosophy', 'languages', 'magicSystem',
  'symbols', 'martialArts', 'relics', 'currencies', 'technology',
  'legends', 'beliefs', 'rituals', 'factions', 'literature', 'politics'
] as const;

export type CulturalCharacteristicKey = typeof CULTURAL_CHARACTERISTIC_KEYS[number];


export interface Culture extends BaseItem {
  photo?: string;
  summary?: string;
  characteristics: Partial<Record<CulturalCharacteristicKey, string>>;
  worldId?: number;
  attributes: Record<string, number>; // Flexible keys for predefined & custom
}

export interface CustomCulturalAttribute extends BaseItem {
  // `id`, `name`, `userId` are from BaseItem
  labels: Record<string, string>; // Keys: "-3", "-2", ..., "3"
  gradientStartColor: string;
  gradientEndColor: string;
}

// --- Calendar Types ---
export interface Month {
  id: string;
  name: string;
  days: number;
}

export interface Calendar extends BaseItem {
  description: string;
  worldId?: number;
  months: Month[];
  daysPerWeek: number;
  dayNames: string[];
  startDayOfWeek: string;
}

export interface TimeSetting extends BaseItem {
  associatedCalendarId?: number;
  worldId?: number;
  yearsPerEra: number;
  monthsPerYear?: number;
  daysPerMonth?: number;
  hoursPerDay: number;
  minutesPerHour: number;
  secondsPerMinute: number;
  additionalInfo: string;
}

export interface Event extends BaseItem {
  description: string;
  occurrenceDescription: string;
  dateString?: string;
  worldId?: number;
  associatedCalendarId?: number;
}

// --- Monetario Types ---
export interface CurrencyValue {
  id: string;
  value: number | string; // Allow string for input flexibility
}

export interface Currency extends BaseItem {
  description: string;
  isCoin: boolean;
  isBanknote: boolean;
  values: CurrencyValue[];
  symbolImage?: string; // base64 ou data-url SVG (upload ou gerado via glifos)
  rarity?: string;      // raridade da moeda (comum/rara/lendária...)
  worldId?: number;
  cultureId?: number;
  factionId?: number; // Future use
}

// --- Form Creator Types ---
export type FormFieldType =
  // Direct Input
  'textInput' | 'textarea' | 'numberInput' | 'datePicker' | 'timePicker' | 'datetimePicker' | 'monthPicker' | 'weekPicker' |
  'rangeSlider' | 'currencyInput' | 'maskedInput' | 'passwordField' | 'colorPicker' | 'urlInput' | 'emailInput' | 'telInput' |
  // Single/Multiple Selection
  'radio' | 'checkbox' | 'dropdown' | 'multiSelect' | 'autocomplete' |
  // Uploads
  'fileUpload' | 'imageUpload' | 'videoUpload' | 'audioUpload' | 'dragDropUpload' |
  // Interactive/Controls
  'switchToggle' | 'rangeSliderAdvanced' | 'rating' | 'knobDial' | 'mapLocationPicker' | 'magicalTooltip' | // Added magicalTooltip
  // Logical/Conditional
  'stepper' | 'accordionSection' | 'conditionalFields' | 'repeaterField' |
  // Advanced Input
  'voiceInput' | 'cameraCapture' | 'videoCapture' | 'audioRecorder' | 'qrBarcodeScanner' | 'handwritingInput' |
  // Functional
  'searchField' | 'commandPalette' | 'joystickInput' | 'captcha' | 'consentCheckbox' |
  // Layout (non-input fields, but part of structure)
  'tabsLayout' | 'gridLayout' | 'sectionTitle' | 'divider' | 'helperText' | 'validationMessages';


export interface FormFieldOption {
  value: string;
  label: string; // This will become a translation key
  labelKey?: string; // Key for translation
  id?: string; // for key prop
}

export interface TabConfig {
  id: string;
  title: string; // This will become a translation key
  titleKey?: string;
  // fields: FormField[]; // Fields within this tab - this makes structure recursive, might be complex for V1
}

export interface FormField {
  id: string; // Unique ID for the field within the form
  type: FormFieldType;
  label: string; // This will become a translation key
  labelKey: string; // Key for translation
  config: {
    // Common
    placeholder?: string; // This will become a translation key
    placeholderKey?: string;
    required?: boolean;
    defaultValue?: any;
    
    // Text/Textarea
    minLength?: number;
    maxLength?: number;
    rows?: number; // For textarea
    pattern?: string; // For validation (e.g. regex for URL, Email, Tel if not using specific types)

    // Number/Range
    min?: number; 
    max?: number; 
    step?: number; 

    // Selection (Radio, Checkbox, Dropdown, MultiSelect)
    options?: FormFieldOption[]; 
    multiple?: boolean; // For dropdown, multiSelect, fileUpload, imageUpload, videoUpload, audioUpload, dragDropUpload
    allowCustomValue?: boolean; // For autocomplete

    // Masked Input
    mask?: string; 

    // Currency Input
    currencySymbol?: string;
    decimalPlaces?: number;

    // File Uploads
    fileTypes?: string; // e.g., ".pdf,.doc,.png,image/*"
    maxFileSizeMB?: number;

    // Switch/Toggle
    defaultChecked?: boolean;

    // Rating
    numberOfStars?: number; // Or items
    iconType?: 'star' | 'heart' | string; // string for custom icons

    // Layout Specific
    text?: string; // This will become a translation key, For SectionTitle, HelperText
    textKey?: string;
    level?: 1 | 2 | 3 | 4 | 5 | 6; // For SectionTitle (h1-h6)
    displayAsTooltip?: boolean; // For HelperText
    orientation?: 'horizontal' | 'vertical'; // For Divider, Stepper
    columns?: number; // For GridLayout
    tabsConfig?: TabConfig[]; // For TabsLayout
    
    // Conditional / Repeater (Basic placeholders for now)
    conditionSourceFieldId?: string;
    conditionValue?: any;
    maxRepetitions?: number;

    // Captcha
    captchaType?: 'reCaptcha' | 'hCaptcha' | 'simple'; // For Captcha

    // New for MagicalTooltip
    buttonText?: string;
    buttonTextKey?: string;
    tooltipMessage?: string;
    tooltipMessageKey?: string;

    // Other specific configs can be added as needed
    // e.g. for map picker: defaultLat, defaultLng, zoomLevel
  };
}

export interface FormFile extends BaseItem {
  structure: FormField[]; // Represents the form structure
  currentData?: Record<string, any>; // Stores the last entered data for this form
  // Potentially other form-specific metadata
}

// --- User Profile Types ---
export type MoralAlignment = 
  'Lawful Good' | 'Neutral Good' | 'Chaotic Good' |
  'Lawful Neutral' | 'True Neutral' | 'Chaotic Neutral' |
  'Lawful Evil' | 'Neutral Evil' | 'Chaotic Evil' | 
  ''; // Added empty string for default/unselected

export interface UserProfile extends Omit<BaseItem, 'userId'> { // UserProfiles are global, not tied to another user
  // 'name' is inherited from BaseItem and represents "Seu Nome"
  nickname?: string; // Sua Alcunha / Apelido
  avatar?: string; // Base64 string for image
  coverPhoto?: string; // User's banner image
  isAvatarBorderEnabled?: boolean;
  avatarBorderColor?: string; // Hex color for the glowing border effect
  avatarBorderColor2?: string; // Second hex color for gradient
  moralAlignment?: MoralAlignment; // This label will come from translations
  age?: string; // Sua Idade (string to allow "Jovem Adulto")
  gender?: string; // Seu Gênero
  pronouns?: string; // Seus Pronomes
  profession?: string; // Sua Profissão
  bio?: string; // Sobre Mim / Bio (Opcional)
}


export type MainApplicationView = 
  'dashboard' | 
  'tomesSubMenu' | 
  'tomesExplorer' |
  'worldsSubMenu' |
  'worldCreator' |
  'worldViewer' |
  'cartografarioSubMenu' |
  'mapCreator' |
  'mapViewer' |
  'ecossistarioSubMenu' |
  'herbarioSubMenu' |
  'plantCreator' |
  'herbariumCreator' |
  'herbariumViewer' |
  'herbariumDetailViewer' |
  'calendarioSubMenu' |
  'calendarCreator' |
  'calendarViewer' |
  'timeCreator' |
  'timeViewer' |
  'eventCreator' |
  'eventViewer' |
  'chronologicalEventViewer' |
  'biomesSubMenu' |
  'biomeCreator' |
  'biomeViewer' |
  'bestiarioSubMenu' |
  'creatureCreator' |
  'creatureViewer' |
  'creatureViewModal' |
  'boticarioSubMenu' |
  'alquimiarioSubMenu' |
  'relicarioSubMenu' |
  'glossarySubMenu' |
  'glossaryCreator' |
  'glossaryViewer' |
  'culturesSubMenu' |
  'cultureCreator' |
  'cultureViewer' |
  'literarioSubMenu' |
  'obraCreator' |
  'obraViewer' |
  'monetarioSubMenu' |
  'currencyCreator' |
  'currencyViewer' |
  'characterSubMenu' | 
  'characterCreator' | 
  'characterStudio' |
  'rpgSheetsSubMenu' | 
  'rpgSheets' | 
  'interactiveBookSubMenu' | 
  'interactiveBookEditor' | 
  'formsSubMenu' |
  'formCreator' |
  'formLibraryViewer' |
  'formViewer' |
  'cardWeaverStudio' |
  'relationsModule' |
  'interactiveAssistantSubMenu' |
  'diceRoller' |
  'rpgSystem' |
  'userMenuApp' |
  'tutorialPlayer' |
  'userManual' |
  'sidebar' |
  'settingsSubMenu' |
  'dataManagementSubMenu' |
  'dataSheetMenu' |
  'userMenuSubMenu' |
  'userCreator' |
  'userSelector' |
  'conlangSubMenu';

export type SettingsOptionKey = 
  'appearance' | 
  'account' | 
  'dataManagement' | 
  'generateCompleteSheet' | 
  'language' | 
  'interactiveAssistant' |
  // 'userManual' | // Removed as it's now in the main sidebar
  'about';

// --- User Menu Types ---
export type UserMenuOptionKey = 'userCreator' | 'userSelector';

// --- Tutorial Mode Types ---
export interface TutorialStep {
  id: string; // Used as part of the translation key
  titleKey: string; // Key for translated title
  contentKey: string; // Key for translated content
  image?: string; // Optional image for Rina or a screenshot/diagram
  targetElementSelector?: string; // Optional: for highlighting UI elements in future
}

// --- User Manual Types ---
export interface UserManualSection {
  id: string; // e.g., 'dashboard_overview', 'tomes_geogravario' // Used for translation keys
  titleKey: string; 
  contentKey: string; 
}

export interface UserManualCategory {
  id: string; // e.g., 'dashboard', 'tomes_of_creation' // Used for translation keys
  titleKey: string; 
  icon?: string; // Optional: Material icon name string
  sections: UserManualSection[];
}

export type UserManualContent = UserManualCategory[];

// --- Tomes of Creation Intro Screen ---
export enum TomesIntroPhaseType {
  Initial,
  ShowName,
  ShowSlogan,
  FadeOut,
  ShowModuleContent,
}

// --- Character Creation Intro Screen ---
export enum CharacterIntroPhaseType { // For the Soul Forge (Forja das Almas) module
  Initial,
  ShowName,
  ShowSlogan,
  FadeOut,
  ShowModuleContent,
}

// --- RPG Sheets Intro Screen ---
export enum RPGSheetsIntroPhaseType {
  Initial,
  ShowName,
  ShowSlogan,
  FadeOut,
  ShowModuleContent,
}

// --- Interactive Book Intro Screen ---
export enum InteractiveBookIntroPhaseType {
  Initial,
  ShowName,
  ShowSlogan,
  FadeOut,
  ShowModuleContent,
}

// --- Forms Intro Screen ---
export enum FormsIntroPhaseType {
  Initial,
  ShowName,
  ShowSlogan,
  FadeOut,
  ShowModuleContent,
}

// --- RPG System Intro Screen ---
export enum RPGSystemIntroPhaseType {
  Initial,
  ShowName,
  ShowSlogan,
  FadeOut,
  ShowModuleContent,
}

// --- Locales Types ---
export type Translations = Record<string, string>; // Flat structure for now
export type LanguageDisplayNames = Record<string, string>; // Maps lang code to its name in the *current* app language
// LanguageDisplayNames was previously aliased as LanguageDisplayNamesType in some places, ensuring a single definition.

// --- Global Search Types ---
export interface SearchResultItem {
  id: number | string; 
  name: string;
  type: string; // User-facing type name (translated)
  icon?: React.ReactNode;
  navigateTo: MainApplicationView;
  itemId?: number | string; // ID of the item to load in the target view
  itemObject?: any; // The original object, e.g., for TCG card preview
}

// --- Tooltip Types ---
export interface BiomeTooltipProps { // Specific to BiomeViewer's current Tooltip
  isVisible: boolean;
  content: Biome | null;
  position: { x: number; y: number };
  themeStyles: import('@/themes/defaultTheme').ThemeModeStyles;
  translations: Translations;
}

export interface WorldTooltipProps { // Specific for WorldViewer
  isVisible: boolean;
  content: World | null;
  position: { x: number; y: number };
  themeStyles: import('@/themes/defaultTheme').ThemeModeStyles;
  translations: Translations;
}

export interface CultureTooltipProps { // Specific for CultureViewer
  isVisible: boolean;
  content: Culture | null;
  position: { x: number; y: number };
  themeStyles: import('@/themes/defaultTheme').ThemeModeStyles;
  translations: Translations;
}

export interface CreatureTooltipProps { // Specific for CreatureViewer
  isVisible: boolean;
  content: Creature | null;
  position: { x: number; y: number };
  themeStyles: import('@/themes/defaultTheme').ThemeModeStyles;
  translations: Translations;
}


export interface SimpleTooltipProps { // New generic tooltip
  id?: string;
  isVisible: boolean;
  text: string | null;
  position: { x: number; y: number } | null;
  themeStyles: import('@/themes/defaultTheme').ThemeModeStyles;
}

// --- Calendar Types ---
export type CalendarSubMenuOptionKey = 'createCalendar' | 'viewCalendars' | 'timeSettings' | 'createEvent' | 'viewEvents';

// --- Worlds Submenu ---
export type WorldSubMenuOptionKey = 'createWorld' | 'viewWorlds';

// --- Biomes Submenu ---
export type BiomeSubMenuOptionKey = 'createBiome' | 'viewBiomes';

// --- Bestiario Submenu ---
export type BestiarioSubMenuOptionKey = 'addCreature' | 'viewExtant' | 'viewFossils';

// --- Cultures Submenu ---
export type CultureSubMenuOptionKey = 'createCulture' | 'viewCultures';

// --- Cartografario Submenu ---
export type CartografarioSubMenuOptionKey = 'addMap' | 'viewMaps';

// --- Herbario Submenu ---
export type HerbarioSubMenuOptionKey = 'addHerbarium' | 'addPlant' | 'viewHerbaria';

// --- Literario Submenu ---
export type LiterarioSubMenuOptionKey = 'addObra' | 'viewObras';

// --- Monetario Submenu ---
export type MonetarioSubMenuOptionKey = 'addCurrency' | 'viewCurrencies';

// --- Forms Submenu/Viewer Types ---
export type FormSubMenuOptionKey = 'formCreator' | 'formLibraryViewer';
export interface ViewFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: FormFile | null;
  themeStyles: import('@/themes/defaultTheme').ThemeModeStyles; 
  translations: Translations;
  activeUserId?: number | null; 
}

// Map Viewer Modal Props
export interface MapViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  map: MapItem | null;
  themeStyles: import('@/themes/defaultTheme').ThemeModeStyles;
  translations: Translations;
}

// Obra Viewer Modal Props
export interface ObraViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  obra: Obra | null;
  themeStyles: import('@/themes/defaultTheme').ThemeModeStyles;
  translations: Translations;
}

// Creature Viewer Modal Props
export interface CreatureViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  creature: Creature | null;
  themeStyles: import('@/themes/defaultTheme').ThemeModeStyles;
  translations: Translations;
}