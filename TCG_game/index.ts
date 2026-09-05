// TCG_game/index.ts — porta pública do módulo CardWeaver Studio.
export { default as TCGStudioApp } from './TCGStudioApp';
export {
  clearAllTCGData,
  STORES,
  openDB as tcgOpenDB,
  loadDataList,
} from './tcg_services/indexedDBService';
export type { Card as TCGCard } from './tcg_types';
