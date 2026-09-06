// themes/cyberpunkWorldTheme.ts
import { AppTheme, ThemeModeStyles } from '@/themes/defaultTheme';

// --- Color Palette (Cyberpunk World) ---
const cyberPrimaryCyan = '#00FFFF'; // Bright Cyan
const cyberHoverCyan = '#33FFFF';
const cyberActiveCyan = '#00B8B8';

const cyberDarkBg = '#0A0F1A'; // Deep Space Blue/Black
const cyberDarkText = '#E0F2F7'; // Pale Cyan-White
const cyberDarkCardBg = '#0D1525'; // Slightly lighter than body
const cyberDarkHeaderFooterBg = '#000A14'; // Near Black with blue tint

// NEW Light Mode ("Digital Dawn") Colors - Inverted
const cyberLightBg = '#F0F8FF'; // AliceBlue - Very light blueish white (was #A8B2BD)
const cyberLightText = '#0A1931'; // Dark Navy/Cyber Blue (remains dark for contrast)
const cyberLightCardBg = '#FFFFFF'; // White (was #B8C0C8)
const cyberLightHeaderFooterBg = '#E8EEF2'; // Light grey-blue (was #B0B8C0)
const cyberLightAccentCyan = '#007799'; // Darker, saturated cyan for accents on light BG (was #00AACC)
const cyberLightFocusRing = '#00AACC'; // Brighter cyan for focus rings on light BG (was #007799)
const cyberLightSearchInputBg = '#FFFFFF'; // White (was #C0C8D0)
const cyberLightShadowBase = 'rgba(10, 25, 49, 0.2)'; // Shadow base from dark text color


// --- Base Styles ---
const cyberpunkButtonBase = "font-mono uppercase tracking-wider rounded-none focus:outline-none transition-all duration-150 ease-in-out border-2 py-1.5 px-3.5 text-sm active:transform active:scale-[0.97]";
const cyberpunkCardBase = "rounded-none border-2 backdrop-blur-md overflow-hidden";

// --- Dark Mode: "Neon Grid Dystopia" ---
const cyberpunkWorldDarkStyles: ThemeModeStyles = {
  bodyBg: cyberDarkBg,
  text: cyberDarkText,

  headerClasses: `w-full p-2 sticky top-0 z-50 bg-[${cyberDarkHeaderFooterBg}]/90 backdrop-blur-sm border-b-2 border-[${cyberPrimaryCyan}] text-[${cyberPrimaryCyan}] shadow-[0_2px_10px_rgba(0,255,255,0.3)]`,
  footerClasses: `w-full text-center p-1.5 border-t-2 bg-[${cyberDarkHeaderFooterBg}]/90 backdrop-blur-sm border-[${cyberPrimaryCyan}] text-xs text-[${cyberPrimaryCyan}]/80 shadow-[0_-2px_10px_rgba(0,255,255,0.2)]`,

  primaryButtonClasses: `${cyberpunkButtonBase} bg-[${cyberPrimaryCyan}] text-black border-[${cyberPrimaryCyan}] hover:bg-transparent hover:text-[${cyberPrimaryCyan}] active:bg-[${cyberActiveCyan}] focus:ring-2 focus:ring-[${cyberHoverCyan}] focus:ring-offset-2 focus:ring-offset-[${cyberDarkBg}] shadow-[0_0_8px_0px_rgba(0,255,255,0.7),inset_0_0_3px_rgba(0,0,0,0.5)]`,
  secondaryButtonClasses: `${cyberpunkButtonBase} bg-transparent text-[${cyberPrimaryCyan}] border-[${cyberPrimaryCyan}] hover:bg-[${cyberPrimaryCyan}] hover:text-black active:bg-[${cyberPrimaryCyan}]/20 focus:ring-2 focus:ring-[${cyberHoverCyan}] focus:ring-offset-2 focus:ring-offset-[${cyberDarkBg}] shadow-[0_0_6px_0px_rgba(0,255,255,0.5)]`,
  
  cardClasses: `${cyberpunkCardBase} bg-[${cyberDarkCardBg}]/90 border-[${cyberPrimaryCyan}] shadow-[0_0_20px_5px_rgba(0,255,255,0.2),inset_0_0_15px_rgba(0,255,255,0.1)]`,
  cardTitleBarClasses: `h-7 px-2 flex items-center justify-between border-b-2 border-[${cyberPrimaryCyan}] bg-gradient-to-r from-[${cyberDarkHeaderFooterBg}]/95 via-[${cyberDarkCardBg}]/90 to-[${cyberDarkHeaderFooterBg}]/95 text-[${cyberPrimaryCyan}] font-bold uppercase tracking-[0.2em] text-[0.6rem]`,
  cardTitleBarIconColorClass: cyberPrimaryCyan, 
  
  searchInputClasses: `font-mono block w-full pl-8 pr-3 py-1.5 border-2 rounded-none leading-5 bg-transparent border-[${cyberPrimaryCyan}] text-[${cyberDarkText}] placeholder-[${cyberPrimaryCyan}]/50 focus:outline-none focus:ring-1 focus:ring-[${cyberHoverCyan}] focus:border-[${cyberHoverCyan}] sm:text-xs shadow-[inset_0_0_5px_rgba(0,255,255,0.3)]`,
  searchInputFocusRingOffset: `focus:ring-offset-[${cyberDarkBg}]`,
  searchIconColorClass: 'text-cyan-400/70',
  
  welcomeGradientClasses: `font-mono uppercase bg-clip-text text-transparent bg-gradient-to-r from-[${cyberPrimaryCyan}] via-[${cyberHoverCyan}] to-[${cyberPrimaryCyan}] [text-shadow:0_0_5px_#00FFFF,0_0_10px_#00FFFF]`,
  dashboardSectionClasses: `w-full p-3 rounded-none border-2 border-[${cyberPrimaryCyan}]/80 bg-transparent backdrop-saturate-150 backdrop-contrast-125 shadow-[0_0_10px_rgba(0,255,255,0.25)]`,
  dashboardSectionHeaderTextClasses: `font-mono uppercase text-base text-[${cyberPrimaryCyan}] [text-shadow:0_0_3px_#00FFFF,0_0_5px_#00FFFF]`,
  dashboardSectionParagraphClasses: `font-mono text-[0.7rem] leading-tight text-[${cyberDarkText}]/80 mt-1`,
  
  scrollbar: {
    track: `${cyberDarkHeaderFooterBg}`,
    thumb: cyberPrimaryCyan,
    thumbHover: cyberHoverCyan,
    corner: `${cyberDarkHeaderFooterBg}`,
  },
  tcgDefaultCard: {
    bg: `bg-[${cyberDarkCardBg}]/95`, // Dark card bg
    border: `border-[${cyberPrimaryCyan}] border-2`,
    text: `text-[${cyberDarkText}] font-mono`,
    nameText: `text-[${cyberPrimaryCyan}] font-mono uppercase font-bold [text-shadow:0_0_3px_${cyberPrimaryCyan}]`,
    typeLineBg: `bg-gradient-to-r from-[${cyberDarkHeaderFooterBg}]/90 via-[${cyberDarkCardBg}]/80 to-[${cyberDarkHeaderFooterBg}]/90`, // Title bar like gradient
    typeLineText: `text-[${cyberPrimaryCyan}] font-mono uppercase text-[0.65rem] tracking-wider`,
    effectBoxBg: `bg-transparent/20 backdrop-blur-sm`, // Very subtle
    effectBoxBorder: `border-[${cyberPrimaryCyan}]/50 border-2`,
    effectBoxText: `text-[${cyberDarkText}]/90 font-mono text-xs`,
    artPlaceholderBg: `bg-[${cyberDarkBg}]/80`, // Dark body bg
    artPlaceholderText: `text-[${cyberPrimaryCyan}]/70 font-mono`,
    artPlaceholderIcon: `text-[${cyberPrimaryCyan}] opacity-60`,
  },
};

// --- Light Mode: "Digital Dawn" (Inverted from "Data Stream Dusk") ---
const cyberpunkWorldLightStyles: ThemeModeStyles = {
  bodyBg: cyberLightBg, // #F0F8FF
  text: cyberLightText, // #0A1931

  headerClasses: `w-full p-2 sticky top-0 z-50 bg-[${cyberLightHeaderFooterBg}]/90 backdrop-blur-sm border-b-2 border-[${cyberLightAccentCyan}] text-[${cyberLightAccentCyan}] shadow-[0_2px_10px_${cyberLightShadowBase}]`,
  footerClasses: `w-full text-center p-1.5 border-t-2 bg-[${cyberLightHeaderFooterBg}]/90 backdrop-blur-sm border-[${cyberLightAccentCyan}] text-xs text-[${cyberLightAccentCyan}]/80 shadow-[0_-2px_10px_${cyberLightShadowBase}]`,

  // Primary: Filled white background, accent cyan text/border. Hover: accent cyan bg, white text.
  primaryButtonClasses: `${cyberpunkButtonBase} bg-[${cyberLightCardBg}] text-[${cyberLightAccentCyan}] border-[${cyberLightAccentCyan}] hover:bg-[${cyberLightAccentCyan}] hover:text-white active:bg-[${cyberLightAccentCyan}]/80 focus:ring-2 focus:ring-[${cyberLightFocusRing}] focus:ring-offset-2 focus:ring-offset-[${cyberLightBg}] shadow-[0_0_8px_0px_rgba(0,119,153,0.3)]`,
  // Secondary: Transparent background, accent cyan text/border. Hover: accent cyan bg, white text.
  secondaryButtonClasses: `${cyberpunkButtonBase} bg-transparent text-[${cyberLightAccentCyan}] border-[${cyberLightAccentCyan}] hover:bg-[${cyberLightAccentCyan}] hover:text-white active:bg-[${cyberLightAccentCyan}]/20 focus:ring-2 focus:ring-[${cyberLightFocusRing}] focus:ring-offset-2 focus:ring-offset-[${cyberLightBg}] shadow-[0_0_6px_0px_rgba(0,119,153,0.25)]`,
  
  cardClasses: `${cyberpunkCardBase} bg-[${cyberLightCardBg}]/90 border-[${cyberLightAccentCyan}] shadow-[0_0_20px_5px_${cyberLightShadowBase},inset_0_0_10px_rgba(0,119,153,0.05)]`,
  cardTitleBarClasses: `h-7 px-2 flex items-center justify-between border-b-2 border-[${cyberLightAccentCyan}] bg-gradient-to-r from-[${cyberLightHeaderFooterBg}]/95 via-[${cyberLightCardBg}]/90 to-[${cyberLightHeaderFooterBg}]/95 text-[${cyberLightAccentCyan}] font-bold uppercase tracking-[0.2em] text-[0.6rem]`,
  cardTitleBarIconColorClass: cyberLightAccentCyan,
  
  searchInputClasses: `font-mono block w-full pl-8 pr-3 py-1.5 border-2 rounded-none leading-5 bg-[${cyberLightSearchInputBg}] border-[${cyberLightAccentCyan}] text-[${cyberLightText}] placeholder-[${cyberLightAccentCyan}]/70 focus:outline-none focus:ring-1 focus:ring-[${cyberLightFocusRing}] focus:border-[${cyberLightFocusRing}] sm:text-xs shadow-[inset_0_0_5px_rgba(0,119,153,0.15)]`,
  searchInputFocusRingOffset: `focus:ring-offset-[${cyberLightBg}]`,
  searchIconColorClass: 'text-cyan-700/80',
  
  welcomeGradientClasses: `font-mono uppercase bg-clip-text text-transparent bg-gradient-to-r from-[${cyberLightText}] via-[${cyberLightAccentCyan}] to-[${cyberLightText}] [text-shadow:0_0_3px_rgba(0,119,153,0.1)]`,
  dashboardSectionClasses: `w-full p-3 rounded-none border-2 border-[${cyberLightAccentCyan}]/80 bg-[${cyberLightHeaderFooterBg}]/70 backdrop-saturate-125 shadow-[0_0_10px_${cyberLightShadowBase}]`,
  dashboardSectionHeaderTextClasses: `font-mono uppercase text-base text-[${cyberLightAccentCyan}] [text-shadow:0_0_3px_rgba(0,119,153,0.2)]`,
  dashboardSectionParagraphClasses: `font-mono text-[0.7rem] leading-tight text-[${cyberLightText}]/90 mt-1`,
  
  scrollbar: {
    track: `${cyberLightHeaderFooterBg}`, // Was #B8C2CC
    thumb: cyberLightAccentCyan,
    thumbHover: cyberLightFocusRing, 
    corner: `${cyberLightHeaderFooterBg}`, // Was #B8C2CC
  },
  tcgDefaultCard: {
    bg: `bg-[${cyberLightCardBg}]/95`, // Light card bg
    border: `border-[${cyberLightAccentCyan}] border-2`,
    text: `text-[${cyberLightText}] font-mono`,
    nameText: `text-[${cyberLightAccentCyan}] font-mono uppercase font-bold [text-shadow:0_0_2px_rgba(0,119,153,0.2)]`,
    typeLineBg: `bg-gradient-to-r from-[${cyberLightHeaderFooterBg}]/90 via-[${cyberLightCardBg}]/80 to-[${cyberLightHeaderFooterBg}]/90`, // Title bar like gradient
    typeLineText: `text-[${cyberLightAccentCyan}] font-mono uppercase text-[0.65rem] tracking-wider`,
    effectBoxBg: `bg-transparent/10 backdrop-blur-sm`, // Very subtle light
    effectBoxBorder: `border-[${cyberLightAccentCyan}]/50 border-2`,
    effectBoxText: `text-[${cyberLightText}]/90 font-mono text-xs`,
    artPlaceholderBg: `bg-[${cyberLightBg}]/80`, // Light body bg
    artPlaceholderText: `text-[${cyberLightAccentCyan}]/70 font-mono`,
    artPlaceholderIcon: `text-[${cyberLightAccentCyan}] opacity-60`,
  },
};


export const cyberpunkWorldTheme: AppTheme = {
  name: "Cyberpunk World",
  common: {
    buttonBase: cyberpunkButtonBase, 
    cardBase: cyberpunkCardBase,     
  },
  light: cyberpunkWorldLightStyles,
  dark: cyberpunkWorldDarkStyles,
};
