import { getTextureClasses, type TextureType } from '../../core/design/textures';

interface TextureOverlayProps {
  themeName: string;
  textureMap: Record<string, TextureType>;
}

/**
 * Retorna a classe de textura para o tema atual.
 * Usado pelo ThemeProvider para aplicar textura via className.
 */
export function getThemeTextureClass(themeName: string, textureMap: Record<string, TextureType>): string {
  const texture = textureMap[themeName] || 'none';
  return getTextureClasses(texture);
}

// Re-export para conveniência
export { getTextureClasses, type TextureType } from '../../core/design/textures';
export { themeTextureMap } from '../../core/design/textures';
