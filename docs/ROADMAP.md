# WorldWeaver — Roadmap de Reestruturação (branch `restructure/v2`)

Ponto de restauração: tag `v1.6.0.8-original`.

## Princípios
1. **UI intocada** — markup, temas, classes Tailwind e fluxo de telas não mudam.
2. **Local-first** — IndexedDB é o padrão; API local (Fase 5) é enhancement.
3. **Uma única fonte de verdade de dados** — sem duplicar camadas de persistência.
4. **Nomes inequívocos** — nada com nomes que gerem confusão entre módulos.
5. Build + typecheck verdes **a cada passo** (`npm run build && npm run typecheck`).

## Fases

### ✅ Fase 0 — Fundação
- Tag `v1.6.0.8-original`, branch `restructure/v2`
- Build baseline validado (201 módulos)

### ✅ Fase 1 — Limpeza (commit `e73482d`)
- Removidos: 6 arquivos vazios, `utils/db-1.ts`, `utils/colorUtils-1.ts`,
  `RPGSheets.tsx` órfão da raiz, `bun.lock`
- Removida dependência `@google/genai` (package.json, vite.config, importmap TCG)
- `metadata.json`, `README.md`, `.gitignore` reescritos

### ✅ Fase 2 — Renomeações preventivas (commit `e0e4d0e`)
- `components/RPGSheets.tsx` → `rpg_sheets/RPGSheetsMenu.tsx` (menu CRUD ≠ fichas)
- Docblock anti-confusão com `rpg_system/`

### ✅ Fase 2.1 — Reparo de nuances e saneamento de tipos (commit `c90c89b`)
- **Bug real de runtime corrigido:** `PlantCreator.tsx` usava `useGetAllItems`,
  `isAdding` e `isUpdating` sem definição — a tela do Herbário crasharia ao abrir
- `CreditsModal.tsx` reativado (paths quebrados corrigidos)
- `MapCreator.tsx` órfão da raiz de `tomes_of_creation/` removido (o real é `cartography/MapCreator.tsx`)
- Tipos adaptados ao React 19 (`useRef` com argumento, `RefObject<… | null>`, `React.JSX`)
- `@types/react` + `@types/react-dom` instalados; script `npm run typecheck` adicionado
- **Estado final: typecheck 0 erros, build ✓, dev server HTTP 200 ✓**
- tsconfig: `noUnusedLocals/Parameters` desativados (ruído pré-existente de ~234 avisos;
  reativar incrementalmente durante a Fase 3)

### 🚧 Fase 3 — Arquitetura em módulos (partes 1–4 concluídas — até `ddaa290`)
```
core/data/IDataProvider.ts        # interface única de persistência ✅
core/data/IndexedDBProvider.ts    # movida verbatim de utils/db.ts ✅ (mesma DB v18)
core/data/index.ts                # porta pública; seleção dinâmica na Fase 5 ✅
core/ai/AIService.ts              # contrato IA local (Ollama/RAG, Fase 5) ✅
```
Portas públicas (`index.ts`) criadas e consumidas pelo `MainApplication`:
rpg_sheets ✅ rpg_system ✅ TCG_game ✅ usermenu ✅ tutorial_mode ✅
dice_roll ✅ interactive ✅ interactive_book ✅ settings ✅ app_data ✅
tomes_of_creation ✅ (39 componentes) data_sheet ✅ — **12/12 módulos**
- `utils/db.ts` virou shim de compatibilidade — zero imports quebrados
- Removidos órfãos: `components/CharacterCreator.tsx` (duplicata), `MapCreator.tsx`
- typecheck 0 erros, build ✓, dev server HTTP 200 ✓
- **Parte 5:** 5 hooks extraídos ✅ (`useAppNotification`, `useDashboardWarning`,
  `useSidebar`, `useIntroFlags`, `useSearch`) — MainApplication reduzido ~103KB → ~96KB
- **Pendente:** reativar noUnusedLocals gradualmente

### ✅ Fase 4 — Design System (concluída)
- ✅ Tokens unificados (`core/design/tokens.ts`): raio, sombra, tipografia, espaçamento, transições, z-index
- ✅ `defaultDesignTokens` baseado no estilo retro do defaultTheme
- ✅ Componentes UI base (`components/ui/`): Button, Card, Input, Modal — todos consumindo tokens
- ✅ Micro-interações (`framer-motion`): PageTransition, FadeIn, StaggerChildren
- ✅ Estados visuais: Skeleton (loading), EmptyState (listas vazias), Spinner, Toast (notificação animada)
- ✅ Texturas CSS por tema: grain, scanlines, parchment, paper, glitch, bokeh, fog, stars, pumpkin, slime, lace, magic
- ✅ `core/design/textures.ts` + `textures.css` + `components/ui/TextureOverlay.tsx`
- 🔜 Aplicação gradual por módulo — nunca altera o visual existente, apenas unifica padrões (próxima sessão)

### ✅ Fase 5 — Backend local opcional (concluída)
- ✅ `backend/` Flask + SQLite + FAISS + Ollama (RAG/Rina)
- ✅ `backend/app.py` — API REST com endpoints: /api/health, /api/chat, /api/search, /api/index, /api/embed, /api/chat/generic, /api/search/stats
- ✅ `backend/services/ollama_client.py` — cliente Ollama com retry
- ✅ `backend/services/embedding_service.py` — embeddings via Ollama/nomic-embed-text
- ✅ `backend/services/semantic_search.py` — busca FAISS
- ✅ `backend/services/rina_chat.py` — chat com RAG (Rina)
- ✅ `backend/models/` — world, character, creature, culture
- ✅ `core/ai/ApiProvider.ts` — implementa IAService para comunicar com backend
- ✅ `core/ai/index.ts` — porta pública do módulo de IA
- ✅ `ApiProvider` ativado só se `localhost:5000` responder (isAvailable com cache)

### ✅ Fase 6 — Desktop (concluída)
- ✅ **Tauri 2** (WebView2 nativo) + backend Python como sidecar
- ✅ `src-tauri/` — estrutura completa: Cargo.toml, tauri.conf.json, build.rs, src/main.rs, src/lib.rs
- ✅ `src-tauri/sidecar/sidecar-python/run_backend.py` — script de entrada do sidecar
- ✅ `src-tauri/icons/` — placeholders (32x32, 128x128, 256x256, ico)
- ✅ `package.json` — scripts tauri + dependências @tauri-apps/api e @tauri-apps/cli
- ✅ Feature `shell-sidecar` habilitada no Cargo.toml
- 🔜 Compilação final requer Rust toolchain (`cargo install tauri-cli`)

## Ecossistema
- ConlangBuilder: referência `C:\Users\ckarm\ColangToolbox` (pós-reestruturação)

## Arquitetura
- Ver `docs/ARCHITECTURE.md` — arquitetura-alvo e plano de reorganização estrutural por feature (camadas `src/{app,core,design-system,shared,features}`, alias `@/*`, barrels por feature).

## ✅ Fase 3.1 — Tomos novos + fundação de Mundo Ativo
- Boticário, Alquimiário e Relicário (Artefatos/Relíquias) implementados como tomos reais (`submenu + adicionar item + form`), filtrados por **mundo ativo + usuário**, com `atributos` custom. DB central em **v24** (`concoctions`, `alchemy_materials`, `alchemy_recipes`, `artifacts`).
- **Conectores** reutilizáveis (`ConnectorList`) ligam receitas/ingredientes/materialBase ao tomo de origem.
- **Herbário** e **Bestiário** agora vinculam veneno/poção → Boticário e elemento → Alquimiário, por mundo.
- **Monetário**: campo `rarity` + botão "Gerar símbolo (glifos)" (SVG de moeda via `coinGlyph`, reusa o padrão silábico do Conlang).
- **Teia**: kind `artifact` agora aponta p/ store `ARTIFACTS` (posse/ownership de relíquias).
- CosySim removido do lado do WorldWeaver; `iniciar_worldweaver.bat` inicia o app.

