/**
 * Design Tokens — WorldWeaver
 * 
 * Tokens de design unificados para garantir consistência visual
 * entre os 10 temas. As cores são definidas por tema; os tokens
 * definem raio, sombras, espaçamento, tipografia e animações.
 * 
 * Princípio: os temas definem CORES; os tokens definem FORMA.
 */

export interface DesignTokens {
  // Border radius
  radius: {
    none: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    full: string;
  };
  
  // Shadows (box-shadow)
  shadow: {
    none: string;
    sm: string;
    md:    string;
    lg: string;
    xl: string;
  };
  
  // Typography scale
  text: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
  };
  
  // Font weights
  weight: {
    normal: string;
    medium: string;
    semibold: string;
    bold: string;
  };
  
  // Spacing scale
  space: {
    0: string;
    1: string;
    2: string;
    3: string;
    4: string;
    5: string;
    6: string;
    8: string;
    10: string;
    12: string;
    16: string;
  };
  
  // Transitions
  transition: {
    fast: string;
    base: string;
    slow: string;
  };
  
  // Z-index scale
  zIndex: {
    base: number;
    dropdown: number;
    sticky: number;
    fixed: number;
    modal: number;
    toast: number;
    tooltip: number;
  };
}

/**
 * Tokens padrão — baseados no estilo retro do defaultTheme.
 * Cada tema pode sobrescrever valores específicos.
 */
export const defaultDesignTokens: DesignTokens = {
  radius: {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full',
  },
  
  shadow: {
    none: 'shadow-none',
    sm: 'shadow-[1px_1px_0px_0px_black]',
    md: 'shadow-[2px_2px_0px_0px_black]',
    lg: 'shadow-[5px_5px_0px_0px_black]',
    xl: 'shadow-[8px_8px_0px_0px_black]',
  },
  
  text: {
    xs: 'text-xs',
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
    '2xl': 'text-2xl',
    '3xl': 'text-3xl',
  },
  
  weight: {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
  },
  
  space: {
    0: '0',
    1: '0.25rem',
    2: '0.5rem',
    3: '0.75rem',
    4: '1rem',
    5: '1.25rem',
    6: '1.5rem',
    8: '2rem',
    10: '2.5rem',
    12: '3rem',
    16: '4rem',
  },
  
  transition: {
    fast: 'transition-all duration-150 ease-in-out',
    base: 'transition-all duration-200 ease-in-out',
    slow: 'transition-all duration-300 ease-in-out',
  },
  
  zIndex: {
    base: 0,
    dropdown: 10,
    sticky: 50,
    fixed: 100,
    modal: 500,
    toast: 9999,
    tooltip: 1000,
  },
};
