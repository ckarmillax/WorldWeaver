
export interface RGBColor { r: number; g: number; b: number; }
export interface HSLColor { h: number; s: number; l: number; }

export function hexToRgb(hex: string): RGBColor | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    return {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    };
  }
  // Handle shorthand hex
  const shorthandResult = /^#?([a-f\d])([a-f\d])([a-f\d])$/i.exec(hex);
  if (shorthandResult) {
    return {
      r: parseInt(shorthandResult[1] + shorthandResult[1], 16),
      g: parseInt(shorthandResult[2] + shorthandResult[2], 16),
      b: parseInt(shorthandResult[3] + shorthandResult[3], 16)
    };
  }
  return null;
}


export function rgbToHex(r: number, g: number, b: number): string {
  const componentToHex = (c: number) => {
    const rounded = Math.round(c); // Ensure it's an integer
    const hex = rounded.toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };
  return "#" + componentToHex(r) + componentToHex(g) + componentToHex(b);
}

export function rgbToHsl(r: number, g: number, b: number): HSLColor {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s: number, l = (max + min) / 2;

  if (max === min) {
    h = s = 0; // achromatic
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb(h: number, s: number, l: number): RGBColor {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return {
    r: Math.round(255 * f(0)),
    g: Math.round(255 * f(8)),
    b: Math.round(255 * f(4)),
  };
}

export function calculateBrightness(hexColor: string): number {
  const rgb = hexToRgb(hexColor);
  if (!rgb) return 0; // Default to dark if color is invalid
  // Formula for perceived brightness (standard)
  return (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
}

export function getContrastingTextColor(hexBgColor: string): string {
  const brightness = calculateBrightness(hexBgColor);
  return brightness > 128 ? '#000000' : '#FFFFFF'; // Threshold can be adjusted
}

// New helper function to resolve common Tailwind color classes to hex values
export function tailwindColorToHex(tailwindColorName: string): string | null {
    const commonColorMap: Record<string, string> = {
        'black': '#000000', 'white': '#FFFFFF',
        'transparent': 'transparent',
        // Grays (simplified - themes might use neutral, slate, zinc, stone too)
        'gray-50': '#F9FAFB', 'gray-100': '#F3F4F6', 'gray-200': '#E5E7EB',
        'gray-300': '#D1D5DB', 'gray-400': '#9CA3AF', 'gray-500': '#6B7280',
        'gray-600': '#4B5563', 'gray-700': '#374151', 'gray-800': '#1F2937', 'gray-900': '#111827',
        'slate-50': '#f8fafc', 'slate-100': '#f1f5f9', 'slate-200': '#e2e8f0',
        'slate-300': '#cbd5e1', 'slate-400': '#94a3b8', 'slate-500': '#64748b',
        'slate-600': '#475569', 'slate-700': '#334155', 'slate-800': '#1e293b', 'slate-900': '#0f172a',
        'neutral-50': '#fafafa', 'neutral-100': '#f5f5f5', 'neutral-200': '#e5e5e5',
        'neutral-300': '#d4d4d4', 'neutral-400': '#a3a3a3', 'neutral-500': '#737373',
        'neutral-600': '#525252', 'neutral-700': '#404040', 'neutral-800': '#262626', 'neutral-900': '#171717',
        // Reds
        'red-50': '#FEF2F2', 'red-100': '#FEE2E2', 'red-200': '#FECACA', 'red-300': '#FCA5A5', 'red-400': '#F87171',
        'red-500': '#EF4444', 'red-600': '#DC2626', 'red-700': '#B91C1C', 'red-800': '#991B1B', 'red-900': '#7F1D1D',
        // Oranges
        'orange-400':'#FB923C', 'orange-500':'#F97316', 'orange-600': '#EA580C', 'orange-700': '#C2410C', 'orange-800': '#9A3412',
        // Yellows / Amber
        'yellow-50': '#FFFBEB', 'yellow-100': '#FEF3C7', 'yellow-200': '#FDE68A', 'yellow-300': '#FCD34D',
        'yellow-400': '#FACC15', 'yellow-500': '#EAB308', 'yellow-600': '#CA8A04', 'yellow-700': '#B45309',
        'amber-400': '#FBBF24', 'amber-600': '#D97706',
        // Limes / Greens
        'lime-50': '#F7FEE7', 'lime-100': '#ECFCCB', 'lime-200': '#D9F99D', 'lime-300': '#BEF264', 'lime-400': '#A3E635',
        'lime-500': '#84CC16', 'lime-600': '#65A30D', 'lime-700': '#4D7C0F',
        'green-50': '#F0FDF4', 'green-100': '#DCFCE7', 'green-200': '#BBF7D0', 'green-300': '#86EFAC', 'green-400': '#4ADE80',
        'green-500': '#22C55E', 'green-600': '#16A34A', 'green-700': '#15803D', 'green-800': '#166534', 'green-900': '#14532D',
        // Teals / Cyans
        'teal-400': '#2DD4BF', 'teal-500': '#14B8A6',
        'cyan-400': '#22D3EE', 'cyan-500': '#06B6D4', 'cyan-600': '#0891B2',
        // Blues / Sky / Indigo
        'sky-200': '#BAE6FD', 'sky-300': '#7DD3FC', 'sky-700': '#0369A1',
        'blue-50': '#EFF6FF', 'blue-100': '#DBEAFE', 'blue-200': '#BFDBFE', 'blue-300': '#93C5FD', 'blue-400': '#60A5FA',
        'blue-500': '#3B82F6', 'blue-600': '#2563EB', 'blue-700': '#1D4ED8', 'blue-800': '#1E40AF', 'blue-900': '#1E3A8A',
        'indigo-50': '#EEF2FF', 'indigo-100': '#E0E7FF', 'indigo-200': '#C7D2FE', 'indigo-300': '#A5B4FC', 'indigo-400': '#818CF8',
        'indigo-500': '#6366F1', 'indigo-600': '#4F46E5', 'indigo-700': '#4338CA', 'indigo-800': '#3730A3', 'indigo-900': '#312E81', 'indigo-950': '#1E1B4B',
        // Purples
        'purple-50': '#FAF5FF', 'purple-100': '#F3E8FF', 'purple-200': '#E9D5FF', 'purple-300': '#D8B4FE', 'purple-400': '#C084FC',
        'purple-500': '#A855F7', 'purple-600': '#9333EA', 'purple-700': '#7E2DCC', 'purple-800': '#6B21A8', 'purple-900': '#581C87',
        // Pinks
        'pink-400': '#F472B6', 'pink-500': '#EC4899', 'pink-600': '#DB2777',
        // Theme specific from cardTitleBarClasses (add more as identified in themes)
        'fdf6e4': '#fdf6e4', // defaultTheme.light
        '4c1d95': '#4c1d95', // defaultTheme.dark header, also cardClasses
        'D2691E': '#D2691E', // defaultTheme.dark titleBar
        'red-800/80': '#991B1B', // vampireTheme.dark (solid version)
        'red-700/80': '#B91C1C', // vampireTheme.light (solid version)
        'lime-400/90': '#A3E635', // acidSlimeLight (solid version)
        'lime-600/80': '#4D7C0F', // acidSlimeDark (solid version for lime-600)
        'purple-400/80': '#C084FC', // purpleWitchLight (solid version)
        'purple-700/80': '#7E2DCC', // purpleWitchDark (solid version)
        '8B0000/95': '#8B0000', // oldScrollLight (solid version)
        '7B0000/95': '#7B0000', // oldScrollDark (solid version)
        'FFD1DC/90': '#FFD1DC', // kawaiiDreams (pastelPink, solid for title bar)
        'E87500/95': '#E87500', // pumpkinVinesLight (pumpkinOrange, solid)
        'CC5500/95': '#CC5500', // pumpkinVinesDark (burntOrange, solid for title bar)
        // comicStory themes use 'black' or 'white' which are already mapped
        'B2EBF2/80': '#B2EBF2', // necroIceLight (iceBlueMedium, solid)
        '00ACC1/80': '#00ACC1', // necroIceDark (iceBlueDark, solid)
        // Cyberpunk - title bar is a gradient, so direct bg mapping is complex.
        // It uses text-[${cyberPrimaryCyan}] or text-[${cyberLightAccentCyan}]
        // For cyberpunk, we might need a different strategy for tooltip bg if cardTitleBar is gradient
        // Or, we can pick one of the gradient stops if they are solid colors.
        // For now, Cyberpunk will fall back to the default dark/light tooltip if parsing gradient fails.
        '000A14': '#000A14', // A solid color from cyberpunk gradient
        'E8EEF2': '#E8EEF2', // A solid color from cyberpunk light gradient
        // Specific from themes
        'c7e8f8': '#c7e8f8', // default light body
        'A04800': '#A04800', // default dark body
        '0f0f0f': '#0f0f0f', // vampire dark body
        '1a1a1a': '#1a1a1a', // vampire light body
        'f0fff0': '#f0fff0', // acid light body
        '1a001a': '#1a001a', // acid dark body
        'f3e8ff': '#f3e8ff', // purpleWitch light body
        '1e102f': '#1e102f', // purpleWitch dark body
        'F5EFE1': '#F5EFE1', // oldScroll light body
        '2A1B17': '#2A1B17', // oldScroll dark body
        'FFFACD': '#FFFACD', // kawaiiDreams light body (pastelCream)
        '2C2A4A': '#2C2A4A', // kawaiiDreams dark body (darkBg)
        'FAF0E6': '#FAF0E6', // pumpkinVines light body (offWhite)
        // necroIce
        'F8F8F2': '#F8F8F2', // boneWhite
        '263238': '#263238', // nearBlack
        // cyberpunk
        '0A0F1A': '#0A0F1A', // cyberDarkBg
        'F0F8FF': '#F0F8FF'  // cyberLightBg
    };

    if (commonColorMap[tailwindColorName]) {
        return commonColorMap[tailwindColorName];
    }
    // Attempt to parse if it's a named color without shade e.g. "red"
    // This is very basic and would need more robust parsing for full Tailwind spec
    const simpleColors: Record<string, string> = { "red": "#EF4444", "green": "#22C55E", "blue":"#3B82F6"};
    if(simpleColors[tailwindColorName]) return simpleColors[tailwindColorName];

    console.warn(`tailwindColorToHex: Unmapped Tailwind color name "${tailwindColorName}"`);
    return null; // Unmapped
}
