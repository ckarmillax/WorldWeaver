/**
 * ApiProvider — Comunicação com o backend local (Flask)
 * ======================================================
 * Quando o backend está rodando (Tauri sidecar ou manual),
 * o frontend usa este provider para acessar IA (Ollama/RAG/FAISS).
 * Se o backend não responde, o app continua 100% local (IndexedDB).
 */

import type { IAService, AIServiceConfig, AIChatResponse, AISearchResponse, AIChatMessage, AIChatResult } from '@/core/ai/AIService';

const API_BASE_URL = 'http://127.0.0.1:5000';

export class ApiProvider implements IAService {
  private baseUrl: string;
  private available: boolean | null = null;

  constructor(config?: AIServiceConfig) {
    this.baseUrl = config?.baseUrl || API_BASE_URL;
  }

  /** Verifica se o backend está acessível (cacheado após primeira consulta) */
  async isAvailable(): Promise<boolean> {
    if (this.available !== null) return this.available;
    try {
      const response = await fetch(`${this.baseUrl}/api/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(2000),
      });
      this.available = response.ok;
    } catch {
      this.available = false;
    }
    return this.available;
  }

  /** Chat genérico (compatível com IAService) */
  async chat(messages: AIChatMessage[], options?: { model?: string; temperature?: number }): Promise<AIChatResult> {
    const response = await fetch(`${this.baseUrl}/api/chat/generic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, ...options }),
    });
    if (!response.ok) {
      throw new Error(`Erro no chat: ${response.status}`);
    }
    return response.json();
  }

  /** Embeddings para busca semântica */
  async embed(texts: string[]): Promise<number[][]> {
    const response = await fetch(`${this.baseUrl}/api/embed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts }),
    });
    if (!response.ok) {
      throw new Error(`Erro no embed: ${response.status}`);
    }
    const result = await response.json();
    return result.embeddings;
  }

  /** Chat com Rina (RAG) */
  async chatWithRina(message: string, useRag: boolean = true): Promise<AIChatResponse> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, use_rag: useRag }),
    });
    if (!response.ok) {
      throw new Error(`Erro no chat: ${response.status}`);
    }
    return response.json();
  }

  /** Busca semântica FAISS */
  async search(query: string, topK: number = 10): Promise<AISearchResponse> {
    const response = await fetch(`${this.baseUrl}/api/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, top_k: topK }),
    });
    if (!response.ok) {
      throw new Error(`Erro na busca: ${response.status}`);
    }
    return response.json();
  }

  /** Indexa um documento no FAISS */
  async indexDocument(docId: string, text: string, metadata?: Record<string, unknown>): Promise<boolean> {
    const response = await fetch(`${this.baseUrl}/api/index`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc_id: docId, text, metadata }),
    });
    if (!response.ok) return false;
    const result = await response.json();
    return result.success;
  }

  /** Estatísticas do backend */
  async getStats(): Promise<Record<string, unknown>> {
    const response = await fetch(`${this.baseUrl}/api/search/stats`);
    if (!response.ok) return {};
    return response.json();
  }

  /** Reseta o cache de disponibilidade (útil após iniciar o backend) */
  resetAvailability(): void {
    this.available = null;
  }
}
