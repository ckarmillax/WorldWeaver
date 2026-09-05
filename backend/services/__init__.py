"""
WorldWeaver Backend — Serviços
================================
Serviços de IA local: Ollama, Embeddings, Busca Semântica, Chat RAG.
"""

from .ollama_client import OllamaClient, get_ollama_client
from .embedding_service import EmbeddingService, get_embedding_service
from .semantic_search import SemanticSearchService, get_semantic_search_service
from .rina_chat import RinaChatService, get_rina_chat_service

__all__ = [
    'OllamaClient', 'get_ollama_client',
    'EmbeddingService', 'get_embedding_service',
    'SemanticSearchService', 'get_semantic_search_service',
    'RinaChatService', 'get_rina_chat_service',
]
