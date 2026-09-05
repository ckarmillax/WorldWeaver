/**
 * Texturas CSS por tema — WorldWeaver
 * 
 * Cada tema pode aplicar texturas sutis via CSS puro (sem imagens pesadas).
 * São classes utilitárias que adicionam grain, scanlines, pergaminho, etc.
 * 
 * Princípio: texturas são DECORAÇÃO, não conteúdo. Não afetam layout.
 */

export type TextureType = 
  | 'none'
  | 'grain'           // Ruído sutil (retro, cyberpunk)
  | 'scanlines'       // Linhas de scan (cyberpunk, acid)
  | 'parchment'       // Pergaminho envelhecido (old scroll)
  | 'paper'           // Textura de papel (comic, default)
  | 'glitch'          // Efeito glitch (cyberpunk)
  | 'bokeh'           // Círculos desfocados (kawaii)
  | 'fog'             // Névoa (necro ice, vampire)
  | 'stars'           // Estrelas sutis (witch, vampire)
  | 'pumpkin'         // Textura orgânica (pumpkin vines)
  | 'slime'           // Gotas de slime (acid slime)
  | 'lace'            // Rendado gótico (vampire)
  | 'magic';          // Brilhos mágicos (witch)

export interface TextureConfig {
  type: TextureType;
  opacity: number;      // 0-100
  className: string;    // Classes Tailwind/custom aplicadas
}

/**
 * Retorna as classes CSS para uma textura específica.
 * Aplicar via className no elemento container do tema.
 */
export function getTextureClasses(type: TextureType): string {
  switch (type) {
    case 'grain':
      return 'texture-grain';
    case 'scanlines':
      return 'texture-scanlines';
    case 'parchment':
      return 'texture-parchment';
    case 'paper':
      return 'texture-paper';
    case 'glitch':
      return 'texture-glitch';
    case 'bokeh':
      return 'texture-bokeh';
    case 'fog':
      return 'texture-fog';
    case 'stars':
      return 'texture-stars';
    case 'pumpkin':
      return 'texture-pumpkin';
    case 'slime':
      return 'texture-slime';
    case 'lace':
      return 'texture-lace';
    case 'magic':
      return 'texture-magic';
    case 'none':
    default:
      return '';
  }
}

/**
 * Mapeia cada tema para sua textura padrão.
 * Usado pelo ThemeProvider para aplicar automaticamente.
 */
export const themeTextureMap: Record<string, TextureType> = {
  'Retro Default': 'paper',
  'Acid Slime': 'slime',
  'Comic Story': 'paper',
  'Cyberpunk World': 'scanlines',
  'Kawaii Dreams': 'bokeh',
  'Necro Ice': 'fog',
  'Old Scroll': 'parchment',
  'Pumpkin Vines': 'pumpkin',
  'Purple Witch': 'magic',
  'Vampire': 'lace',
};
