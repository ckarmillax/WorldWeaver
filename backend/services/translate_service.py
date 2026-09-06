"""
Translate Service (traducao local via TranslateGemma -> Ollama)
"""
import logging
from typing import Optional

import requests

from config import OLLAMA_HOST, OLLAMA_MODEL_TRANSLATE, OLLAMA_TIMEOUT

logger = logging.getLogger(__name__)


def translate(text: str, target: str = "Português"):
    """Traduz 'text' para 'target' usando TranslateGemma local."""
    prompt = (
        "You are a translation engine. Translate the text to " + target +
        ". Return ONLY the translation, nothing else.\n\nText: " + text
    )
    try:
        resp = requests.post(
            f"{OLLAMA_HOST}/api/chat",
            json={
                "model": OLLAMA_MODEL_TRANSLATE,
                "messages": [{"role": "user", "content": prompt}],
                "stream": False,
                "options": {"temperature": 0.2, "num_predict": 500},
            },
            timeout=OLLAMA_TIMEOUT,
        )
        resp.raise_for_status()
        return (resp.json().get("message") or {}).get("content", "").strip()
    except Exception as exc:
        logger.warning("Traducao indisponivel: %s", exc)
        raise RuntimeError(f"Traducao indisponivel (Ollama offline ou modelo {OLLAMA_MODEL_TRANSLATE} ausente): {exc}")
