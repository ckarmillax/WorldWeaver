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
    
    rina = get_rina_chat_service()
    result = rina.chat(message, use_rag=use_rag)
    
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


# ========== Inicialização ==========

if __name__ == '__main__':
    logger.info(f"Iniciando WorldWeaver Backend em {FLASK_HOST}:{FLASK_PORT}")
    app.run(host=FLASK_HOST, port=FLASK_PORT, debug=FLASK_DEBUG)
