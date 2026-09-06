// themes/kawaiiDreamsTheme.ts
import { AppTheme, ThemeModeStyles } from '@/themes/defaultTheme';

// --- Color Palette (Pastel Dreams) ---
const pastelPink = '#FFD1DC'; // Light Pink
const hoverPink = '#FFB6C1'; // Lighter Hot Pink for hover
const activePink = '#FFACCB'; 
const borderPink = '#FF85A2'; // Slightly stronger pink for dotted borders
const darkerPastelPinkText = '#D16082'; // For more evident text in light mode

const pastelLavender = '#E6E6FA';
const pastelBlue = '#B0E0E6'; // Powder Blue
const pastelCream = '#FFFACD'; // LemonChiffon (light bg)
const pastelLinen = '#FAF0E6'; // Linen (header bg light)

const textLightMode = '#77567A'; // Muted Dark Purple (for light backgrounds)
const textDarkMode = '#FFE4E1';  // MistyRose (light text for dark backgrounds)

const darkBg = '#2C2A4A'; // Deep Indigo/Purple
const darkHeaderBg = '#3B3768'; // Slightly lighter than darkBg

// New darker gradient colors for light mode welcome text
const gradientPastelPinkLightDarker = '#FFB6C1'; 
const gradientPastelLavenderLightDarker = '#DCD0FF';
const gradientPastelBlueLightDarker = '#A0D2DB';


// --- Base Styles ---
const kawaiiButtonBase = "font-medium focus:outline-none transition-all duration-200 ease-in-out";
// Specific active effect for header icons "explosion"
const kawaiiHeaderIconActiveEffect = "active:scale-110 active:shadow-[0_0_0_2px_#FFD1DC,_0_0_0_4px_#B0E0E6,_0_0_0_6px_#E6E6FA]";

const kawaiiCardBase = "border rounded-2xl shadow-lg overflow-hidden backdrop-blur-sm";

// --- Light Mode: "Pastel Daydream" ---
const kawaiiDreamsLightStyles: ThemeModeStyles = {
  bodyBg: pastelCream,
  text: textLightMode,

  headerClasses: `w-full p-2.5 sticky top-0 z-50 border-b bg-[${pastelLinen}]/80 backdrop-blur-md border-[${borderPink}] text-[${textLightMode}] shadow-md`,
  footerClasses: `w-full text-center p-2.5 border-t bg-[${pastelLinen}]/80 backdrop-blur-md border-[${borderPink}] text-xs text-[${textLightMode}] shadow-inner`,

  primaryButtonClasses: `${kawaiiButtonBase} px-4 py-2 rounded-lg bg-[${pastelBlue}] hover:bg-[#A0D2DB] active:bg-[#90C8D1] text-white border border-[#89BFC8] focus:ring-2 focus:ring-[#A0D2DB] focus:ring-offset-[${pastelCream}] shadow-md hover:shadow-lg`,
  
  // Header buttons: round, dotted border, pink hover
  secondaryButtonClasses: `${kawaiiButtonBase} p-2.5 rounded-full border-2 border-dotted border-[${borderPink}] text-[${textLightMode}] bg-transparent hover:bg-[${hoverPink}] hover:text-white ${kawaiiHeaderIconActiveEffect} focus:ring-1 focus:ring-[${borderPink}] focus:ring-offset-1 focus:ring-offset-[${pastelLinen}]`,
  
  cardClasses: `${kawaiiCardBase} bg-white/70 border-[${pastelBlue}] shadow-[${pastelBlue}]/30`,
  cardTitleBarClasses: `h-9 px-3 flex items-center justify-between border-b bg-[${pastelPink}]/90 backdrop-blur-sm border-[${activePink}] text-[${textLightMode}] font-semibold`,
  cardTitleBarIconColorClass: `text-[${textLightMode}]/90`,

  searchInputClasses: `block w-full pl-9 pr-3 py-2 border-2 rounded-full leading-5 bg-white/95 border-[${pastelBlue}] text-[${textLightMode}] placeholder-[${textLightMode}]/60 focus:outline-none focus:ring-1 focus:ring-[${pastelPink}] focus:border-[${pastelPink}] sm:text-sm shadow-inner`,
  searchInputFocusRingOffset: `focus:ring-offset-[${pastelCream}]`,
  searchIconColorClass: 'text-purple-800/80',

  welcomeGradientClasses: `bg-clip-text text-transparent bg-gradient-to-r from-[${gradientPastelPinkLightDarker}] via-[${gradientPastelLavenderLightDarker}] to-[${gradientPastelBlueLightDarker}]`,
  dashboardSectionClasses: `w-full p-5 rounded-xl border-2 ${kawaiiCardBase} bg-[${pastelLinen}]/70 border-[${pastelLavender}] shadow-[${pastelLavender}]/30`,
  dashboardSectionHeaderTextClasses: `text-xl sm:text-2xl font-semibold text-[${darkerPastelPinkText}]`,
  dashboardSectionParagraphClasses: `text-sm mt-1.5 text-[${textLightMode}]/90`,

  scrollbar: {
    track: pastelLinen,
    thumb: pastelPink,
    thumbHover: hoverPink,
    corner: pastelLinen,
  },
  tcgDefaultCard: {
    bg: `bg-[${pastelLinen}]/80`,
    border: `border-[${pastelPink}]`,
    text: `text-[${textLightMode}]`,
    nameText: `text-[${darkerPastelPinkText}] font-bold`,
    typeLineBg: `bg-[${pastelBlue}]/80`,
    typeLineText: `text-white font-semibold`,
    effectBoxBg: `bg-white/60 backdrop-blur-sm`,
    effectBoxBorder: `border-[${pastelLavender}]/80`,
    effectBoxText: `text-[${textLightMode}]`,
    artPlaceholderBg: `bg-[${pastelCream}]/70`,
    artPlaceholderText: `text-[${textLightMode}]/80`,
    artPlaceholderIcon: `text-[${pastelPink}]`,
  },
};

// --- Dark Mode: "Twinkling Night" ---
const kawaiiDreamsDarkStyles: ThemeModeStyles = {
  bodyBg: darkBg,
  text: textDarkMode,

  headerClasses: `w-full p-2.5 sticky top-0 z-50 border-b bg-[${darkHeaderBg}]/80 backdrop-blur-md border-[${pastelPink}]/70 text-[${textDarkMode}] shadow-lg shadow-black/30`,
  footerClasses: `w-full text-center p-2.5 border-t bg-[${darkHeaderBg}]/80 backdrop-blur-md border-[${pastelPink}]/70 text-xs text-[${textDarkMode}]/80 shadow-inner`,

  primaryButtonClasses: `${kawaiiButtonBase} px-4 py-2 rounded-lg bg-[${pastelPink}] hover:bg-[${hoverPink}] active:bg-[${activePink}] text-[${darkBg}] border border-[${borderPink}] focus:ring-2 focus:ring-[${hoverPink}] focus:ring-offset-[${darkBg}] shadow-md hover:shadow-lg`,
  
  secondaryButtonClasses: `${kawaiiButtonBase} p-2.5 rounded-full border-2 border-dotted border-[${pastelCream}]/70 text-[${textDarkMode}] bg-transparent hover:bg-[${pastelPink}] hover:text-[${darkBg}] ${kawaiiHeaderIconActiveEffect} focus:ring-1 focus:ring-[${pastelCream}]/70 focus:ring-offset-1 focus:ring-offset-[${darkHeaderBg}]`,
  
  cardClasses: `${kawaiiCardBase} bg-[${darkHeaderBg}]/75 border-[${pastelPink}]/60 shadow-[${pastelPink}]/20`,
  cardTitleBarClasses: `h-9 px-3 flex items-center justify-between border-b bg-[${pastelPink}]/90 backdrop-blur-sm border-[${activePink}] text-[${darkBg}] font-semibold`,
  cardTitleBarIconColorClass: `text-[${darkBg}]/90`,

  searchInputClasses: `block w-full pl-9 pr-3 py-2 border-2 rounded-full leading-5 bg-[${darkHeaderBg}]/95 border-[${pastelPink}]/70 text-[${textDarkMode}] placeholder-[${textDarkMode}]/60 focus:outline-none focus:ring-1 focus:ring-[${pastelPink}] focus:border-[${pastelPink}] sm:text-sm shadow-inner`,
  searchInputFocusRingOffset: `focus:ring-offset-[${darkBg}]`,
  searchIconColorClass: 'text-pink-200/80',
  
  welcomeGradientClasses: `bg-clip-text text-transparent bg-gradient-to-r from-[${pastelPink}] via-[${pastelLavender}] to-[${pastelBlue}] brightness-110`,
  dashboardSectionClasses: `w-full p-5 rounded-xl border-2 ${kawaiiCardBase} bg-[${darkHeaderBg}]/70 border-[${pastelLavender}]/60 shadow-[${pastelLavender}]/25`,
  dashboardSectionHeaderTextClasses: `text-xl sm:text-2xl font-semibold text-[${pastelPink}] brightness-110`,
  dashboardSectionParagraphClasses: `text-sm mt-1.5 text-[${textDarkMode}]/90`,
  
  scrollbar: {
    track: darkHeaderBg,
    thumb: pastelPink,
    thumbHover: hoverPink,
    corner: darkHeaderBg,
  },
  tcgDefaultCard: {
    bg: `bg-[${darkHeaderBg}]/80`,
    border: `border-[${pastelLavender}]/70`,
    text: `text-[${textDarkMode}]`,
    nameText: `text-[${pastelPink}] font-bold brightness-110`,
    typeLineBg: `bg-[${pastelPink}]/80`,
    typeLineText: `text-[${darkBg}] font-semibold`,
    effectBoxBg: `bg-black/50 backdrop-blur-sm`,
    effectBoxBorder: `border-[${pastelBlue}]/60`,
    effectBoxText: `text-[${textDarkMode}]`,
    artPlaceholderBg: `bg-[${darkBg}]/90`,
    artPlaceholderText: `text-[${textDarkMode}]/70`,
    artPlaceholderIcon: `text-[${pastelLavender}]`,
  },
};

export const kawaiiDreamsTheme: AppTheme = {
  name: "Kawaii Dreams",
  common: {
    buttonBase: kawaiiButtonBase, // General button base, specific styling in modes
    cardBase: kawaiiCardBase,
  },
  light: kawaiiDreamsLightStyles,
  dark: kawaiiDreamsDarkStyles,
};
