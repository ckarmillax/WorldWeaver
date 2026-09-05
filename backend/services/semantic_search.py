"""
Semantic Search Service
=======================
Busca semântica sobre documentos indexados no FAISS.
Suporta indexação de mundos, personagens, criaturas, etc.
"""

import logging
from typing import List, Dict, Any, Optional

from services.embedding_service import get_embedding_service

logger = logging.getLogger(__name__)


class SemanticSearchService:
    """Serviço de busca semântica usando FAISS + embeddings Ollama."""
    
    def __init__(self):
        self.embedding_service = get_embedding_service()
    
    def index_document(self, doc_id: str, text: str, metadata: Optional[Dict] = None) -> bool:
        """Indexa um documento para busca semântica."""
        try:
            self.embedding_service.add_document(doc_id, text, metadata)
            return True
        except Exception as e:
            logger.error(f"Falha ao indexar {doc_id}: {e}")
            return False
    
    def search(self, query: str, top_k: int = 10) -> List[Dict[str, Any]]:
        """Busca documentos semanticamente similares à query."""
        return self.embedding_service.search(query, top_k)
    
    def get_stats(self) -> Dict[str, Any]:
        """Retorna estatísticas do índice."""
        return self.embedding_service.get_stats()


_semantic_search_service: Optional[SemanticSearchService] = None


def get_semantic_search_service() -> SemanticSearchService:
    """Retorna instância singleton do SemanticSearchService."""
    global _semantic_search_service
    if _semantic_search_service is None:
        _semantic_search_service = SemanticSearchService()
    return _semantic_search_service
