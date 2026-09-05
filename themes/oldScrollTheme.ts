// themes/oldScrollTheme.ts
import { AppTheme, ThemeModeStyles } from '@/themes/defaultTheme';

// Base styles for Old Scroll theme - inspired by ancient manuscripts and CRPGs
const oldScrollButtonBase = "px-4 py-2 rounded font-medium focus:outline-none focus:ring-2 transition-all duration-150 ease-in-out shadow-md hover:shadow-lg border-2 active:shadow-sm active:translate-y-px";
const oldScrollCardBase = "rounded-lg shadow-xl overflow-hidden border-2 backdrop-blur-sm";

const oldScrollLightStyles: ThemeModeStyles = { // "Aged Parchment"
  bodyBg: "#F5EFE1", // Light Parchment
  text: "text-[#4A3B31]", // Dark Sepia

  headerClasses: "w-full p-2.5 sticky top-0 z-50 border-b-2 bg-[#E8DCCF]/90 backdrop-blur-md border-[#BFB09F] text-[#4A3B31] shadow-lg",
  footerClasses: "w-full text-center p-2.5 border-t-2 bg-[#E8DCCF]/90 backdrop-blur-md border-[#BFB09F] text-xs text-[#5D4037] shadow-inner",
  
  primaryButtonClasses: `${oldScrollButtonBase} bg-[#8B0000] hover:bg-[#A52A2A] active:bg-[#7A0000] text-[#F5EFE1] border-[#610000] focus:ring-[#A52A2A] focus:ring-offset-[#F5EFE1]`,
  secondaryButtonClasses: `${oldScrollButtonBase} bg-[#D2B48C] hover:bg-[#BC9E73] active:bg-[#A98B61] text-[#4A3B31] border-[#8C6F4F] focus:ring-[#BC9E73] focus:ring-offset-[#F5EFE1]`,
  
  cardClasses: `${oldScrollCardBase} bg-[#FFF8DC]/85 border-[#BFB09F] shadow-[#BFB09F]/50`, // Cornsilk Parchment
  cardTitleBarClasses: "h-9 px-3 flex items-center justify-between border-b-2 bg-[#8B0000]/95 backdrop-blur-sm border-[#610000] text-[#F5EFE1] font-semibold",
  cardTitleBarIconColorClass: "text-[#F5EFE1]/80",
  
  searchInputClasses: "block w-full pl-9 pr-3 py-2 border-2 rounded-md leading-5 bg-[#FFF8DC]/95 border-[#BFB09F] text-[#4A3B31] placeholder-[#7A6B5B] focus:outline-none focus:ring-1 focus:ring-[#8B0000] focus:border-[#8B0000] sm:text-sm shadow-inner",
  searchInputFocusRingOffset: "focus:ring-offset-[#FFF8DC]",
  searchIconColorClass: 'text-black/70',
  
  welcomeGradientClasses: "bg-clip-text text-transparent bg-gradient-to-r from-[#8B0000] to-[#B8860B]", // Blood Red to Dark Gold
  dashboardSectionClasses: `w-full p-5 rounded-lg border-2 ${oldScrollCardBase} bg-[#FDF5E6]/85 border-[#BFB09F] shadow-[#BFB09F]/40`, // Old Lace Parchment
  dashboardSectionHeaderTextClasses: "text-xl sm:text-2xl font-semibold text-[#8B0000]",
  dashboardSectionParagraphClasses: "text-sm mt-1.5 text-[#5D4037]",
  
  scrollbar: {
    track: "#E6DACE", // Lighter parchment
    thumb: "#8B4513", // SaddleBrown (wooden/leather feel)
    thumbHover: "#A0522D", // Sienna
    corner: "#E6DACE",
  },
  tcgDefaultCard: {
    bg: 'bg-[#FDF5E6]/90', // Old Lace Parchment, like dashboard sections
    border: 'border-[#BFB09F]', // Muted border
    text: 'text-[#4A3B31]', // Dark Sepia
    nameText: 'text-[#7B2424] font-bold', // Blood red for name
    typeLineBg: 'bg-[#D2B48C]/90', // Tan, like secondary buttons
    typeLineText: 'text-[#4A3B31] font-semibold',
    effectBoxBg: 'bg-[#FFF8DC]/70 backdrop-blur-sm', // Cornsilk, semi-transparent
    effectBoxBorder: 'border-[#BFB09F]/70',
    effectBoxText: 'text-[#5D4037]', // Slightly lighter sepia
    artPlaceholderBg: 'bg-[#E8DCCF]/80', // Header/Footer like bg
    artPlaceholderText: 'text-[#7A6B5B]', // Placeholder text color from search
    artPlaceholderIcon: 'text-[#8B4513]', // SaddleBrown scrollbar thumb color
  },
};

const oldScrollDarkStyles: ThemeModeStyles = { // "Crimson Codex"
  bodyBg: "#2A1B17", // Very Dark Desaturated Brown/Red
  text: "text-[#EAE0D1]", // Off-white Parchment

  headerClasses: "w-full p-2.5 sticky top-0 z-50 border-b-2 bg-[#1E120F]/90 backdrop-blur-md border-[#5A3B31] text-[#EAE0D1] shadow-xl shadow-black/40",
  footerClasses: "w-full text-center p-2.5 border-t-2 bg-[#1E120F]/90 backdrop-blur-md border-[#5A3B31] text-xs text-[#BFB09F] shadow-inner",
  
  primaryButtonClasses: `${oldScrollButtonBase} bg-[#A52A2A] hover:bg-[#B22222] active:bg-[#952222] text-[#EAE0D1] border-[#7B0000] focus:ring-[#B22222] focus:ring-offset-[#2A1B17]`,
  secondaryButtonClasses: `${oldScrollButtonBase} bg-[#4A3B31] hover:bg-[#5D4037] active:bg-[#3E2723] text-[#EAE0D1] border-[#3E2723] focus:ring-[#5D4037] focus:ring-offset-[#2A1B17]`,
  
  cardClasses: `${oldScrollCardBase} bg-[#3A2F2B]/85 border-[#5A3B31] shadow-black/50`, // Darker Sepia/Wood
  cardTitleBarClasses: "h-9 px-3 flex items-center justify-between border-b-2 bg-[#7B0000]/95 backdrop-blur-sm border-[#510000] text-[#EAE0D1] font-semibold",
  cardTitleBarIconColorClass: "text-[#EAE0D1]/80",
  
  searchInputClasses: "block w-full pl-9 pr-3 py-2 border-2 rounded-md leading-5 bg-[#3A2F2B]/95 border-[#5A3B31] text-[#EAE0D1] placeholder-[#BFB09F] focus:outline-none focus:ring-1 focus:ring-[#A52A2A] focus:border-[#A52A2A] sm:text-sm shadow-inner",
  searchInputFocusRingOffset: "focus:ring-offset-[#3A2F2B]",
  searchIconColorClass: 'text-white/80',
  
  welcomeGradientClasses: "bg-clip-text text-transparent bg-gradient-to-r from-[#B22222] to-[#DAA520]", // Brighter Red to Goldenrod
  dashboardSectionClasses: `w-full p-5 rounded-lg border-2 ${oldScrollCardBase} bg-[#4A3B31]/85 border-[#5A3B31] shadow-black/40`,
  dashboardSectionHeaderTextClasses: "text-xl sm:text-2xl font-semibold text-[#DAA520]", // Goldenrod
  dashboardSectionParagraphClasses: "text-sm mt-1.5 text-[#BFB09F]",
  
  scrollbar: {
    track: "#3E2723", // Dark wood/leather
    thumb: "#B8860B", // DarkGoldenrod (old gold look)
    thumbHover: "#DAA520", // Goldenrod
    corner: "#3E2723",
  },
  tcgDefaultCard: {
    bg: 'bg-[#4A3B31]/90', // Dark sepia, like dashboard sections
    border: 'border-[#5A3B31]', // Darker border
    text: 'text-[#EAE0D1]', // Off-white Parchment
    nameText: 'text-[#DAA520] font-bold', // Goldenrod for name
    typeLineBg: 'bg-[#7B0000]/90', // Dark Red, similar to title bar
    typeLineText: 'text-[#EAE0D1] font-semibold',
    effectBoxBg: 'bg-[#3A2F2B]/70 backdrop-blur-sm', // Darker Sepia, semi-transparent
    effectBoxBorder: 'border-[#5A3B31]/70',
    effectBoxText: 'text-[#BFB09F]', // Lighter parchment text
    artPlaceholderBg: 'bg-[#1E120F]/80', // Header/Footer like bg
    artPlaceholderText: 'text-[#BFB09F]', // Placeholder text color
    artPlaceholderIcon: 'text-[#B8860B]', // Scrollbar thumb color
  },
};

export const oldScrollTheme: AppTheme = {
  name: "Old Scroll",
  common: {
    buttonBase: oldScrollButtonBase,
    cardBase: oldScrollCardBase,
  },
  light: oldScrollLightStyles,
  dark: oldScrollDarkStyles,
};
