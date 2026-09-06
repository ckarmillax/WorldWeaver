"""
Voice Service (TTS/STT local)
=============================
TTS via Kokoro-FastAPI (porta 8880, endpoint OpenAI /v1/audio/speech).
STT via openai-whisper CLI.

Voz padrao da Rina: af_nicole ; lang_code 'p' = portugues.
Qualquer voz pode falar qualquer idioma suportado (override de lang).
"""

import hashlib
import logging
import subprocess
import tempfile
import uuid
from pathlib import Path
from typing import List, Optional

import requests

from config import (
    KOKORO_URL, KOKORO_MODEL, KOKORO_TTS_VOICE, KOKORO_LANG,
    KOKORO_SPEED, KOKORO_RESPONSE_FORMAT, KOKORO_TIMEOUT,
    TTS_CACHE_DIR, WHISPER_MODEL, WHISPER_LANG, WHISPER_OUTPUT_DIR,
)

logger = logging.getLogger(__name__)

_CACHE_DIR = Path(TTS_CACHE_DIR)
_STT_DIR = Path(WHISPER_OUTPUT_DIR)


class VoiceService:
    """Gerencia TTS (Kokoro) e STT (Whisper)."""

    def __init__(self):
        _CACHE_DIR.mkdir(parents=True, exist_ok=True)
        _STT_DIR.mkdir(parents=True, exist_ok=True)

    # ---------- Kokoro ----------

    def health_check(self) -> dict:
        try:
            r = requests.get(f"{KOKORO_URL}/health", timeout=5)
            return {'status': 'ok' if r.ok else 'error', 'url': KOKORO_URL}
        except Exception as exc:  # noqa: BLE001
            return {'status': 'disconnected', 'url': KOKORO_URL, 'error': str(exc)}

    def list_voices(self) -> List[str]:
        """Lista vozes do Kokoro (se expor /v1/voices); senão, retorna a padrão."""
        try:
            r = requests.get(f"{KOKORO_URL}/v1/voices", timeout=5)
            if r.ok:
                data = r.json()
                # OpenAI-compat costuma retornar { data: [ {voice: "..."} ] }
                arr = data.get('data') if isinstance(data, dict) else None
                if isinstance(arr, list):
                    return [v.get('voice') or v for v in arr if isinstance(v, dict)]
                if isinstance(data, dict):
                    return list(data)
        except Exception as exc:  # noqa: BLE001
            logger.warning("Nao foi possivel listar vozes do Kokoro: %s", exc)
        return [KOKORO_TTS_VOICE]

    def tts(self, text: str, voice: Optional[str] = None, lang: Optional[str] = None,
            speed: Optional[float] = None) -> bytes:
        """Gera audio TTS via Kokoro. Retorna bytes do audio (mp3)."""
        voice = voice or KOKORO_TTS_VOICE
        lang = lang or KOKORO_LANG
        speed = speed if speed is not None else KOKORO_SPEED

        key = hashlib.sha256(f"{voice}|{lang}|{speed}|{text}".encode('utf-8')).hexdigest()
        cache_file = _CACHE_DIR / f"{key}.{KOKORO_RESPONSE_FORMAT}"
        if cache_file.exists():
            return cache_file.read_bytes()

        payload = {
            'model': KOKORO_MODEL,
            'input': text,
            'voice': voice,
            'response_format': KOKORO_RESPONSE_FORMAT,
            'speed': float(speed),
            'lang_code': lang,  # Kokoro: override de idioma (qualquer voz pode falar qualquer idioma)
        }
        resp = requests.post(
            f"{KOKORO_URL}/v1/audio/speech",
            json=payload,
            timeout=KOKORO_TIMEOUT,
        )
        resp.raise_for_status()
        audio = resp.content
        cache_file.write_bytes(audio)
        return audio

    # ---------- Whisper ----------

    def stt(self, audio_bytes: bytes, filename: str = 'audio') -> str:
        """Transcreve audio via openai-whisper CLI. Retorna texto."""
        suffix = Path(filename).suffix or '.wav'
        with tempfile.TemporaryDirectory() as tmp:
            in_path = Path(tmp) / f"{uuid.uuid4().hex}{suffix}"
            in_path.write_bytes(audio_bytes)
            out_txt = in_path.with_suffix('.txt')
            cmd = [
                'whisper', str(in_path),
                '--model', WHISPER_MODEL,
                '--language', WHISPER_LANG,
                '--output_format', 'txt',
                '--output_dir', tmp,
                '--fp16', 'False',
            ]
            try:
                proc = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
            except FileNotFoundError:
                raise RuntimeError(
                    "openai-whisper nao encontrado no PATH. Instale com 'pip install openai-whisper' "
                    "ou rode o backend pelo ambiente correto."
                )
            if proc.returncode != 0 or not out_txt.exists():
                logger.error("Whisper falhou: %s", proc.stderr[-500:])
                raise RuntimeError("Falha ao transcrever audio com Whisper.")
            return out_txt.read_text(encoding='utf-8', errors='ignore').strip()


_singleton: Optional[VoiceService] = None


def get_voice_service() -> VoiceService:
    global _singleton
    if _singleton is None:
        _singleton = VoiceService()
    return _singleton
