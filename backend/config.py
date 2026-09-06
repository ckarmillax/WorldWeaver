"""
WorldWeaver Backend — Configuração
===================================
Centraliza todas as configurações do backend via variáveis de ambiente.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Carrega .env se existir
load_dotenv()

# Diretório base do backend
BASE_DIR = Path(__file__).parent

# ========== Flask ==========
FLASK_HOST = os.getenv('FLASK_HOST', '127.0.0.1')
FLASK_PORT = int(os.getenv('FLASK_PORT', 5000))
FLASK_DEBUG = os.getenv('FLASK_DEBUG', 'false').lower() == 'true'
SECRET_KEY = os.getenv('SECRET_KEY', 'worldweaver-dev-key-change-in-production')

# ========== Banco de dados ==========
DATABASE_URL = os.getenv('DATABASE_URL', f'sqlite:///{BASE_DIR / "instance" / "worldweaver.db"}')
SQLALCHEMY_TRACK_MODIFICATIONS = False

# ========== Ollama ==========
OLLAMA_HOST = os.getenv('OLLAMA_HOST', 'http://localhost:11434')
OLLAMA_MODEL_CHAT = os.getenv('OLLAMA_MODEL_CHAT', 'llama3.2:latest')
OLLAMA_MODEL_EMBEDDING = os.getenv('OLLAMA_MODEL_EMBEDDING', 'nomic-embed-text:latest')
OLLAMA_TIMEOUT = int(os.getenv('OLLAMA_TIMEOUT', 120))
OLLAMA_EMBEDDING_TIMEOUT = int(os.getenv('OLLAMA_EMBEDDING_TIMEOUT', 30))

# ========== FAISS ==========
FAISS_INDEX_PATH = os.getenv('FAISS_INDEX_PATH', str(BASE_DIR / 'data' / 'faiss_index.bin'))
FAISS_IDS_PATH = os.getenv('FAISS_IDS_PATH', str(BASE_DIR / 'data' / 'faiss_ids.pkl'))
FAISS_METADATA_PATH = os.getenv('FAISS_METADATA_PATH', str(BASE_DIR / 'data' / 'faiss_metadata.json'))
EMBEDDING_DIMENSION = int(os.getenv('EMBEDDING_DIMENSION', 768))
SEMANTIC_SEARCH_TOP_K = int(os.getenv('SEMANTIC_SEARCH_TOP_K', 10))
SEMANTIC_SEARCH_THRESHOLD = float(os.getenv('SEMANTIC_SEARCH_THRESHOLD', 0.7))

# ========== Cache ==========
EMBEDDING_CACHE_TTL = int(os.getenv('EMBEDDING_CACHE_TTL', 3600))  # 1 hora
EMBEDDING_CACHE_MAX_SIZE = int(os.getenv('EMBEDDING_CACHE_MAX_SIZE', 10000))

# ========== Logs ==========
LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
LOG_FORMAT = '%(asctime)s - %(name)s - %(levelname)s - %(message)s'

# ========== Kokoro (TTS) / Whisper (STT) — voz ==========
# Kokoro-FastAPI roda na porta 8880 (uvicorn api.src.main:app --port 8880).
# Voz padrão da Rina = 'af_nicole'; 'lang_code' = 'p' = português.
KOKORO_URL = os.getenv('KOKORO_URL', 'http://127.0.0.1:8880')
KOKORO_MODEL = os.getenv('KOKORO_MODEL', 'kokoro')
KOKORO_TTS_VOICE = os.getenv('KOKORO_TTS_VOICE', 'af_nicole')
KOKORO_LANG = os.getenv('KOKORO_LANG', 'p')          # 'p' = português (Kokoro)
KOKORO_SPEED = float(os.getenv('KOKORO_SPEED', 1.0))
KOKORO_RESPONSE_FORMAT = os.getenv('KOKORO_RESPONSE_FORMAT', 'mp3')
KOKORO_TIMEOUT = int(os.getenv('KOKORO_TIMEOUT', 60))
TTS_CACHE_DIR = os.getenv('TTS_CACHE_DIR', str(BASE_DIR / 'data' / 'tts_cache'))

# Whisper (openai-whisper CLI). Modelos: base | medium
WHISPER_MODEL = os.getenv('WHISPER_MODEL', 'base')
WHISPER_LANG = os.getenv('WHISPER_LANG', 'pt')
WHISPER_OUTPUT_DIR = os.getenv('WHISPER_OUTPUT_DIR', str(BASE_DIR / 'data' / 'stt_cache'))

# ========== Tradução local (TranslateGemma via Ollama) ==========
# Tag do modelo no Ollama (ajuste se o nº difere no `aim list`).
OLLAMA_MODEL_TRANSLATE = os.getenv('OLLAMA_MODEL_TRANSLATE', 'translatégemma:4b-it-q4_K_M')

# ========== Sumarização (transformers / HF) ==========
SUMMARIZER_MODEL = os.getenv('SUMMARIZER_MODEL', 'facebook/bart-large-cnn')
SUMMARIZER_MAX = int(os.getenv('SUMMARIZER_MAX', 130))
SUMMARIZER_MIN = int(os.getenv('SUMMARIZER_MIN', 40))
