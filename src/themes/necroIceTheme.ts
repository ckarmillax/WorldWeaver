// themes/necroIceTheme.ts
import { AppTheme, ThemeModeStyles } from '@/themes/defaultTheme';

// --- Color Palette (Necro Ice) ---
const iceBlueLight = '#E0F7FA';    // Very Pale Cyan/Blue (accents, highlights)
const iceBlueMedium = '#B2EBF2';   // Pale Cyan (borders, secondary elements)
const iceBlueDeep = '#4DD0E1';     // Medium Cyan (primary interactive elements)
const iceBlueDark = '#00ACC1';     // Darker Cyan (hovers, focus rings)
const iceBlueAbyss = '#007C91';    // Deepest blue for dark accents

const boneWhite = '#F8F8F2';       // Off-white (text on dark, light card bg)
const cream = '#FAF0E6';           // Linen/Cream (light mode body bg)

const mistGrey = '#ECEFF1';        // Light Grey (light mode header/footer, borders)
const stoneGrey = '#90A4AE';       // Medium Grey (borders, secondary text)
const slateGrey = '#607D8B';       // Darker Grey (main text on light, dark mode elements)
const darkSlate = '#37474F';       // Dark Slate (dark mode card bg)
const nearBlack = '#263238';       // Very Dark Blue Grey (dark mode body bg)
const pureBlack = '#000000';       // For strong contrast if needed

// --- Base Styles (Inspired by BG3 UI - sharp, clean, slightly ornate/detailed feel) ---
const necroIceButtonBase = "px-4 py-2 font-semibold focus:outline-none focus:ring-2 transition-all duration-150 ease-in-out border transform active:scale-[0.98]";
const necroIceCardBase = "rounded-sm shadow-xl overflow-hidden border backdrop-blur-sm"; // Sharp corners

const necroIceLightStyles: ThemeModeStyles = {
  bodyBg: cream,
  text: slateGrey,

  headerClasses: `w-full p-2.5 sticky top-0 z-50 bg-[${mistGrey}]/95 backdrop-blur-md border-b border-[${stoneGrey}]/70 text-[${slateGrey}] shadow-md`,
  footerClasses: `w-full text-center p-2.5 bg-[${mistGrey}]/95 backdrop-blur-md border-t border-[${stoneGrey}]/70 text-xs text-[${slateGrey}]/90 shadow-inner`,

  primaryButtonClasses: `${necroIceButtonBase} bg-[${iceBlueDeep}] hover:bg-[${iceBlueDark}] active:bg-[${iceBlueAbyss}] text-white border-[${iceBlueDark}] focus:ring-[${iceBlueDark}] focus:ring-offset-[${cream}]`,
  secondaryButtonClasses: `${necroIceButtonBase} bg-transparent hover:bg-[${iceBlueLight}]/70 active:bg-[${iceBlueMedium}]/70 text-[${slateGrey}] border-[${iceBlueMedium}] hover:border-[${iceBlueDeep}] focus:ring-[${iceBlueDeep}] focus:ring-offset-[${cream}]`,
  
  cardClasses: `${necroIceCardBase} bg-[${boneWhite}]/90 border-[${iceBlueMedium}] shadow-[${slateGrey}]/20`,
  cardTitleBarClasses: `h-9 px-3 flex items-center justify-between border-b border-[${iceBlueDeep}] bg-[${iceBlueMedium}]/80 text-[${slateGrey}] font-bold`,
  cardTitleBarIconColorClass: `text-[${slateGrey}]/80`,

  searchInputClasses: `block w-full pl-9 pr-3 py-2 border rounded-sm leading-5 bg-white/95 border-[${iceBlueMedium}] text-[${slateGrey}] placeholder-[${stoneGrey}] focus:outline-none focus:ring-1 focus:ring-[${iceBlueDeep}] focus:border-[${iceBlueDeep}] sm:text-sm shadow-inner`,
  searchInputFocusRingOffset: `focus:ring-offset-[${boneWhite}]`,
  searchIconColorClass: 'text-slate-400',

  welcomeGradientClasses: `bg-clip-text text-transparent bg-gradient-to-r from-[${iceBlueDark}] via-[${iceBlueDeep}] to-[${slateGrey}]`,
  dashboardSectionClasses: `w-full p-5 rounded-sm border ${necroIceCardBase} bg-[${iceBlueLight}]/60 border-[${iceBlueMedium}] shadow-[${stoneGrey}]/15`,
  dashboardSectionHeaderTextClasses: `text-xl sm:text-2xl font-bold text-[${iceBlueDark}]`,
  dashboardSectionParagraphClasses: `text-sm mt-1.5 text-[${slateGrey}]/90`,
  
  scrollbar: {
    track: mistGrey,
    thumb: iceBlueDeep,
    thumbHover: iceBlueDark,
    corner: mistGrey,
  },
  tcgDefaultCard: {
    bg: `bg-[${boneWhite}]/95`, // Like cardClasses bg
    border: `border-[${iceBlueMedium}]`,
    text: `text-[${slateGrey}]`,
    nameText: `text-[${iceBlueDark}] font-bold`,
    typeLineBg: `bg-[${iceBlueMedium}]/90`, // Like title bar bg
    typeLineText: `text-[${slateGrey}] font-semibold`,
    effectBoxBg: `bg-white/80 backdrop-blur-sm`,
    effectBoxBorder: `border-[${stoneGrey}]/60`,
    effectBoxText: `text-[${slateGrey}]`,
    artPlaceholderBg: `bg-[${iceBlueLight}]/80`, // Like dashboard section bg
    artPlaceholderText: `text-[${stoneGrey}]`,
    artPlaceholderIcon: `text-[${iceBlueDeep}]`,
  },
};

const necroIceDarkStyles: ThemeModeStyles = {
  bodyBg: nearBlack,
  text: boneWhite,

  headerClasses: `w-full p-2.5 sticky top-0 z-50 bg-[${darkSlate}]/95 backdrop-blur-md border-b border-[${slateGrey}]/50 text-[${boneWhite}] shadow-lg shadow-black/30`,
  footerClasses: `w-full text-center p-2.5 bg-[${darkSlate}]/95 backdrop-blur-md border-t border-[${slateGrey}]/50 text-xs text-[${boneWhite}]/80 shadow-inner-lg shadow-black/30`,

  primaryButtonClasses: `${necroIceButtonBase} bg-[${iceBlueDeep}] hover:bg-[${iceBlueLight}] active:bg-[${iceBlueMedium}] text-[${nearBlack}] border-[${iceBlueLight}] hover:border-[${iceBlueMedium}] focus:ring-[${iceBlueLight}] focus:ring-offset-[${nearBlack}]`,
  secondaryButtonClasses: `${necroIceButtonBase} bg-transparent hover:bg-[${slateGrey}]/30 active:bg-[${stoneGrey}]/40 text-[${boneWhite}] border-[${iceBlueMedium}] hover:border-[${iceBlueLight}] focus:ring-[${iceBlueLight}] focus:ring-offset-[${nearBlack}]`,
  
  cardClasses: `${necroIceCardBase} bg-[${darkSlate}]/90 border-[${iceBlueMedium}] shadow-black/40`,
  cardTitleBarClasses: `h-9 px-3 flex items-center justify-between border-b border-[${iceBlueDeep}] bg-[${iceBlueDark}]/80 text-[${boneWhite}] font-bold`,
  cardTitleBarIconColorClass: `text-[${iceBlueLight}]/90`,

  searchInputClasses: `block w-full pl-9 pr-3 py-2 border rounded-sm leading-5 bg-[${nearBlack}]/90 border-[${iceBlueMedium}] text-[${boneWhite}] placeholder-[${stoneGrey}] focus:outline-none focus:ring-1 focus:ring-[${iceBlueLight}] focus:border-[${iceBlueLight}] sm:text-sm shadow-inner`,
  searchInputFocusRingOffset: `focus:ring-offset-[${darkSlate}]`,
  searchIconColorClass: 'text-slate-400',
  
  welcomeGradientClasses: `bg-clip-text text-transparent bg-gradient-to-r from-[${iceBlueLight}] via-[${iceBlueDeep}] to-[${boneWhite}]`,
  dashboardSectionClasses: `w-full p-5 rounded-sm border ${necroIceCardBase} bg-[${nearBlack}]/70 border-[${iceBlueMedium}] shadow-black/30`,
  dashboardSectionHeaderTextClasses: `text-xl sm:text-2xl font-bold text-[${iceBlueLight}]`,
  dashboardSectionParagraphClasses: `text-sm mt-1.5 text-[${boneWhite}]/90`,
  
  scrollbar: {
    track: darkSlate,
    thumb: iceBlueMedium,
    thumbHover: iceBlueLight,
    corner: darkSlate,
  },
  tcgDefaultCard: {
    bg: `bg-[${darkSlate}]/95`, // Like cardClasses bg
    border: `border-[${iceBlueMedium}]`,
    text: `text-[${boneWhite}]`,
    nameText: `text-[${iceBlueLight}] font-bold`,
    typeLineBg: `bg-[${iceBlueDark}]/90`, // Like title bar bg
    typeLineText: `text-[${boneWhite}] font-semibold`,
    effectBoxBg: `bg-black/50 backdrop-blur-sm`,
    effectBoxBorder: `border-[${slateGrey}]/70`,
    effectBoxText: `text-[${boneWhite}]/90`,
    artPlaceholderBg: `bg-[${nearBlack}]/80`, // Like dashboard section bg
    artPlaceholderText: `text-[${stoneGrey}]`,
    artPlaceholderIcon: `text-[${iceBlueDeep}]`,
  },
};

export const necroIceTheme: AppTheme = {
  name: "Necro Ice",
  common: {
    buttonBase: necroIceButtonBase,
    cardBase: necroIceCardBase,
  },
  light: necroIceLightStyles,
  dark: necroIceDarkStyles,
};
