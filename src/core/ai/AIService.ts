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

export interface AIChatResponse {
  response: string;
  context_used: boolean;
  sources: Array<{ id: string; score: number; type: string }>;
}

export interface AISearchResponse {
  results: Array<{ id: string; score: number; metadata: Record<string, unknown> }>;
  count: number;
}

export interface AIServiceConfig {
  baseUrl?: string;
  apiKey?: string;
  model?: string;
}

export interface IAService {
  /** Verifica se o backend de IA está acessível (offline → false). */
  isAvailable(): Promise<boolean>;

  /** Chat genérico (Rina, RAG, roleplay). */
  chat(messages: AIChatMessage[], options?: { model?: string; temperature?: number }): Promise<AIChatResult>;

  /** Embeddings para busca semântica (FAISS no backend). */
  embed(texts: string[]): Promise<number[][]>;

  /** Chat simplificado com Rina (RAG). */
  chatWithRina(message: string, useRag?: boolean): Promise<AIChatResponse>;

  /** Busca semântica FAISS. */
  search(query: string, topK?: number): Promise<AISearchResponse>;

  /** Indexa um documento no FAISS. */
  indexDocument(docId: string, text: string, metadata?: Record<string, unknown>): Promise<boolean>;

  /** Estatísticas do backend. */
  getStats(): Promise<Record<string, unknown>>;

  /** Reseta o cache de disponibilidade (útil após iniciar o backend). */
  resetAvailability(): void;
}
