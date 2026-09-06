// core/data/index.ts — porta pública da camada de dados.
//
// Fase 5: aqui entra a seleção dinâmica —
//   se o backend local (http://localhost:5000) responder → ApiProvider
//   senão → indexedDBProvider (padrão local-first, sempre disponível).
// Por enquanto, o IndexedDB é a única implementação ativa.
export type { IDataProvider } from '@/core/data/IDataProvider';
export {
  indexedDBProvider,
  STORE_NAMES,
} from '@/core/data/IndexedDBProvider';
export type { StoreNameValue } from '@/core/data/IndexedDBProvider';
