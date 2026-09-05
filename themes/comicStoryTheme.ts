// themes/comicStoryTheme.ts
import { AppTheme, ThemeModeStyles } from '@/themes/defaultTheme';

// --- Color Palette (Persona 5 Inspired) ---
const p5Red = '#FF0000'; // Pure, vibrant red
const p5RedDarker = '#D10000'; // Slightly darker red for accents/hovers
const p5Black = '#000000'; // Pure black
const p5White = '#FFFFFF'; // Pure white
const p5GreyDark = '#1A1A1A'; // Very dark grey for backgrounds
const p5GreyLight = '#FAFAFA'; // Off-white for text
const p5Yellow = '#FFFF00'; // Accent yellow (like "Showtime")

// --- Base Styles ---
const comicStoryButtonBase = "px-4 py-1.5 font-black uppercase tracking-wider rounded-none border-2 focus:outline-none transition-all duration-100 ease-in-out active:translate-x-px active:translate-y-px transform";
const comicStoryCardBase = "border-2 rounded-none overflow-hidden"; // Shadow will be mode-specific

// --- Dark Mode: "Phantom Thief Night" ---
const comicStoryDarkStyles: ThemeModeStyles = {
  bodyBg: p5GreyDark,
  text: p5GreyLight,

  headerClasses: `w-full p-2.5 sticky top-0 z-50 bg-[${p5Black}] border-b-4 border-[${p5Red}] text-[${p5White}]`,
  footerClasses: `w-full text-center p-2.5 bg-[${p5Black}] border-t-4 border-[${p5Red}] text-xs text-gray-400`,

  primaryButtonClasses: `${comicStoryButtonBase} bg-[${p5Red}] hover:bg-[${p5RedDarker}] active:bg-[${p5Red}] text-[${p5White}] border-[${p5Black}] hover:border-[${p5RedDarker}] focus:ring-2 focus:ring-[${p5Yellow}] focus:ring-offset-2 focus:ring-offset-[${p5Black}] shadow-[2px_2px_0px_${p5Black}] hover:shadow-[1px_1px_0px_${p5Black}] active:shadow-none`,
  secondaryButtonClasses: `${comicStoryButtonBase} bg-[${p5Black}] hover:bg-gray-800 active:bg-gray-900 text-[${p5White}] border-[${p5Red}] hover:border-[${p5RedDarker}] focus:ring-2 focus:ring-[${p5Yellow}] focus:ring-offset-2 focus:ring-offset-[${p5Black}] shadow-[2px_2px_0px_${p5Red}] hover:shadow-[1px_1px_0px_${p5Red}] active:shadow-none`,
  
  cardClasses: `${comicStoryCardBase} bg-gray-900/90 border-[${p5Red}] shadow-[4px_4px_0px_${p5RedDarker}]`,
  cardTitleBarClasses: `h-10 px-3 flex items-center justify-between border-b-2 border-[${p5Red}] bg-[${p5Black}] text-[${p5Red}] font-black uppercase text-sm tracking-wider`,
  cardTitleBarIconColorClass: `text-[${p5RedDarker}]`,

  searchInputClasses: `block w-full pl-8 pr-3 py-2.5 rounded-none border-2 border-[${p5Red}] bg-[${p5Black}] text-[${p5White}] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[${p5Yellow}] focus:border-[${p5Yellow}] sm:text-sm`,
  searchInputFocusRingOffset: `focus:ring-offset-[${p5Black}]`,
  searchIconColorClass: 'text-gray-400',

  welcomeGradientClasses: `bg-clip-text text-transparent bg-gradient-to-r from-[${p5Red}] via-[${p5Yellow}] to-[${p5White}] font-black uppercase`,
  dashboardSectionClasses: `w-full p-4 rounded-none border-2 border-[${p5Red}] bg-[${p5Black}]/60 backdrop-blur-sm`,
  dashboardSectionHeaderTextClasses: `text-xl sm:text-2xl font-black uppercase text-[${p5Red}]`,
  dashboardSectionParagraphClasses: `text-sm mt-1 text-[${p5GreyLight}]`,

  scrollbar: {
    track: p5Black,
    thumb: p5Red,
    thumbHover: p5RedDarker,
    corner: p5Black,
  },
  tcgDefaultCard: {
    bg: `bg-[${p5Black}]/80`,
    border: `border-[${p5Red}] border-2`,
    text: `text-[${p5White}]`,
    nameText: `text-[${p5Red}] font-black uppercase`,
    typeLineBg: `bg-[${p5RedDarker}]`,
    typeLineText: `text-[${p5White}] font-black uppercase text-xs`,
    effectBoxBg: `bg-black/70 backdrop-blur-sm`,
    effectBoxBorder: `border-[${p5Red}]/70 border-2`,
    effectBoxText: `text-[${p5GreyLight}]`,
    artPlaceholderBg: `bg-gray-900/80`,
    artPlaceholderText: `text-gray-400`,
    artPlaceholderIcon: `text-[${p5Yellow}]`,
  },
};

// --- Light Mode: "Daily Life Canvas" ---
const comicStoryLightStyles: ThemeModeStyles = {
  bodyBg: p5White,
  text: p5Black,

  headerClasses: `w-full p-2.5 sticky top-0 z-50 bg-[${p5White}] border-b-4 border-[${p5Red}] text-[${p5Black}]`,
  footerClasses: `w-full text-center p-2.5 bg-[${p5White}] border-t-4 border-[${p5Red}] text-xs text-gray-700`,

  primaryButtonClasses: `${comicStoryButtonBase} bg-[${p5Red}] hover:bg-[${p5RedDarker}] active:bg-[${p5Red}] text-[${p5White}] border-[${p5Black}] hover:border-[${p5RedDarker}] focus:ring-2 focus:ring-[${p5Yellow}] focus:ring-offset-2 focus:ring-offset-[${p5White}] shadow-[2px_2px_0px_${p5Black}] hover:shadow-[1px_1px_0px_${p5Black}] active:shadow-none`,
  secondaryButtonClasses: `${comicStoryButtonBase} bg-[${p5White}] hover:bg-gray-100 active:bg-gray-200 text-[${p5Black}] border-[${p5Red}] hover:border-[${p5RedDarker}] focus:ring-2 focus:ring-[${p5RedDarker}] focus:ring-offset-2 focus:ring-offset-[${p5White}] shadow-[2px_2px_0px_${p5Red}] hover:shadow-[1px_1px_0px_${p5Red}] active:shadow-none`,
  
  cardClasses: `${comicStoryCardBase} bg-gray-50/90 border-[${p5Red}] shadow-[4px_4px_0px_${p5RedDarker}]`,
  cardTitleBarClasses: `h-10 px-3 flex items-center justify-between border-b-2 border-[${p5Red}] bg-[${p5Black}] text-[${p5White}] font-black uppercase text-sm tracking-wider`,
  cardTitleBarIconColorClass: `text-gray-300`,

  searchInputClasses: `block w-full pl-8 pr-3 py-2.5 rounded-none border-2 border-[${p5Black}] bg-[${p5White}] text-[${p5Black}] placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[${p5Red}] focus:border-[${p5Red}] sm:text-sm`,
  searchInputFocusRingOffset: `focus:ring-offset-[${p5White}]`,
  searchIconColorClass: 'text-gray-500',

  welcomeGradientClasses: `bg-clip-text text-transparent bg-gradient-to-r from-[${p5Red}] via-[${p5Black}] to-[${p5RedDarker}] font-black uppercase`,
  dashboardSectionClasses: `w-full p-4 rounded-none border-2 border-[${p5Red}] bg-gray-100/80 backdrop-blur-sm`,
  dashboardSectionHeaderTextClasses: `text-xl sm:text-2xl font-black uppercase text-[${p5Red}]`,
  dashboardSectionParagraphClasses: `text-sm mt-1 text-[${p5Black}]`,

  scrollbar: {
    track: '#F0F0F0',
    thumb: p5Red,
    thumbHover: p5RedDarker,
    corner: '#F0F0F0',
  },
  tcgDefaultCard: {
    bg: `bg-gray-100/90`,
    border: `border-[${p5Red}] border-2`,
    text: `text-[${p5Black}]`,
    nameText: `text-[${p5RedDarker}] font-black uppercase`,
    typeLineBg: `bg-[${p5Black}]`,
    typeLineText: `text-[${p5White}] font-black uppercase text-xs`,
    effectBoxBg: `bg-white/80 backdrop-blur-sm`,
    effectBoxBorder: `border-[${p5Red}]/80 border-2`,
    effectBoxText: `text-[${p5Black}]`,
    artPlaceholderBg: `bg-gray-50/90`,
    artPlaceholderText: `text-gray-600`,
    artPlaceholderIcon: `text-[${p5Red}]`,
  },
};

export const comicStoryTheme: AppTheme = {
  name: "Comic Story",
  common: {
    buttonBase: comicStoryButtonBase,
    cardBase: comicStoryCardBase,
  },
  light: comicStoryLightStyles,
  dark: comicStoryDarkStyles,
};
