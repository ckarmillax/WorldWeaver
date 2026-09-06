"""
Rina Chat Service
=================
Serviço de chat com RAG (Retrieval-Augmented Generation).
Usa busca semântica para contextualizar respostas do Ollama.
"""

import logging
from typing import List, Dict, Any, Optional

from services.ollama_client import get_ollama_client
from services.semantic_search import get_semantic_search_service

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """Você é Rina, a assistente de WorldWeaver — um aplicativo de worldbuilding.
Você ajuda criadores a desenvolver mundos, personagens, culturas e histórias.
Seja criativa, detalhada e sempre em português brasileiro.
Use o contexto fornecido para dar respostas mais precisas e relevantes."""

CONTEXT_TEMPLATE = """## Contexto do mundo do usuário:
{context}

## Pergunta:
{question}"""


class RinaChatService:
    """Serviço de chat RAG — busca contexto + gera resposta via Ollama."""
    
    def __init__(self):
        self.ollama = get_ollama_client()
        self.search_service = get_semantic_search_service()
    
    def chat(self, message: str, use_rag: bool = True, system_prompt: Optional[str] = None,
                 history: Optional[List[Dict[str, str]]] = None,
                 lore_context: Optional[str] = None) -> Dict[str, Any]:
        """
        Gera resposta da Rina.

        Args:
            message: Pergunta do usuário
            use_rag: Se True, busca contexto semântico antes de responder
            system_prompt: Sobrescreve o prompt de sistema (personalidade da Rina)
            history: Mensagens anteriores (role user/assistant) p/ manter contexto
            lore_context: Texto injetado do lorebook (palavras-chave do usuário)

        Returns:
            Dict com 'response', 'context_used' e 'sources'
        """
        try:
            context = ""
            sources = []
            
            if use_rag:
                search_results = self.search_service.search(message, top_k=5)
                if search_results:
                    context_parts = []
                    for result in search_results:
                        meta = result.get('metadata', {})
                        text = meta.get('text', '')
                        if text:
                            context_parts.append(text)
                            sources.append({
                                'id': result['id'],
                                'score': result['score'],
                                'type': meta.get('type', 'unknown')
                            })
                    context = "\n\n".join(context_parts)
            
            if context:
                prompt = CONTEXT_TEMPLATE.format(context=context, question=message)
            else:
                prompt = message
            if lore_context:
                prompt = "[Lorebook]\n" + lore_context + "\n\n" + prompt
            
            messages: List[Dict[str, str]] = [
                {'role': 'system', 'content': system_prompt or SYSTEM_PROMPT},
            ]
            if history:
                for h in history[-12:]:
                    role = h.get('role')
                    if role in ('user', 'assistant') and h.get('content'):
                        messages.append({'role': role, 'content': h['content'][:2000]})
            messages.append({'role': 'user', 'content': prompt})
            
            result = self.ollama.generate_chat(messages, temperature=0.7)
            response = result.get('message', {}).get('content', '')
            
            return {
                'response': response,
                'context_used': bool(context),
                'sources': sources,
            }
            
        except Exception as e:
            logger.error(f"Falha no chat RAG: {e}")
            return {
                'response': f"Desculpe, ocorreu um erro ao processar sua mensagem: {str(e)}",
                'context_used': False,
                'sources': [],
            }
    
    def index_world_content(self, world_id: str, content_type: str, text: str, metadata: Optional[Dict] = None) -> bool:
        """Indexa conteúdo de um mundo para busca futura."""
        meta = metadata or {}
        meta['type'] = content_type
        meta['text'] = text
        doc_id = f"{world_id}:{content_type}"
        return self.search_service.index_document(doc_id, text, meta)


_rina_chat_service: Optional[RinaChatService] = None


def get_rina_chat_service() -> RinaChatService:
    """Retorna instância singleton do RinaChatService."""
    global _rina_chat_service
    if _rina_chat_service is None:
        _rina_chat_service = RinaChatService()
    return _rina_chat_service
