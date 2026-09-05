# WorldWeaver Backend

API local para IA (Ollama/RAG/FAISS) e sincronização de dados.

## Requisitos

- Python 3.10+
- Ollama rodando localmente (padrão: http://localhost:11434)

## Instalação

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

## Configuração

```bash
cp .env.example .env
# Edite .env conforme necessário
```

## Execução

```bash
python app.py
```

A API estará disponível em `http://127.0.0.1:5000`.

## Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/health` | Status do backend e Ollama |
| POST | `/api/chat` | Chat com Rina (RAG) |
| POST | `/api/search` | Busca semântica FAISS |
| POST | `/api/index` | Indexar documento |
| GET | `/api/search/stats` | Estatísticas do índice |

## Arquitetura

```
backend/
├── app.py                 # Flask app + rotas
├── config.py              # Configuração via .env
├── requirements.txt       # Dependências Python
├── .env.example           # Template de configuração
├── models/                # SQLAlchemy models
│   ├── world.py
│   ├── character.py
│   ├── creature.py
│   └── culture.py
└── services/              # Serviços de IA
    ├── ollama_client.py       # Cliente Ollama (retry, health)
    ├── embedding_service.py   # Embeddings + FAISS
    ├── semantic_search.py     # Busca semântica
    └── rina_chat.py           # Chat RAG
```
