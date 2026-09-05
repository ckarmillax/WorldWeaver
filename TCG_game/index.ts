// TCG_game/index.ts — porta pública do módulo CardWeaver Studio.
export { default as TCGStudioApp } from '@/TCG_game/TCGStudioApp';
export {
  clearAllTCGData,
  STORES,
  openDB as tcgOpenDB,
  loadDataList,
} from '@/TCG_game/tcg_services/indexedDBService';
export type { Card as TCGCard } from '@/TCG_game/tcg_types';
