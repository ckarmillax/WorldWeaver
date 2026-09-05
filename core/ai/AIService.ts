// core/ai/AIService.ts
//
// Contrato único para IA local (Fase 5). O backend Flask + Ollama
// implementará este contrato; os módulos do frontend nunca falam
// diretamente com o Ollama — falam com um AIService.
export type AIChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

export type AIChatResult = {
  text: string;
  model: string;
  tokens?: number;
};

export interface IAService {
  /** Verifica se o backend de IA está acessível (offline → false). */
  isAvailable(): Promise<boolean>;

  /** Chat genérico (Rina, RAG, roleplay). */
  chat(messages: AIChatMessage[], options?: { model?: string; temperature?: number }): Promise<AIChatResult>;

  /** Embeddings para busca semântica (FAISS no backend). */
  embed(texts: string[]): Promise<number[][]>;
}
