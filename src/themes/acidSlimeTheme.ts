// themes/acidSlimeTheme.ts
import { AppTheme, ThemeModeStyles } from '@/themes/defaultTheme';

// Base styles for Acid Slime theme - modern, rounded, bubbly/gooey
const acidButtonBase = "px-4 py-2 rounded-full font-semibold focus:outline-none focus:ring-2 transition-all duration-200 ease-in-out shadow-md hover:shadow-lg";
const acidCardBase = "border-2 rounded-2xl shadow-xl overflow-hidden backdrop-blur-sm"; // More rounded, thicker border

const acidSlimeLightStyles: ThemeModeStyles = {
  bodyBg: "#f0fff0", // Honeydew - very light green
  text: "text-purple-700", // Darker purple for readability
  
  headerClasses: "w-full p-2.5 sticky top-0 z-50 border-b-2 bg-lime-300/80 backdrop-blur-md border-lime-500 text-purple-700 shadow-lg",
  footerClasses: "w-full text-center p-2.5 border-t-2 bg-lime-300/80 backdrop-blur-md border-lime-500 text-xs text-purple-600 shadow-lg",
  
  primaryButtonClasses: `${acidButtonBase} bg-lime-500 hover:bg-lime-400 active:bg-lime-600 text-white border border-lime-600 focus:ring-lime-400 focus:ring-offset-lime-50`,
  secondaryButtonClasses: `${acidButtonBase} bg-purple-500/80 hover:bg-purple-400/90 active:bg-purple-600/90 text-white border border-purple-600 focus:ring-purple-400 focus:ring-offset-lime-50`,
  
  cardClasses: `${acidCardBase} bg-white/70 border-lime-500 shadow-lime-400/30`,
  cardTitleBarClasses: "h-9 px-4 flex items-center justify-between border-b-2 bg-lime-400/90 backdrop-blur-sm border-lime-600 text-purple-800 font-bold",
  cardTitleBarIconColorClass: "text-purple-600",
  
  searchInputClasses: "block w-full pl-10 pr-3 py-2.5 border-2 rounded-full leading-5 bg-white/90 border-lime-500 text-purple-700 placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500 sm:text-sm shadow-inner",
  searchInputFocusRingOffset: "focus:ring-offset-white",
  searchIconColorClass: 'text-purple-500/80',
  
  welcomeGradientClasses: "bg-clip-text text-transparent bg-gradient-to-r from-lime-500 via-green-500 to-purple-500",
  dashboardSectionClasses: `w-full p-5 rounded-xl border-2 ${acidCardBase} bg-lime-100/70 border-purple-400 shadow-purple-300/30`,
  dashboardSectionHeaderTextClasses: "text-xl sm:text-2xl font-bold text-lime-600",
  dashboardSectionParagraphClasses: "text-sm mt-1.5 text-purple-600/90",
  
  scrollbar: {
    track: "#dcfce7", // Very light green (green-100)
    thumb: "#84cc16", // Lime-500
    thumbHover: "#a3e635", // Lime-400
    corner: "#dcfce7",
  },
  tcgDefaultCard: {
    bg: 'bg-lime-100/80', // Light lime, like dashboard sections
    border: 'border-lime-500',
    text: 'text-purple-700',
    nameText: 'text-lime-700 font-bold',
    typeLineBg: 'bg-lime-400/90', // Similar to title bar
    typeLineText: 'text-purple-800 font-semibold',
    effectBoxBg: 'bg-white/60 backdrop-blur-sm',
    effectBoxBorder: 'border-purple-400/70',
    effectBoxText: 'text-purple-700',
    artPlaceholderBg: 'bg-lime-50/70', // Even lighter lime
    artPlaceholderText: 'text-purple-500',
    artPlaceholderIcon: 'text-lime-600',
  },
};

const acidSlimeDarkStyles: ThemeModeStyles = {
  bodyBg: "#1a001a", // Very dark purple, almost black
  text: "text-lime-300", // Bright lime green for text
  
  headerClasses: "w-full p-2.5 sticky top-0 z-50 border-b-2 bg-purple-900/70 backdrop-blur-md border-purple-700 text-lime-300 shadow-lg shadow-lime-500/20",
  footerClasses: "w-full text-center p-2.5 border-t-2 bg-purple-900/70 backdrop-blur-md border-purple-700 text-xs text-lime-400 shadow-lg shadow-lime-500/20",
  
  primaryButtonClasses: `${acidButtonBase} bg-lime-500 hover:bg-lime-400 active:bg-lime-600 text-purple-900 border border-lime-300 focus:ring-lime-300 focus:ring-offset-purple-900 shadow-lime-400/50 hover:shadow-lime-300/70`,
  secondaryButtonClasses: `${acidButtonBase} bg-purple-600/80 hover:bg-purple-500/90 active:bg-purple-700/90 text-lime-200 border border-purple-400 focus:ring-purple-300 focus:ring-offset-purple-900 shadow-purple-500/50 hover:shadow-purple-400/70`,
  
  cardClasses: `${acidCardBase} bg-purple-900/75 border-lime-500 shadow-lime-500/40`,
  cardTitleBarClasses: "h-9 px-4 flex items-center justify-between border-b-2 bg-lime-600/80 backdrop-blur-sm border-lime-400 text-lime-200 font-bold",
  cardTitleBarIconColorClass: "text-purple-700",
  
  searchInputClasses: "block w-full pl-10 pr-3 py-2.5 border-2 rounded-full leading-5 bg-purple-800/90 border-lime-500 text-lime-200 placeholder-lime-500/70 focus:outline-none focus:ring-2 focus:ring-lime-400 focus:border-lime-400 sm:text-sm shadow-inner",
  searchInputFocusRingOffset: "focus:ring-offset-purple-900",
  searchIconColorClass: 'text-lime-400/80',
  
  welcomeGradientClasses: "bg-clip-text text-transparent bg-gradient-to-r from-lime-400 via-green-400 to-purple-400",
  dashboardSectionClasses: `w-full p-5 rounded-xl border-2 ${acidCardBase} bg-purple-800/80 border-lime-600 shadow-lime-600/30`,
  dashboardSectionHeaderTextClasses: "text-xl sm:text-2xl font-bold text-lime-400",
  dashboardSectionParagraphClasses: "text-sm mt-1.5 text-lime-300/90",
  
  scrollbar: {
    track: "#2e102e", // Dark purple
    thumb: "#65a30d", // Lime-600
    thumbHover: "#84cc16", // Lime-500
    corner: "#2e102e",
  },
  tcgDefaultCard: {
    bg: 'bg-purple-800/90', // Dark purple, like dashboard sections
    border: 'border-lime-500',
    text: 'text-lime-200',
    nameText: 'text-lime-400 font-bold',
    typeLineBg: 'bg-lime-600/80', // Similar to title bar
    typeLineText: 'text-purple-900 font-semibold',
    effectBoxBg: 'bg-black/50 backdrop-blur-sm',
    effectBoxBorder: 'border-lime-700/70',
    effectBoxText: 'text-lime-300',
    artPlaceholderBg: 'bg-purple-900/80', // Darker purple
    artPlaceholderText: 'text-lime-500',
    artPlaceholderIcon: 'text-lime-400',
  },
};

export const acidSlimeTheme: AppTheme = {
  name: "Acid Slime",
  common: {
    // Acid Slime theme specific base classes if any (e.g. unique font if loaded)
    // For now, relying on ThemeModeStyles for distinct looks.
  },
  light: acidSlimeLightStyles,
  dark: acidSlimeDarkStyles,
};
