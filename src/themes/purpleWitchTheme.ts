// themes/purpleWitchTheme.ts
import { AppTheme, ThemeModeStyles } from '@/themes/defaultTheme';

// Base styles for Purple Witch theme - elegant, mystical
const witchButtonBase = "px-4 py-2 rounded-lg font-medium focus:outline-none focus:ring-2 transition-all duration-200 ease-in-out shadow-md hover:shadow-lg";
const witchCardBase = "border border-purple-400/50 rounded-xl shadow-2xl overflow-hidden backdrop-blur-md";

const purpleWitchLightStyles: ThemeModeStyles = { // "Twilight Bloom"
  bodyBg: "#f3e8ff", // Lavender blush (purple-50)
  text: "text-purple-800", // Deep purple for readability
  
  headerClasses: "w-full p-2.5 sticky top-0 z-50 border-b bg-purple-200/70 backdrop-blur-lg border-purple-400/60 text-purple-800 shadow-lg shadow-purple-300/30",
  footerClasses: "w-full text-center p-2.5 border-t bg-purple-200/70 backdrop-blur-lg border-purple-400/60 text-xs text-purple-700 shadow-inner",
  
  primaryButtonClasses: `${witchButtonBase} bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white border border-purple-700/80 focus:ring-purple-500 focus:ring-offset-purple-100`,
  secondaryButtonClasses: `${witchButtonBase} bg-purple-300/80 hover:bg-purple-400/90 active:bg-purple-500/90 text-purple-900 border border-purple-500/70 focus:ring-purple-600 focus:ring-offset-purple-100`,
  
  cardClasses: `${witchCardBase} bg-white/75 border-purple-500/70 shadow-purple-400/40`,
  cardTitleBarClasses: "h-9 px-4 flex items-center justify-between border-b bg-purple-400/80 backdrop-blur-md border-purple-500/80 text-white font-semibold",
  cardTitleBarIconColorClass: "text-purple-100",
  
  searchInputClasses: "block w-full pl-10 pr-3 py-2.5 border rounded-lg leading-5 bg-white/90 border-purple-500/90 text-purple-800 placeholder-purple-500/80 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-purple-600 sm:text-sm shadow-sm",
  searchInputFocusRingOffset: "focus:ring-offset-white",
  searchIconColorClass: 'text-purple-600/80',
  
  welcomeGradientClasses: "bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-500",
  dashboardSectionClasses: `w-full p-5 rounded-lg border ${witchCardBase} bg-purple-100/70 border-purple-400/60 shadow-purple-300/50`,
  dashboardSectionHeaderTextClasses: "text-xl sm:text-2xl font-semibold text-purple-700",
  dashboardSectionParagraphClasses: "text-sm mt-1.5 text-purple-600/90",
  
  scrollbar: {
    track: "#e9d5ff", // Light lavender (purple-200)
    thumb: "#a855f7", // Purple-500
    thumbHover: "#9333ea", // Purple-600
    corner: "#e9d5ff",
  },
  tcgDefaultCard: {
    bg: 'bg-purple-100/80', // Light purple, like dashboard sections
    border: 'border-purple-400/70',
    text: 'text-purple-800',
    nameText: 'text-purple-700 font-bold',
    typeLineBg: 'bg-purple-400/80', // Similar to title bar
    typeLineText: 'text-white font-semibold',
    effectBoxBg: 'bg-white/70 backdrop-blur-sm',
    effectBoxBorder: 'border-purple-300/70',
    effectBoxText: 'text-purple-800',
    artPlaceholderBg: 'bg-purple-50/70', // Even lighter purple
    artPlaceholderText: 'text-purple-600',
    artPlaceholderIcon: 'text-purple-500',
  },
};

const purpleWitchDarkStyles: ThemeModeStyles = { // "Midnight Grimoire"
  bodyBg: "#1e102f", // Deep dark indigo/purple
  text: "text-purple-200", // Lighter purple for text
  
  headerClasses: "w-full p-2.5 sticky top-0 z-50 border-b bg-indigo-950/70 backdrop-blur-lg border-purple-700/50 text-purple-200 shadow-xl shadow-purple-500/15",
  footerClasses: "w-full text-center p-2.5 border-t bg-indigo-950/70 backdrop-blur-lg border-purple-700/50 text-xs text-purple-300 shadow-inner",
  
  primaryButtonClasses: `${witchButtonBase} bg-purple-500 hover:bg-purple-400 active:bg-purple-600 text-white border border-purple-300/70 focus:ring-purple-400 focus:ring-offset-indigo-950 shadow-purple-400/40 hover:shadow-purple-300/60`,
  secondaryButtonClasses: `${witchButtonBase} bg-indigo-700/80 hover:bg-indigo-600/90 active:bg-indigo-800/90 text-purple-100 border border-indigo-500/70 focus:ring-indigo-400 focus:ring-offset-indigo-950 shadow-indigo-500/40 hover:shadow-indigo-400/60`,
  
  cardClasses: `${witchCardBase} bg-indigo-900/75 border-purple-600/70 shadow-purple-600/35`,
  cardTitleBarClasses: "h-9 px-4 flex items-center justify-between border-b bg-purple-700/80 backdrop-blur-md border-purple-500/70 text-purple-100 font-semibold",
  cardTitleBarIconColorClass: "text-purple-300",
  
  searchInputClasses: "block w-full pl-10 pr-3 py-2.5 border rounded-lg leading-5 bg-indigo-800/90 border-purple-500/80 text-purple-100 placeholder-purple-300/70 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 sm:text-sm shadow-sm",
  searchInputFocusRingOffset: "focus:ring-offset-indigo-900",
  searchIconColorClass: 'text-purple-300/80',
  
  welcomeGradientClasses: "bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400",
  dashboardSectionClasses: `w-full p-5 rounded-lg border ${witchCardBase} bg-indigo-800/80 border-purple-600/60 shadow-purple-500/30`,
  dashboardSectionHeaderTextClasses: "text-xl sm:text-2xl font-semibold text-purple-300",
  dashboardSectionParagraphClasses: "text-sm mt-1.5 text-purple-200/90",
  
  scrollbar: {
    track: "#2a1a3e", // Darker indigo/purple
    thumb: "#7e22ce", // Purple-600
    thumbHover: "#9333ea", // Purple-500
    corner: "#2a1a3e",
  },
  tcgDefaultCard: {
    bg: 'bg-indigo-800/90', // Dark indigo, like dashboard sections
    border: 'border-purple-600/80',
    text: 'text-purple-100',
    nameText: 'text-purple-300 font-bold',
    typeLineBg: 'bg-purple-700/80', // Similar to title bar
    typeLineText: 'text-purple-100 font-semibold',
    effectBoxBg: 'bg-black/50 backdrop-blur-sm',
    effectBoxBorder: 'border-purple-500/60',
    effectBoxText: 'text-purple-200',
    artPlaceholderBg: 'bg-indigo-900/80', // Darker indigo
    artPlaceholderText: 'text-purple-300',
    artPlaceholderIcon: 'text-purple-400',
  },
};

export const purpleWitchTheme: AppTheme = {
  name: "Purple Witch",
  common: {
    // Purple Witch theme specific base classes if any
  },
  light: purpleWitchLightStyles,
  dark: purpleWitchDarkStyles,
};
