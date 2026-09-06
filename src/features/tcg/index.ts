// TCG_game/index.ts — porta pública do módulo CardWeaver Studio.
export { default as TCGStudioApp } from '@/features/tcg/TCGStudioApp';
export {
  clearAllTCGData,
  STORES,
  openDB as tcgOpenDB,
  loadDataList,
} from '@/features/tcg/tcg_services/indexedDBService';
export type { Card as TCGCard } from '@/features/tcg/tcg_types';
