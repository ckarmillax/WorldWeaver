// themes/vampireTheme.ts
import { AppTheme, ThemeModeStyles } from '@/themes/defaultTheme';

// Base styles for Vampire theme - more modern, Aero-like
const vampireButtonBase = "px-4 py-2 rounded-md font-medium focus:outline-none focus:ring-2 transition-all duration-150 ease-in-out shadow-sm hover:shadow-md";
const vampireCardBase = "border rounded-lg shadow-xl overflow-hidden backdrop-blur-md"; // backdrop-blur added here

const vampireThemeDarkStyles: ThemeModeStyles = {
  bodyBg: "#0f0f0f", // Very dark grey, near black
  text: "text-gray-300",
  headerClasses: "w-full p-2.5 sticky top-0 z-50 border-b bg-black/70 backdrop-blur-sm border-red-800/50 text-gray-200 shadow-lg",
  footerClasses: "w-full text-center p-2.5 border-t bg-black/70 backdrop-blur-sm border-red-800/50 text-xs text-gray-400 shadow-lg",
  primaryButtonClasses: `${vampireButtonBase} bg-red-700 hover:bg-red-600 active:bg-red-800 text-white border border-red-500/70 focus:ring-red-500 focus:ring-offset-black/50`,
  secondaryButtonClasses: `${vampireButtonBase} bg-gray-700/80 hover:bg-gray-600/90 active:bg-gray-800/90 text-gray-200 border border-gray-500/70 focus:ring-gray-400 focus:ring-offset-black/50`,
  cardClasses: `${vampireCardBase} bg-gray-900/75 border-red-700/60 shadow-red-900/30`,
  cardTitleBarClasses: "h-9 px-3 flex items-center justify-between border-b bg-red-800/80 backdrop-blur-sm border-red-600/70 text-gray-100",
  cardTitleBarIconColorClass: "text-red-300",
  searchInputClasses: "block w-full pl-9 pr-3 py-2 border rounded-md leading-5 bg-gray-800/90 border-red-600/70 text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 sm:text-sm shadow-inner",
  searchInputFocusRingOffset: "focus:ring-offset-gray-900", // The input's own bg
  searchIconColorClass: 'text-red-300/80',
  welcomeGradientClasses: "bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-red-300",
  dashboardSectionClasses: `w-full p-5 rounded-lg border ${vampireCardBase} bg-gray-800/80 border-red-700/50 shadow-red-800/20`, // Use cardbase for consistency
  dashboardSectionHeaderTextClasses: "text-xl sm:text-2xl font-semibold text-red-400",
  dashboardSectionParagraphClasses: "text-sm mt-1.5 text-gray-300/90",
  scrollbar: {
    track: "#2a0000", // Dark red
    thumb: "#8B0000", // Blood red
    thumbHover: "#B22222", // Brighter blood red (firebrick)
    corner: "#1c0000", 
  },
  tcgDefaultCard: {
    bg: 'bg-gray-800/90', // Consistent with search input
    border: 'border-red-700/70', // Consistent with card borders
    text: 'text-gray-200',
    nameText: 'text-red-400 font-bold',
    typeLineBg: 'bg-red-800/70 backdrop-blur-sm', // Similar to title bar
    typeLineText: 'text-gray-100 font-semibold',
    effectBoxBg: 'bg-black/50 backdrop-blur-sm',
    effectBoxBorder: 'border-red-600/50',
    effectBoxText: 'text-gray-300',
    artPlaceholderBg: 'bg-gray-900/80', // Slightly darker than card bg
    artPlaceholderText: 'text-gray-400',
    artPlaceholderIcon: 'text-red-500', // Primary accent
  },
};

const vampireThemeLightStyles: ThemeModeStyles = { // "Light" is more like "Smoky Ash"
  bodyBg: "#1a1a1a", // Dark neutral grey
  text: "text-neutral-300",
  headerClasses: "w-full p-2.5 sticky top-0 z-50 border-b bg-neutral-800/70 backdrop-blur-sm border-neutral-600/50 text-neutral-200 shadow-lg",
  footerClasses: "w-full text-center p-2.5 border-t bg-neutral-800/70 backdrop-blur-sm border-neutral-600/50 text-xs text-neutral-400 shadow-lg",
  primaryButtonClasses: `${vampireButtonBase} bg-red-700/90 hover:bg-red-600 active:bg-red-800 text-white border border-red-500/70 focus:ring-red-500 focus:ring-offset-neutral-800/50`,
  secondaryButtonClasses: `${vampireButtonBase} bg-neutral-700/80 hover:bg-neutral-600/90 active:bg-neutral-800/90 text-neutral-200 border border-neutral-500/70 focus:ring-neutral-400 focus:ring-offset-neutral-800/50`,
  cardClasses: `${vampireCardBase} bg-neutral-800/75 border-red-600/60 shadow-red-900/25`, // Slightly less intense shadow
  cardTitleBarClasses: "h-9 px-3 flex items-center justify-between border-b bg-red-700/80 backdrop-blur-sm border-red-500/70 text-neutral-100",
  cardTitleBarIconColorClass: "text-red-300",
  searchInputClasses: "block w-full pl-9 pr-3 py-2 border rounded-md leading-5 bg-neutral-700/90 border-red-500/70 text-neutral-200 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 sm:text-sm shadow-inner",
  searchInputFocusRingOffset: "focus:ring-offset-neutral-700",
  searchIconColorClass: 'text-neutral-300/80',
  welcomeGradientClasses: "bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-red-400",
  dashboardSectionClasses: `w-full p-5 rounded-lg border ${vampireCardBase} bg-neutral-700/80 border-red-600/50 shadow-red-800/15`,
  dashboardSectionHeaderTextClasses: "text-xl sm:text-2xl font-semibold text-red-500",
  dashboardSectionParagraphClasses: "text-sm mt-1.5 text-neutral-300/90",
  scrollbar: {
    track: "#333333", // Dark grey
    thumb: "#8B0000", // Blood red
    thumbHover: "#A52A2A", // Brownish red
    corner: "#202020",
  },
  tcgDefaultCard: { // Smoky Ash version
    bg: 'bg-neutral-700/90',
    border: 'border-red-600/70',
    text: 'text-neutral-200',
    nameText: 'text-red-400 font-bold',
    typeLineBg: 'bg-red-700/70 backdrop-blur-sm',
    typeLineText: 'text-neutral-100 font-semibold',
    effectBoxBg: 'bg-black/50 backdrop-blur-sm',
    effectBoxBorder: 'border-red-500/50',
    effectBoxText: 'text-neutral-300',
    artPlaceholderBg: 'bg-neutral-800/80',
    artPlaceholderText: 'text-neutral-400',
    artPlaceholderIcon: 'text-red-500',
  },
};


export const vampireTheme: AppTheme = {
  name: "Vampire Glass",
  common: {
    // Vampire theme does not use the retro common bases.
    // Specific base classes could be defined here if they are truly common
    // across vampire light/dark and don't fit into ThemeModeStyles.
  },
  light: vampireThemeLightStyles,
  dark: vampireThemeDarkStyles,
};
