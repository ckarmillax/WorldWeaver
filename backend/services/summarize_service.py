"""
Summarize Service (transformers / HuggingFace local).
Usa facebook/bart-large-cnn (ou pegasus-xsum) do cache HF em ~/.cache/huggingface.
Lazy-load do pipeline; requer `transformers` + `torch` no ambiente do backend.
"""
import logging
from typing import Optional

from config import SUMMARIZER_MODEL, SUMMARIZER_MAX, SUMMARIZER_MIN

logger = logging.getLogger(__name__)

_pipeline = None


def _get_pipeline():
    global _pipeline
    if _pipeline is None:
        try:
            from transformers import pipeline
        except ImportError as exc:
            raise RuntimeError(
                "transformers nao instalado. Instale no venv do backend: "
                "pip install transformers torch"
            ) from exc
        _pipeline = pipeline("summarization", model=SUMMARIZER_MODEL)
    return _pipeline


def summarize_text(text: str):
    """Resume 'text' via BART/Pegasus local."""
    if not text or not text.strip():
        raise ValueError("Texto vazio.")
    pipe = _get_pipeline()
    # BART lida com ~1024 tokens; trunca para nao estourar
    chunk = text[:6000]
    res = pipe(
        chunk,
        max_length=SUMMARIZER_MAX,
        min_length=SUMMARIZER_MIN,
        do_sample=False,
    )
    if isinstance(res, list) and res and "summary_text" in res[0]:
        return res[0]["summary_text"].strip()
    return str(res).strip()
