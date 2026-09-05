"""
Embedding Service with FAISS
============================
Gerencia embeddings semânticos e índice FAISS para busca rápida.
"""

import json
import pickle
import logging
from typing import List, Dict, Tuple, Optional, Any
from pathlib import Path
from datetime import datetime

import numpy as np
import faiss

from config import (
    FAISS_INDEX_PATH, FAISS_IDS_PATH, FAISS_METADATA_PATH,
    EMBEDDING_DIMENSION, SEMANTIC_SEARCH_TOP_K, SEMANTIC_SEARCH_THRESHOLD,
    EMBEDDING_CACHE_TTL, EMBEDDING_CACHE_MAX_SIZE
)
from services.ollama_client import get_ollama_client

logger = logging.getLogger(__name__)


class EmbeddingCache:
    """Cache em memória para embeddings já calculados."""
    
    def __init__(self, max_size: int = EMBEDDING_CACHE_MAX_SIZE):
        self.cache: Dict[str, Tuple[List[float], float]] = {}
        self.max_size = max_size

    def get(self, text: str) -> Optional[List[float]]:
        if text in self.cache:
            embedding, timestamp = self.cache[text]
            age = datetime.now().timestamp() - timestamp
            if age < EMBEDDING_CACHE_TTL:
                return embedding
            del self.cache[text]
        return None

    def set(self, text: str, embedding: List[float]) -> None:
        if len(self.cache) >= self.max_size:
            oldest_key = min(self.cache.keys(), key=lambda k: self.cache[k][1])
            del self.cache[oldest_key]
        self.cache[text] = (embedding, datetime.now().timestamp())

    def clear(self) -> None:
        self.cache.clear()


class EmbeddingService:
    """Serviço para gerenciar embeddings e índices FAISS."""
    
    def __init__(self):
        self.ollama = get_ollama_client()
        self.cache = EmbeddingCache()
        self.index: Optional[faiss.IndexFlatL2] = None
        self.ids: List[str] = []
        self.metadata: Dict[str, Dict[str, Any]] = {}
        self._ensure_data_dir()
        self._load_or_create_index()

    def _ensure_data_dir(self) -> None:
        Path(FAISS_INDEX_PATH).parent.mkdir(parents=True, exist_ok=True)

    def _load_or_create_index(self) -> None:
        try:
            if Path(FAISS_INDEX_PATH).exists():
                self.index = faiss.read_index(FAISS_INDEX_PATH)
                with open(FAISS_IDS_PATH, 'rb') as f:
                    self.ids = pickle.load(f)
                with open(FAISS_METADATA_PATH, 'r') as f:
                    self.metadata = json.load(f)
                logger.info(f"✓ FAISS index carregado: {len(self.ids)} vetores")
            else:
                self.index = faiss.IndexFlatL2(EMBEDDING_DIMENSION)
                logger.info("✓ Novo índice FAISS criado")
        except Exception as e:
            logger.warning(f"Falha ao carregar FAISS: {e}")
            self.index = faiss.IndexFlatL2(EMBEDDING_DIMENSION)
            self.ids = []
            self.metadata = {}

    def _save_index(self) -> None:
        try:
            faiss.write_index(self.index, FAISS_INDEX_PATH)
            with open(FAISS_IDS_PATH, 'wb') as f:
                pickle.dump(self.ids, f)
            with open(FAISS_METADATA_PATH, 'w') as f:
                json.dump(self.metadata, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.error(f"Falha ao salvar FAISS: {e}")

    def embed_text(self, text: str) -> List[float]:
        cached = self.cache.get(text)
        if cached:
            return cached
        embedding = self.ollama.generate_embedding(text)
        self.cache.set(text, embedding)
        return embedding

    def add_document(self, doc_id: str, text: str, metadata: Optional[Dict] = None) -> None:
        try:
            embedding = self.embed_text(text)
            vector = np.array([embedding], dtype=np.float32)
            self.index.add(vector)
            self.ids.append(doc_id)
            self.metadata[doc_id] = metadata or {}
            self._save_index()
        except Exception as e:
            logger.error(f"Falha ao adicionar documento {doc_id}: {e}")

    def search(self, query: str, top_k: int = SEMANTIC_SEARCH_TOP_K) -> List[Dict[str, Any]]:
        if self.index.ntotal == 0:
            return []
        try:
            query_embedding = self.embed_text(query)
            query_vector = np.array([query_embedding], dtype=np.float32)
            distances, indices = self.index.search(query_vector, min(top_k, self.index.ntotal))
            results = []
            for dist, idx in zip(distances[0], indices[0]):
                if idx < 0 or idx >= len(self.ids):
                    continue
                doc_id = self.ids[idx]
                score = 1.0 / (1.0 + float(dist))
                if score >= SEMANTIC_SEARCH_THRESHOLD:
                    results.append({'id': doc_id, 'score': score, 'metadata': self.metadata.get(doc_id, {})})
            return sorted(results, key=lambda x: x['score'], reverse=True)
        except Exception as e:
            logger.error(f"Falha na busca semântica: {e}")
            return []

    def get_stats(self) -> Dict[str, Any]:
        return {
            'total_documents': self.index.ntotal if self.index else 0,
            'dimension': EMBEDDING_DIMENSION,
            'cached_embeddings': len(self.cache.cache),
        }


_embedding_service: Optional[EmbeddingService] = None


def get_embedding_service() -> EmbeddingService:
    global _embedding_service
    if _embedding_service is None:
        _embedding_service = EmbeddingService()
    return _embedding_service
