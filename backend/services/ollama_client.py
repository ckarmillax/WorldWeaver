"""
Ollama Client Service
====================
Gerencia toda comunicação com o servidor Ollama local.
Handles: chat, embeddings, model validation.
"""

import requests
import logging
from typing import Optional, List, Dict, Any
from tenacity import retry, stop_after_attempt, wait_exponential

from config import (
    OLLAMA_HOST, OLLAMA_MODEL_CHAT, OLLAMA_MODEL_EMBEDDING,
    OLLAMA_TIMEOUT, OLLAMA_EMBEDDING_TIMEOUT
)

logger = logging.getLogger(__name__)


class OllamaClient:
    """Cliente para interagir com o servidor Ollama local."""
    
    def __init__(self, host: str = OLLAMA_HOST):
        self.host = host
        self.base_url = f"{host}/api"
        self.chat_model = OLLAMA_MODEL_CHAT
        self.embedding_model = OLLAMA_MODEL_EMBEDDING
        self._validate_connection()

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
    def _validate_connection(self) -> bool:
        """Valida conexão com Ollama. Raises ConnectionError se falhar."""
        try:
            response = requests.get(f"{self.host}/api/tags", timeout=5)
            response.raise_for_status()
            models = response.json().get('models', [])
            model_names = [m.get('name', '') for m in models]
            logger.info(f"✓ Ollama conectado. Modelos: {model_names}")
            return True
        except Exception as e:
            logger.error(f"✗ Falha ao conectar Ollama: {e}")
            raise ConnectionError(f"Ollama não acessível em {self.host}")

    @retry(stop=stop_after_attempt(2), wait=wait_exponential(multiplier=1, min=1, max=5))
    def generate_chat(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.7,
        top_p: float = 0.9,
        max_tokens: Optional[int] = None
    ) -> Dict[str, Any]:
        """Gera resposta de chat via Ollama."""
        payload = {
            'model': self.chat_model,
            'messages': messages,
            'stream': False,
            'options': {
                'temperature': temperature,
                'top_p': top_p,
            }
        }
        if max_tokens:
            payload['options']['num_predict'] = max_tokens

        response = requests.post(
            f"{self.base_url}/chat",
            json=payload,
            timeout=OLLAMA_TIMEOUT
        )
        response.raise_for_status()
        return response.json()

    def generate_embedding(self, text: str) -> List[float]:
        """Gera embedding para um texto via Ollama."""
        response = requests.post(
            f"{self.base_url}/embeddings",
            json={
                'model': self.embedding_model,
                'prompt': text
            },
            timeout=OLLAMA_EMBEDDING_TIMEOUT
        )
        response.raise_for_status()
        return response.json()['embedding']

    def generate_embeddings_batch(self, texts: List[str]) -> List[List[float]]:
        """Gera embeddings para uma lista de textos (um por vez via API Ollama)."""
        embeddings = []
        for text in texts:
            try:
                emb = self.generate_embedding(text)
                embeddings.append(emb)
            except Exception as e:
                logger.warning(f"Falha ao gerar embedding: {e}")
                embeddings.append(None)
        return embeddings

    def health_check(self) -> Dict[str, Any]:
        """Retorna status do Ollama."""
        try:
            response = requests.get(f"{self.host}/api/tags", timeout=3)
            models = response.json().get('models', [])
            return {
                'status': 'connected',
                'models': [m.get('name', '') for m in models],
                'chat_model': self.chat_model,
                'embedding_model': self.embedding_model,
            }
        except Exception:
            return {'status': 'disconnected', 'models': []}


# Singleton
_ollama_client: Optional[OllamaClient] = None


def get_ollama_client() -> OllamaClient:
    """Retorna instância singleton do OllamaClient."""
    global _ollama_client
    if _ollama_client is None:
        _ollama_client = OllamaClient()
    return _ollama_client
