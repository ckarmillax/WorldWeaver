"""
WorldWeaver Backend — API Flask
===============================
API local para IA (Ollama/RAG/FAISS) e sincronização de dados.
"""

import logging
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy

from config import (
    FLASK_HOST, FLASK_PORT, FLASK_DEBUG, SECRET_KEY,
    DATABASE_URL, SQLALCHEMY_TRACK_MODIFICATIONS, LOG_LEVEL, LOG_FORMAT
)

# Configuração de logging
logging.basicConfig(level=LOG_LEVEL, format=LOG_FORMAT)
logger = logging.getLogger(__name__)

# Inicialização do Flask
app = Flask(__name__)
app.config['SECRET_KEY'] = SECRET_KEY
app.config['SQLALCHEMY_DATABASE_URI'] = DATABASE_URL
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = SQLALCHEMY_TRACK_MODIFICATIONS

# Extensões
CORS(app, origins=['http://localhost:5173', 'http://localhost:5199', 'http://localhost:3000'])
db = SQLAlchemy(app)

# ========== Rotas de saúde ==========

@app.route('/api/health', methods=['GET'])
def health_check():
    """Verifica status do backend."""
    from services.ollama_client import get_ollama_client
    ollama = get_ollama_client()
    ollama_status = ollama.health_check()
    
    return jsonify({
        'status': 'ok',
        'ollama': ollama_status,
    })


# ========== Rotas de chat (Rina) ==========

@app.route('/api/chat', methods=['POST'])
def chat():
    """Chat com Rina (com RAG opcional)."""
    from services.rina_chat import get_rina_chat_service
    
    data = request.get_json()
    if not data or 'message' not in data:
        return jsonify({'error': 'Campo "message" é obrigatório'}), 400
    
    message = data['message']
    use_rag = data.get('use_rag', True)
    system_prompt = data.get('system_prompt')
    history = data.get('history')
    lore_context = data.get('lore_context')

    rina = get_rina_chat_service()
    result = rina.chat(message, use_rag=use_rag, system_prompt=system_prompt, history=history, lore_context=lore_context)
    
    return jsonify(result)


# ========== Rotas de busca semântica ==========

@app.route('/api/search', methods=['POST'])
def search():
    """Busca semântica no índice FAISS."""
    from services.semantic_search import get_semantic_search_service
    
    data = request.get_json()
    if not data or 'query' not in data:
        return jsonify({'error': 'Campo "query" é obrigatório'}), 400
    
    query = data['query']
    top_k = data.get('top_k', 10)
    
    search_service = get_semantic_search_service()
    results = search_service.search(query, top_k=top_k)
    
    return jsonify({'results': results, 'count': len(results)})


@app.route('/api/index', methods=['POST'])
def index_document():
    """Indexa um documento no FAISS."""
    from services.semantic_search import get_semantic_search_service
    
    data = request.get_json()
    if not data or 'doc_id' not in data or 'text' not in data:
        return jsonify({'error': 'Campos "doc_id" e "text" são obrigatórios'}), 400
    
    doc_id = data['doc_id']
    text = data['text']
    metadata = data.get('metadata', {})
    
    search_service = get_semantic_search_service()
    success = search_service.index_document(doc_id, text, metadata)
    
    return jsonify({'success': success})


@app.route('/api/search/stats', methods=['GET'])
def search_stats():
    """Estatísticas do índice FAISS."""
    from services.semantic_search import get_semantic_search_service
    
    search_service = get_semantic_search_service()
    stats = search_service.get_stats()
    
    return jsonify(stats)


# ========== Rotas de embedding ==========

@app.route('/api/embed', methods=['POST'])
def embed():
    """Gera embedding para um texto via Ollama."""
    from services.ollama_client import get_ollama_client

    data = request.get_json()
    if not data or 'text' not in data:
        return jsonify({'error': 'Campo "text" é obrigatório'}), 400

    ollama = get_ollama_client()
    embedding = ollama.generate_embedding(data['text'])
    return jsonify({'embedding': embedding, 'dimension': len(embedding)})


# ========== Rotas de Conlang (IA) ==========

@app.route('/api/conlang/health', methods=['GET'])
def conlang_health():
    """Status do serviço de IA do ConlangBuilder."""
    from services.ollama_client import get_ollama_client
    return jsonify({'status': 'ok', 'ollama': get_ollama_client().health_check()})


@app.route('/api/conlang/generate', methods=['POST'])
def conlang_generate():
    """Gera palavras/sílabas a partir de CharacterGroups."""
    from services.conlang_service import generate_words

    data = request.get_json() or {}
    result = generate_words(
        config=data.get('config', {}),
        char_groups=data.get('charGroups', []),
    )
    return jsonify(result)


@app.route('/api/conlang/evolve', methods=['POST'])
def conlang_evolve():
    """Evolui palavras aplicando transforms + sound changes."""
    from services.conlang_service import evolve_words

    data = request.get_json() or {}
    result = evolve_words(
        words=data.get('words', []),
        transforms=data.get('transforms', []),
        sound_changes=data.get('soundChanges', []),
    )
    return jsonify(result)


@app.route('/api/conlang/suggest-change', methods=['POST'])
def conlang_suggest_change():
    """Sugere uma regra de sound change via LLM local."""
    from services.conlang_service import suggest_change

    data = request.get_json()
    description = (data or {}).get('description', '')
    if not description:
        return jsonify({'error': 'Campo "description" é obrigatório'}), 400

    return jsonify(suggest_change(description))
# ========== Rotas de voz (TTS/STT) ==========

@app.route('/api/voice/health', methods=['GET'])
def voice_health():
    """Status do Kokoro (TTS)."""
    from services.voice_service import get_voice_service
    return jsonify(get_voice_service().health_check())


@app.route('/api/voices', methods=['GET'])
def voices():
    """Lista vozes do Kokoro."""
    from services.voice_service import get_voice_service
    return jsonify({'voices': get_voice_service().list_voices()})


@app.route('/api/tts', methods=['POST'])
def tts():
    """Gera audio TTS via Kokoro (voz padrão af_nicole, idioma 'p' = pt-BR)."""
    from flask import Response
    from services.voice_service import get_voice_service

    data = request.get_json()
    if not data or not data.get('text'):
        return jsonify({'error': 'Campo "text" é obrigatório'}), 400

    text = data['text']
    try:
        audio = get_voice_service().tts(
            text,
            voice=data.get('voice'),
            lang=data.get('lang'),
            speed=data.get('speed'),
        )
    except Exception as exc:
        logger.error('TTS falhou: %s', exc)
        return jsonify({'error': f'TTS indisponível: {exc}'}), 502

    return Response(audio, mimetype='audio/mpeg')


@app.route('/api/stt', methods=['POST'])
def stt():
    """Transcreve audio (multipart 'file') via Whisper."""
    from services.voice_service import get_voice_service

    if 'file' not in request.files:
        return jsonify({'error': 'Campo "file" (multipart) é obrigatório'}), 400

    f = request.files['file']
    try:
        text = get_voice_service().stt(f.read(), filename=f.filename or 'audio')
    except Exception as exc:
        logger.error('STT falhou: %s', exc)
        return jsonify({'error': f'STT indisponível: {exc}'}), 502

    return jsonify({'text': text})


# ========== Rota de sumarização ==========

@app.route('/api/summarize', methods=['POST'])
def summarize():
    """Resume um texto (BART/Pegasus via transformers local)."""
    from services.summarize_service import summarize_text

    data = request.get_json()
    if not data or not data.get('text'):
        return jsonify({'error': 'Campo "text" é obrigatório'}), 400

    try:
        summary = summarize_text(data['text'])
    except Exception as exc:
        return jsonify({'error': str(exc)}), 502

    return jsonify({'summary': summary})


# ========== Rota de tradução ==========

@app.route('/api/translate', methods=['POST'])
def translate():
    """Traduz texto via TranslateGemma (Ollama local)."""
    from services.translate_service import translate as do_translate

    data = request.get_json()
    if not data or not data.get('text'):
        return jsonify({'error': 'Campo "text" é obrigatório'}), 400

    try:
        result = do_translate(data['text'], target=data.get('target') or 'Português')
    except Exception as exc:
        return jsonify({'error': str(exc)}), 502

    return jsonify({'translation': result})


# ========== Inicialização ==========

if __name__ == '__main__':
    logger.info(f"Iniciando WorldWeaver Backend em {FLASK_HOST}:{FLASK_PORT}")
    app.run(host=FLASK_HOST, port=FLASK_PORT, debug=FLASK_DEBUG)
