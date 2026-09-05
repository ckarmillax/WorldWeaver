# WorldWeaver v2.0

Aplicativo **local-first** de worldbuilding para escritores, mestres de RPG e criadores de mundos. Com IA integrada via Ollama (opcional) e versão desktop via Tauri 2.

## Rodar localmente

```bash
npm install
npm run dev      # Abre em http://localhost:5199
npm run build    # Build de produção em dist/
```

## Versão desktop (Tauri 2)

```bash
# Requer Rust toolchain (https://rustup.rs/)
cargo install tauri-cli
npm run tauri:dev    # Janela nativa com WebView2
npm run tauri:build  # Gera .exe portável (~10 MB)
```

## Backend de IA (opcional)

```bash
cd backend
pip install -r requirements.txt
python app.py        # API em http://127.0.0.1:5000
```

## Arquitetura v2.0

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS
- **Dados:** IndexedDB (DB v18) — 100% local por padrão
- **IA local:** Ollama + FAISS + RAG (via backend Flask sidecar)
- **Desktop:** Tauri 2 (WebView2 nativo) + Python sidecar
- **Design System:** Tokens unificados + 10 componentes UI + micro-interações

### Módulos (12/12 com portas públicas)

| Módulo | Descrição |
|--------|-----------|
| `tomes_of_creation` | 5 Codex — Mundus, Culturae, Naturae, Arcanum, Artificii |
| `character_creation` | Forja das Almas + Estúdio 2D de Personagens |
| `rpg_sheets` | Menu/CRUD de Registros de Personas |
| `rpg_system` | Fichas completas por sistema (D&D 5e, Tormenta, Vampire...) |
| `TCG_game` | CardWeaver Studio — cartas, decks, regras |
| `interactive_book` | Teia das Narrativas — histórias interativas |
| `dice_rol

| `interactive_book` | Teia das Narrativas — histórias interativas |
| `dice_roll` | Rolador de dados (d4–d100, sistemas customizados) |
| `usermenu` | Gerenciamento de perfis de usuário |
| `settings` | Configurações, temas, idioma, modo dev |
| `tutorial_mode` | Modo tutorial e manual do usuário |
| `data_sheet` | Gerador de fichas completas |
| `app_data` | CRUD hooks e gerenciamento de dados |

### Design System

| Arquivo | Conteúdo |
|---------|----------|
| `core/design/tokens.ts` | Design tokens (raio, sombra, tipografia, espaçamento) |
| `core/design/textures.ts` | Texturas por tema (grain, scanlines, pergaminho...) |
| `components/ui/` | Button, Card, Input, Modal, Skeleton, Toast... |
| `components/hooks/` | useAppNotification, useDashboardWarning, useSidebar... |

### Backend (Python)

| Arquivo | Conteúdo |
|---------|----------|
| `backend/app.py` | Flask API REST |
| `backend/services/ollama_client.py` | Cliente Ollama com retry |
| `backend/services/embedding_service.py` | Embeddings + FAISS |
| `backend/services/rina_chat.py` | Chat RAG (Rina) |

## Temas (10)

Retro Default · Old Scroll · Vampire Glass · Acid Slime · Purple Witch · Kawaii Dreams · Pumpkin Vines · Comic Story · Necro Ice · Cyberpunk World

## Ecossistema futuro

- **ConlangBuilder** — baseado no ColangToolbox
- **Integração CosySim** — via API local

## Licença

MIT — © 2024 WorldWeaver
