// themes/PumpkinVinesTheme.ts
import { AppTheme, ThemeModeStyles } from '@/themes/defaultTheme';

// --- Color Palette (Pumpkin Vines) ---
const pumpkinOrange = '#E87500'; // Rich, vibrant pumpkin
const burntOrange = '#CC5500';   // Darker, more subdued orange
const darkBrown = '#4A3B31';     // Like oldScroll text, good for contrast
const mediumBrown = '#795548';   // Woodsy brown
const lightCream = '#FFF8DC';     // Cornsilk, good light card bg
const offWhite = '#FAF0E6';       // Linen, good light body bg / accent
const forestGreen = '#228B22';   // Classic forest green
const oliveGreen = '#556B2F';    // Muted, earthy green
const goldAccent = '#DAA520';    // Goldenrod, for highlights
const darkestBrownBg = '#2A1B17'; // Very dark, for dark mode body
const darkHeaderFooterBgDark = '#1F2A1F'; // Very dark muted green for dark mode header/footer

// --- Base Styles ---
const pumpkinButtonBase = "px-4 py-2 rounded-lg font-medium focus:outline-none focus:ring-2 transition-all duration-200 ease-in-out shadow-md hover:shadow-lg";
const pumpkinCardBase = "border rounded-xl shadow-xl overflow-hidden backdrop-blur-sm";

// --- Light Mode: "Harvest Light" ---
const pumpkinVinesLightStyles: ThemeModeStyles = {
  bodyBg: offWhite, // Linen
  text: darkBrown,

  headerClasses: `w-full p-2.5 sticky top-0 z-50 border-b bg-[${mediumBrown}]/80 backdrop-blur-md border-[${darkBrown}]/70 text-[${offWhite}] shadow-lg`,
  footerClasses: `w-full text-center p-2.5 border-t bg-[${mediumBrown}]/80 backdrop-blur-md border-[${darkBrown}]/70 text-xs text-[${offWhite}]/90 shadow-inner`,

  primaryButtonClasses: `${pumpkinButtonBase} bg-[${pumpkinOrange}] hover:bg-[#D96D00] active:bg-[#C05E00] text-white border border-[#B55700] focus:ring-[${pumpkinOrange}] focus:ring-offset-[${offWhite}]`,
  secondaryButtonClasses: `${pumpkinButtonBase} bg-[${oliveGreen}] hover:bg-[#4A5D2A] active:bg-[#405025] text-white border border-[#3A4822] focus:ring-[${oliveGreen}] focus:ring-offset-[${offWhite}]`,
  
  cardClasses: `${pumpkinCardBase} bg-[${lightCream}]/90 border-[${mediumBrown}]/80 shadow-[${mediumBrown}]/30`,
  cardTitleBarClasses: `h-9 px-3 flex items-center justify-between border-b bg-[${pumpkinOrange}]/95 backdrop-blur-sm border-[#B55700] text-white font-semibold`,
  cardTitleBarIconColorClass: "text-white/90",

  searchInputClasses: `block w-full pl-9 pr-3 py-2 border rounded-lg leading-5 bg-[${lightCream}]/95 border-[${mediumBrown}] text-[${darkBrown}] placeholder-[${darkBrown}]/60 focus:outline-none focus:ring-1 focus:ring-[${pumpkinOrange}] focus:border-[${pumpkinOrange}] sm:text-sm shadow-inner`,
  searchInputFocusRingOffset: `focus:ring-offset-[${lightCream}]`,
  searchIconColorClass: 'text-black/70',

  welcomeGradientClasses: `bg-clip-text text-transparent bg-gradient-to-r from-[${pumpkinOrange}] to-[${goldAccent}]`,
  dashboardSectionClasses: `w-full p-5 rounded-lg border ${pumpkinCardBase} bg-[${offWhite}]/85 border-[${oliveGreen}]/70 shadow-[${oliveGreen}]/25`,
  dashboardSectionHeaderTextClasses: `text-xl sm:text-2xl font-semibold text-[${burntOrange}]`,
  dashboardSectionParagraphClasses: `text-sm mt-1.5 text-[${darkBrown}]/90`,

  scrollbar: {
    track: offWhite,
    thumb: pumpkinOrange,
    thumbHover: burntOrange,
    corner: offWhite,
  },
  tcgDefaultCard: {
    bg: `bg-[${lightCream}]/95`, // Like search input
    border: `border-[${mediumBrown}]`,
    text: `text-[${darkBrown}]`,
    nameText: `text-[${burntOrange}] font-bold`,
    typeLineBg: `bg-[${pumpkinOrange}]/90`, // Like title bar
    typeLineText: `text-white font-semibold`,
    effectBoxBg: `bg-white/70 backdrop-blur-sm`,
    effectBoxBorder: `border-[${oliveGreen}]/60`,
    effectBoxText: `text-[${darkBrown}]`,
    artPlaceholderBg: `bg-[${offWhite}]/90`, // Like dashboard sections
    artPlaceholderText: `text-[${darkBrown}]/70`,
    artPlaceholderIcon: `text-[${pumpkinOrange}]`,
  },
};

// --- Dark Mode: "Twilight Orchard" ---
const pumpkinVinesDarkStyles: ThemeModeStyles = {
  bodyBg: darkestBrownBg,
  text: offWhite,

  headerClasses: `w-full p-2.5 sticky top-0 z-50 border-b bg-[${darkHeaderFooterBgDark}]/80 backdrop-blur-md border-[${forestGreen}]/50 text-[${offWhite}] shadow-xl shadow-black/40`,
  footerClasses: `w-full text-center p-2.5 border-t bg-[${darkHeaderFooterBgDark}]/80 backdrop-blur-md border-[${forestGreen}]/50 text-xs text-[${offWhite}]/80 shadow-inner`,

  primaryButtonClasses: `${pumpkinButtonBase} bg-[${burntOrange}] hover:bg-[#B84D00] active:bg-[#A34400] text-white border border-[#8F3B00] focus:ring-[${burntOrange}] focus:ring-offset-[${darkestBrownBg}]`,
  secondaryButtonClasses: `${pumpkinButtonBase} bg-[${oliveGreen}]/90 hover:bg-[#688236] active:bg-[#4A5D2A] text-[${offWhite}] border border-[#4A5D2A] focus:ring-[${oliveGreen}] focus:ring-offset-[${darkestBrownBg}]`,
  
  cardClasses: `${pumpkinCardBase} bg-[${mediumBrown}]/85 border-[${burntOrange}]/70 shadow-black/50`,
  cardTitleBarClasses: `h-9 px-3 flex items-center justify-between border-b bg-[${burntOrange}]/95 backdrop-blur-sm border-[#8F3B00] text-white font-semibold`,
  cardTitleBarIconColorClass: "text-white/90",

  searchInputClasses: `block w-full pl-9 pr-3 py-2 border rounded-lg leading-5 bg-[${mediumBrown}]/95 border-[${burntOrange}] text-[${offWhite}] placeholder-[${offWhite}]/60 focus:outline-none focus:ring-1 focus:ring-[${pumpkinOrange}] focus:border-[${pumpkinOrange}] sm:text-sm shadow-inner`,
  searchInputFocusRingOffset: `focus:ring-offset-[${mediumBrown}]`,
  searchIconColorClass: 'text-white/70',
  
  welcomeGradientClasses: `bg-clip-text text-transparent bg-gradient-to-r from-[${burntOrange}] to-[${goldAccent}] brightness-110`,
  dashboardSectionClasses: `w-full p-5 rounded-lg border ${pumpkinCardBase} bg-[${darkHeaderFooterBgDark}]/80 border-[${oliveGreen}]/60 shadow-black/40`,
  dashboardSectionHeaderTextClasses: `text-xl sm:text-2xl font-semibold text-[${pumpkinOrange}] brightness-110`,
  dashboardSectionParagraphClasses: `text-sm mt-1.5 text-[${offWhite}]/90`,
  
  scrollbar: {
    track: darkestBrownBg,
    thumb: burntOrange,
    thumbHover: pumpkinOrange,
    corner: darkestBrownBg,
  },
  tcgDefaultCard: {
    bg: `bg-[${mediumBrown}]/90`, // Like search input
    border: `border-[${burntOrange}]/80`,
    text: `text-[${offWhite}]`,
    nameText: `text-[${pumpkinOrange}] font-bold brightness-110`,
    typeLineBg: `bg-[${burntOrange}]/90`, // Like title bar
    typeLineText: `text-white font-semibold`,
    effectBoxBg: `bg-black/50 backdrop-blur-sm`,
    effectBoxBorder: `border-[${oliveGreen}]/70`,
    effectBoxText: `text-[${offWhite}]/90`,
    artPlaceholderBg: `bg-[${darkHeaderFooterBgDark}]/90`, // Like dashboard sections
    artPlaceholderText: `text-[${offWhite}]/70`,
    artPlaceholderIcon: `text-[${goldAccent}]`,
  },
};

export const pumpkinVinesTheme: AppTheme = {
  name: "Pumpkin Vines",
  common: {
    buttonBase: pumpkinButtonBase,
    cardBase: pumpkinCardBase,
  },
  light: pumpkinVinesLightStyles,
  dark: pumpkinVinesDarkStyles,
};
