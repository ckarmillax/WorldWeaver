// core/ai — Serviços de IA local (Ollama/RAG/FAISS)
//
// O frontend NUNCA fala diretamente com o Ollama.
// Ele usa um IAService, que pode ser:
//   - ApiProvider: comunica com o backend Flask local (Fase 5+)
//   - Futuro LocalAIAdapter: Ollama direto via Tauri sidecar
//
// Se o backend não responde, o app continua 100% local (IndexedDB).

export type {
  AIChatMessage,
  AIChatResult,
  AIChatResponse,
  AISearchResponse,
  AIServiceConfig,
  IAService,
} from '@/core/ai/AIService';

export { ApiProvider } from '@/core/ai/ApiProvider';
