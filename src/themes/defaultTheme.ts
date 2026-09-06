// themes/defaultTheme.ts

export interface ThemeScrollbarStyles {
  track: string;
  thumb: string;
  thumbHover: string;
  corner: string;
}

export interface TCGDefaultCardStyles {
  bg: string; 
  border: string;
  text: string; 
  nameText?: string;
  typeLineBg: string;
  typeLineText: string;
  effectBoxBg: string;
  effectBoxBorder: string;
  effectBoxText: string;
  artPlaceholderBg: string;
  artPlaceholderText: string;
  artPlaceholderIcon: string;
}

export interface ThemeModeStyles {
  // Global
  bodyBg: string; 
  text: string; 
  
  // Header & Footer
  headerClasses: string;
  footerClasses: string;

  // Buttons
  primaryButtonClasses: string;
  secondaryButtonClasses: string;

  // Cards (Windows)
  cardClasses: string; 
  cardTitleBarClasses: string;
  cardTitleBarIconColorClass: string; 
  
  // Search Input
  searchInputClasses: string;
  searchInputFocusRingOffset: string; // Used for focus:ring-offset-{color}
  searchIconColorClass: string; // New: For the magnifying glass icon

  // Specific Sections / Elements
  welcomeGradientClasses: string;
  dashboardSectionClasses: string; 
  dashboardSectionHeaderTextClasses: string; 
  dashboardSectionParagraphClasses: string;

  // Scrollbar
  scrollbar: ThemeScrollbarStyles;

  // TCG Default Card Styles
  tcgDefaultCard: TCGDefaultCardStyles;
}

export interface AppTheme {
  name: string;
  common: {
    // Common base classes that DON'T change with light/dark mode for this specific theme
    // For defaultTheme, these are retro-specific. Other themes might not use these.
    buttonBase?: string; 
    cardBase?: string;
  };
  light: ThemeModeStyles;
  dark: ThemeModeStyles;
}

const commonButtonBase = "px-3 py-1.5 rounded-sm font-medium focus:outline-none focus:ring-1 focus:ring-black transition-all duration-150 ease-in-out border border-black shadow-[2px_2px_0px_0px_black] hover:shadow-[1px_1px_0px_0px_black] active:shadow-[0px_0px_0px_0px_black] active:translate-x-[1px] active:translate-y-[1px] transform";
const commonCardBase = "border border-black rounded-md shadow-[5px_5px_0px_0px_black] overflow-hidden";

export const defaultTheme: AppTheme = {
  name: "Retro Default",
  common: {
    buttonBase: commonButtonBase,
    cardBase: commonCardBase,
  },
  light: {
    bodyBg: "#c7e8f8",
    text: "text-black",
    headerClasses: `w-full p-2.5 sticky top-0 z-50 shadow-[0px_2px_0px_0px_black] border-b border-black bg-[#fdf6e4] text-black`,
    footerClasses: `w-full text-center p-2.5 border-t border-black text-xs bg-[#fdf6e4] text-black shadow-[0px_-2px_0px_0px_black]`,
    primaryButtonClasses: `${commonButtonBase} bg-[#ff69b4] hover:bg-[#f055a4] active:bg-[#e04594] text-white focus:ring-offset-[#fdf6e4]`,
    secondaryButtonClasses: `${commonButtonBase} bg-[#fdf6e4] hover:bg-[#f0eade] active:bg-[#e0dacc] text-black focus:ring-offset-[#fdf6e4]`,
    cardClasses: `${commonCardBase} bg-[#fdf6e4]`,
    cardTitleBarClasses: `h-8 px-3 flex items-center justify-between border-b border-black bg-[#ff8c00] text-black`,
    cardTitleBarIconColorClass: "text-black/70",
    searchInputClasses: `block w-full pl-8 pr-3 py-1.5 border border-black rounded-sm leading-5 sm:text-sm bg-[#ffd700] text-black placeholder-black/60 focus:outline-none focus:ring-1 focus:ring-black shadow-[1px_1px_0px_0px_black] transition-colors duration-150`,
    searchInputFocusRingOffset: "focus:ring-offset-[#fdf6e4]",
    searchIconColorClass: 'text-black/70',
    welcomeGradientClasses: "bg-clip-text text-transparent bg-gradient-to-r from-[#ff8c00] to-[#ff69b4]",
    dashboardSectionClasses: "w-full p-4 rounded-md border border-black shadow-[2px_2px_0px_0px_black] bg-[#f0eade]",
    dashboardSectionHeaderTextClasses: "text-lg sm:text-xl font-semibold text-[#ff69b4]",
    dashboardSectionParagraphClasses: "text-sm mt-1 text-black/80",
    scrollbar: {
      track: "#fdf6e4",
      thumb: "#ff69b4",
      thumbHover: "#db2777",
      corner: "#fdf6e4",
    },
    tcgDefaultCard: {
      bg: 'bg-[#f0eade]', // Light cream, similar to dashboard sections
      border: 'border-black',
      text: 'text-black',
      nameText: 'text-black font-bold',
      typeLineBg: 'bg-[#ffd700]', // Gold/Yellow like search input
      typeLineText: 'text-black font-semibold',
      effectBoxBg: 'bg-white/70 backdrop-blur-sm',
      effectBoxBorder: 'border-black/50',
      effectBoxText: 'text-black',
      artPlaceholderBg: 'bg-[#fdf6e4]', // Header/Footer like bg
      artPlaceholderText: 'text-black/70',
      artPlaceholderIcon: 'text-[#ff8c00]', // Title bar like color
    },
  },
  dark: {
    bodyBg: "#A04800", // Darker Orange
    text: "text-f0f0f0",
    headerClasses: `w-full p-2.5 sticky top-0 z-50 shadow-[0px_2px_0px_0px_black] border-b border-black bg-[#4c1d95] text-gray-100`, 
    footerClasses: `w-full text-center p-2.5 border-t border-black text-xs bg-[#4c1d95] text-gray-100 shadow-[0px_-2px_0px_0px_black]`, 
    primaryButtonClasses: `${commonButtonBase} bg-gray-200 hover:bg-gray-300 active:bg-gray-400 text-black focus:ring-offset-[#A04800]`,
    secondaryButtonClasses: `${commonButtonBase} bg-[#6d28d9] hover:bg-[#5b21b6] active:bg-[#4c1d95] text-gray-100 focus:ring-offset-[#A04800]`, 
    cardClasses: `${commonCardBase} bg-[#4c1d95]`, 
    cardTitleBarClasses: `h-8 px-3 flex items-center justify-between border-b border-black bg-[#D2691E] text-black`,
    cardTitleBarIconColorClass: "text-black/70",
    searchInputClasses: `block w-full pl-8 pr-3 py-1.5 border border-black rounded-sm leading-5 sm:text-sm bg-[#6d28d9] text-gray-100 placeholder-gray-300/70 focus:outline-none focus:ring-1 focus:ring-black shadow-[1px_1px_0px_0px_black] transition-colors duration-150`,
    searchInputFocusRingOffset: "focus:ring-offset-[#A04800]", 
    searchIconColorClass: 'text-gray-200/70',
    welcomeGradientClasses: "bg-clip-text text-transparent bg-gradient-to-r from-[#D2691E] to-gray-200",
    dashboardSectionClasses: "w-full p-4 rounded-md border border-black shadow-[2px_2px_0px_0px_black] bg-[#5b21b6]", 
    dashboardSectionHeaderTextClasses: "text-lg sm:text-xl font-semibold text-gray-100",
    dashboardSectionParagraphClasses: "text-sm mt-1 text-gray-200", 
    scrollbar: {
      track: "#A04800",
      thumb: "#d1d5db",
      thumbHover: "#9ca3af",
      corner: "#A04800",
    },
    tcgDefaultCard: {
      bg: 'bg-[#5b21b6]', // Dark purple, similar to dashboard sections
      border: 'border-black',
      text: 'text-gray-100',
      nameText: 'text-gray-100 font-bold',
      typeLineBg: 'bg-[#D2691E]', // Title bar like color
      typeLineText: 'text-black font-semibold',
      effectBoxBg: 'bg-black/50 backdrop-blur-sm',
      effectBoxBorder: 'border-black/70',
      effectBoxText: 'text-gray-200',
      artPlaceholderBg: 'bg-[#4c1d95]', // Card bg like color
      artPlaceholderText: 'text-gray-300/70',
      artPlaceholderIcon: 'text-gray-200', // Welcome gradient like color
    },
  },
};
