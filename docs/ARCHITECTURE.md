# WorldWeaver — Arquitetura-Alvo e Plano de Reorganização Estrutural

> Status: **implementado (commits 3b93349 + ce381d4)** - codigo reorganizado sob src/.
> Aplica-se à branch `restructure/v2`, a partir do HEAD `828d7f3`.
> Este documento é o guia de referência para a reestruturação de pastas/arquivos.
> Convenções: diretórios em **minúsculas**, componentes em **PascalCase** (.tsx), módulos/lógica em **camelCase** (.ts).

---

## 1. Princípios

1. **Um único tronco `src/`** — raiz só com config e entry do Vite; fim das pastas-irmãs soltas de módulos.
2. **Feature-first** — um diretório coerente por domínio de negócio, cada um autocontido com `components/hooks/api/lib/data/types` + barrel `index.ts`.
3. **Camadas claras** — `app` (shell) · `core` (infra) · `design-system` (primitivas) · `shared` (re-uso cruzado) · `features` (domínios).
4. **Alias `@/*` → `src/*`** — substitui os imports relativos `../` (torna qualquer move seguro, independe de profundidade).
5. **Barrel `index.ts` obrigatório em toda feature** — consumidores importam só do barrel.
6. **UI intacta** — a reorganização NÃO altera lógica, markup, temas nem estilos. Nenhuma mudança visual.
7. **Build + typecheck verdes a cada passo** — `npm run typecheck` (0 erros) + `npm run build` ✓ + smoke `npm run dev` (HTTP 200).

---

## 2. Diagnóstico (por que a estrutura atual está espalhada)

Observações diretas do código no HEAD `828d7f3`:

| # | Problema | Evidência |
|---|---|---|
| 1 | Features como **pastas-irmãs soltas na raiz** | `app_data`, `character_creation`, `data_sheet`, `dice_roll`, `interactive`, `interactive_book`, `rpg_sheets`, `rpg_system`, `settings`, `TCG_game`, `tomes_of_creation`, `tutorial_mode`, `usermenu`, `devmode` |
| 2 | **`components/` mistura 3 papéis** | `ui/` (DS) + `shared/` + shell (`MainApplication`, `Sidebar`, `IntroScreen`, `SearchResultsDropdown`) + views de features (`FormCreator`, `InteractiveBookEditor`, `TomesExplorer`) |
| 3 | **`types.ts` monólito (20 KB) na raiz** | define TODO domínio: `BaseItem`, `Tome`, `Character`, `World`, `Biome`, `Card`, `Obra`, `Creature`, `MainApplicationView`… |
| 4 | **`App.tsx` (bootstrap) na raiz** | initDB, temas, idiomas, intros vivem na raiz, fora de `src/` |
| 5 | **Barrels inconsistentes** | alguns módulos têm `index.ts`; `character_creation` NÃO tem (importam-se arquivos soltos); `TCG_game` tem `index.ts` + `index.tsx` |
| 6 | **Alias `@/` morto** | configurado no `tsconfig.json` e `vite.config.ts`, mas **0 usos** (tudo é `../` relativo) |
| 7 | **Acoplamento central único** | `MainApplication.tsx` (≈94 KB) importa praticamente todos os módulos via `../` |
---

## 3. Árvore-alvo (estado final desejado)

```
worldweaver/
├─ index.html                     # entry Vite → /src/main.tsx
├─ package.json / tsconfig.json / vite.config.ts / .gitignore / metadata.json
├─ docs/  backend/  src-tauri/    # (naturas distintas; preservadas)
└─ src/
   ├─ main.tsx                    # ← movido de index.tsx
   ├─ app/
   │  ├─ App.tsx                  # bootstrap (temas, idioma, initDB, intros)  ← raiz
   │  ├─ shell/
   │  │  ├─ MainApplication.tsx  Sidebar.tsx  IntroScreen.tsx  SearchResultsDropdown.tsx
   │  └─ hooks/
   │      useAppNotification  useDashboardWarning  useSidebar  useIntroFlags
   │      useSearch  useWidgetManagement
   ├─ core/
   │  ├─ data/       (IDataProvider, IndexedDBProvider, STORE_NAMES)
   │  ├─ ai/         (AIService, ApiProvider, colangApi)
   │  ├─ services/   (CharacterDataService, …)
   │  ├─ design/     (tokens, textures, textures.css)
   │  ├─ types/      (index.ts: base/item/view/…; absorve types.ts da raiz)
   │  └─ utils/      (colorUtils, db; ← de utils/)
   ├─ design-system/
   │  ├─ index.ts
   │  └─ components/ (Button, Card, Input, Modal, Toast, Skeleton, Spinner,
   │                  FadeIn, PageTransition, StaggerChildren, TextureOverlay, EmptyState)
   ├─ shared/
   │  ├─ components/ (CommonControls, ConfirmationModal, CreditsModal, LoadingSpinner,
   │  │              MaterialIcons, Minimized*Button, MinimizedWidgetGroup,
   │  │              SimpleTooltip, Tooltip, ViewFormModal)
   │  └─ hooks/ utils/
   ├─ features/                    # um módulo por domínio — cada um com barrel index.ts
   │  ├─ usermenu/
   │  ├─ tomes/
   │  │  ├─ explorer/  glossary/  worlds/  cultures/  bestiario/  calendario/
   │  │  ├─ cartography/  herbario/  literario/  monetario/
   │  │  └─ conlang/               # ← conlang_builder (já bem estruturado)
   │  ├─ character/                # ← character_creation + char_app (ganha barrel index.ts)
   │  ├─ tcg/                      # ← TCG_game (remove index.tsx/html/metadata órfãos)
   │  ├─ rpg/                      # ← rpg_sheets + rpg_system (+ sheets/) + data_sheet
   │  ├─ interactive-book/
   │  ├─ interactive-assistant/    # ← interactive/
   │  ├─ dice-roll/
   │  ├─ forms/                    # ← components/Form*
   │  ├─ app-data/                 # ← app_data/
   │  ├─ settings/
   │  └─ tutorial/
   ├─ themes/                      # 9 temas (← raiz)
   ├─ locales/ config.ts + locale/*/common.json
   └─ assets/ images.ts            # ← raiz
```

---

## 4. Mapa de migração (atual → alvo)

| Atual (raiz) | Alvo | Ação |
|---|---|---|
| `index.tsx` | `src/main.tsx` | mover + ajustar entry no `index.html` |
| `App.tsx` | `src/app/App.tsx` | mover |
| `types.ts` | `src/core/types/` | dividir por domínio + re-export de compat |
| `images.ts` | `src/assets/images.ts` | mover |
| `metadata.json` | raiz (manifesto) | manter |
| `components/MainApplication¦Sidebar¦IntroScreen¦SearchResultsDropdown` | `src/app/shell/` | mover |
| `components/hooks/*` | `src/app/hooks/` | mover |
| `components/FormCreator¦FormsSubMenu¦FormLibraryViewer¦FormsIntroScreen` | `src/features/forms/` | mover |
| `components/InteractiveBookEditor` | `src/features/interactive-book/` | mover |
| `components/TomesExplorer` | `src/features/tomes/explorer/` | mover |
| `components/ui/*` | `src/design-system/components/` | mover |
| `components/shared/*` | `src/shared/components/` | mover |
| `core/*` | `src/core/*` | mover + consolidar services/types |
| `usermenu` `dice_roll` `settings` `app_data` `data_sheet` `tutorial_mode` `interactive` `interactive_book` `rpg_sheets` `rpg_system` `TCG_game` `character_creation` `tomes_of_creation` | `src/features/<nome>` | mover + padronizar barrel |
| `utils/` | `src/core/utils/` | mover |
| `themes/` `locales/` | `src/themes/ src/locales/` | mover |
| (faltam) | `src/features/character/index.ts` etc. | criar barrels onde faltar |
| `devmode/` | decidir: apagar ou `src/app/shell/devmode` | placeholder |
---

## 5. Plano por feature (detalhamento)

### 5.1 `core/` → `src/core/` (base infra — pouco a fazer)
- `core/ai¦data¦services¦design` renomeiam path e passam a usar `@/core/...`.
- **Novos:** `core/types/` (split do `types.ts`) e `core/utils/` (recebe `utils/colorUtils.ts` e shims de `utils/db.ts`).
- Sugestão: absorver `tomes_of_creation/conlang_builder/api/colangApi.ts` → `core/ai/colangApi.ts` (unifica clientes HTTP).
- Nota estrutural (Onda futura, não desta reorg): centralizar o silo `CardWeaverDB` do TCG no `core/data/IndexedDBProvider`.

### 5.2 `types.ts` (raiz, 20 KB) — monólito
- **Alvo:** `src/core/types/` + tipos específicos em cada feature.
- Divisão por concern: `base/item` (`BaseItem`+entidades), `view` (`MainApplicationView`), `world/biome`, `tcg/card`, `rpg`, `i18n` (`Translations`).
- **Re-export de compatibilidade:** `src/core/types/index.ts` re-exporta tudo → consumers seguem funcionando via `@/core/types` durante a transição.
- Tipos que já vivem na feature (ex.: `conlang_builder/types.ts`, `tcg_types`) **permanecem no feature** (não entram no core).

### 5.3 `components/` — desmontar em 3
- `components/ui/*` → `src/design-system/components/` + `index.ts`.
- `components/shared/*` → `src/shared/components/` (`ViewFormModal`, `ConfirmationModal`, `CreditsModal`, `LoadingSpinner`, `MaterialIcons`, `Tooltip`, `CommonControls`, `Minimized*`).
- `components/MainApplication¦Sidebar¦IntroScreen¦SearchResultsDropdown` → `src/app/shell/`.
- `components/hooks/*` → `src/app/hooks/`.
- Views de feature → `src/features/forms¦interactive-book¦tomes/explorer`.

### 5.4 `usermenu/` → `src/features/usermenu/`
- Já tem barrel `index.ts` ✓. Renomear path + alias apenas.

### 5.5 `tomes_of_creation/` → `src/features/tomes/` (maior)
- Sub-features (`worlds¦glossary¦cultures¦bestiario¦calendario¦cartography¦herbario¦literario¦monetario`) → `src/features/tomes/<feature>/`.
- `TomesExplorer` (vem de `components/`) → `src/features/tomes/explorer/`.
- `conlang_builder/` → `src/features/tomes/conlang/` — **modelo de referência** (api/components/hooks/lib/data/types já existem); mover como bloco, quase sem edição interna.
- `tomes_of_creation/index.ts` → `features/tomes/index.ts` (tombos + biomes).
### 5.5.1 Tomos novos (Codex Arcanum / Artificii)
- **`apoteca/` (Boticário)** — Concoctions (poções/elixires/venenos/tônicos): nome/tipo + `atributos` custom (qualquer sistema) + `ingredientes[]` com conectores. Store `concoctions`.
- **`alquimiario/` (Alquimiário)** — Materiais + Receitas: `alchemy_materials` / `alchemy_recipes`, receitas com conectores p/ origem.
- **`relicario/` (Artefatos & Relíquias)** — `artifacts` (tipo/portador/cultura/raridade/condição/poderes/maldição/história + materialBase com conector). Alimenta a Teia (kind `artifact` → store `ARTIFACTS`).
- **Gatekeeper de Mundo Ativo:** `core/world/activeWorld.ts` (store reativo por usuário) + `shared/components/ActiveWorldBar.tsx`. Todo tomo filtra por `worldId === mundoAtivo`; nada sem usuário ativo.
- **Conectores:** `shared/components/ConnectorList.tsx` (lista de ingredientes/componentes que abre o item no tomo de origem).
- **Símbolos de moeda:** `shared/lib/coinGlyph.ts` (gera runa no padrão silábico do Conlang + SVG de moeda) usado no `CurrencyCreator`.

### 5.6 `character_creation/` → `src/features/character/` — *(SEM barrel hoje)*
- `CharacterCreator.tsx`, `CharacterSubMenu.tsx` + `char_app/` → `src/features/character/`.
- **Criar `index.ts`** exportando `CharacterCreator`, `CharacterSubMenu`, `CharApp`.
- Ajustar import solto em `MainApplication` (`../character_creation/CharacterCreator`) → `@/features/character`.

### 5.7 `TCG_game/` → `src/features/tcg/` — silo + resíduos
- Código vivo (`TCGStudioApp`, `tcg_components/`, `tcg_services/`, `tcg_utils/`, `tcg_constants`, `tcg_types`, `tcg_intro`, barrel `index.ts`) → `src/features/tcg/`.
- **Remover órfãos** (resíduos): `TCG_game/index.tsx`, `TCG_game/index.html`, `TCG_game/metadata.json`.
- Nota estrutural: `tcg_services/indexedDBService.ts` mantém `CardWeaverDB` (2º silo) — migração ao `core/` é tarefa separada.

### 5.8 `rpg_sheets/` + `rpg_system/` + `data_sheet/` → `src/features/rpg/`
- `rpg_sheets/` → `src/features/rpg/sheets/`.
- `rpg_system/` + `rpg_system/sheets/*` (17 sistemas) → `src/features/rpg/system/`.
- `data_sheet/DataSheetMenu.tsx` → `src/features/rpg/data-sheet/`.
- 3 barrels originais consolidam num único `src/features/rpg/index.ts` (ou mantêm barrels internos + índice-pai).

### 5.9 `interactive_book/` + `interactive/`
- `interactive_book/` → `src/features/interactive-book/` (+ `InteractiveBookEditor` vindo de `components/`).
- `interactive/` → `src/features/interactive-assistant/` (`InteractiveAssistantMenu`, usado por `MainApplication`).

### 5.10 `dice_roll/` → `src/features/dice-roll/`
- Já tem barrel ✓. Renome + alias.

### 5.11 `app_data/` → `src/features/app-data/`
- `DataManagementSubMenu` (export/import/reset). Manter barrel.

### 5.12 `settings/` → `src/features/settings/`
- `SettingsSubMenu`, `LanguageSelectionModal`. Sem mudanças internas.

### 5.13 `tutorial_mode/` → `src/features/tutorial/`
- `UserManual`, `TutorialStartModal/Player`, `tutorialData`. Manter barrel.

### 5.14 `devmode/` — decidir
- **Recomendado:** apagar (só README, sem código; UI de dev é controlada via `App.tsx` `isDevModeActive`).
- Se mantiver: `src/app/shell/devmode/`.

### 5.15 `themes/`, `locales/`, `images.ts`, `utils/`
- `themes/` → `src/themes/` (9 temas + defaultTheme).
- `locales/` → `src/locales/` (`config.ts` + `locale/*/common.json`). *Nota:* 18 idiomas são stubs quase vazios — decidir em tarefa separada.
- `images.ts` → `src/assets/images.ts`.
- `utils/colorUtils.ts` + `utils/db.ts` (shims) → `src/core/utils/`.

### 5.16 Raiz — restos
- `index.tsx` → `src/main.tsx`; `App.tsx` → `src/app/App.tsx`; `index.html` fica na raiz (entry) e aponta `/src/main.tsx`.
- `metadata.json` (manifesto), `package.json`, `tsconfig`, `vite.config`, `.gitignore` permanecem na raiz.
---

## 6. Fases de execução (sequência de commits)

| Fase | Entrega | Risco |
|---|---|---|
| **A** | Alias `@/*`→`src/*` + entry + mover `core/`,`design-system/`,`shared/`,`assets/`,`themes/`,`locales/` | baixo |
| **B** | Split `types.ts` → `core/types/*` com re-export de compat | médio |
| **C** | Shell: `App.tsx`+`components/hooks`→`app/`, views de shell→`app/shell/` | médio |
| **D** | Features leves: `usermenu`→`dice-roll`→`settings`→`interactive*`→`app-data`→`tutorial` | baixo–médio |
| **E** | Features grandes: `forms`(de components) · `character`(+barrel) · `tomes`(bloco) · `rpg` | médio–alto |
| **F** | `tcg` (mover vivo + remover órfãos) · `devmode/` · `embedding_service.ts` · pastas vazias | médio |
| **G** | Backend/app → implementar `/api/embed` + `/api/conlang/*` (bater com `colangApi.ts`) — comportamento, paralela | — |
| **H** | `docs/ARCHITECTURE.md` (este) + atualizar ROADMAP/READMEs | baixo |

---

## 7. Validação a cada fase

- `npm run typecheck` → 0 erros
- `npm run build` → ✓
- `npm run dev` → HTTP 200
- **Visual preservado** (sem mudança de lógica/estilo; apenas posicionamento de arquivos).

---

## 8. Fora de escopo desta reorg (não-metas)

- **`backend/`** (Flask) — exceto a implementação das rotas IA pendentes (`/api/embed`, `/api/conlang/*`), que é tarefa de comportamento.
- **`src-tauri/`** (Tauri) + sidecar Python — inalterados.
- **`docs/`**, `locales/config.ts` — inalterados.
- **Lógica de negócio, temas, classes, markup** — zero alteração.

---

## 9. Nota sobre o acoplamento central

`MainApplication.tsx` (≈94 KB) é o hub que importa todos os módulos. A reorganização é **mecânica** (troca `../` por `@/`, reposiciona arquivos) e segura, mas **não reduz** o acoplamento por si só. Quebrar o monólito do shell fica registrado como trabalho de Onda futura, separado da reorganização de pastas.



---

## 10. Progresso da implementação (atualizado)

Concluído nesta sequência de trabalho (branch `restructure/v2`):

- Alias `@/*` -> `src/*` em todos os imports (commit `3b93349`).
- Reorganização total sob `src/{app,core,design-system,shared,features}` + limpeza de resíduos (`ce381d4`).
- Backend IA Conlang: `/api/embed` + `/api/conlang/{health,generate,evolve,suggest-change}` e `services/conlang_service.py` (`355bc7b`).
- Abas do ConlangBuilder ligadas aos hooks+motor: `WordGenerator`, `WordEvolver`, `LexiconBrowser` (`6939309`).
- Busca semântica (FaISS `/api/search`) + indexação `/api/index` no `LexiconBrowser` (`6d18b1f`).

Nota sobre o silo `CardWeaverDB`: o TCG usa IDs string + schema não-BaseItem, enquanto o
provider central usa `keyPath: "id"` com auto-increment numérico + BaseItem. Fusão física
exige migração de dados existentes — tratada como tarefa de risco distinta (não incluída
na reorganização, para preservar o TCG).

Nota sobre a gestão de dados: `DataManagementSubMenu` já cobre o TCG
(export/import/clear via `src/features/tcg/tcg_services/indexedDBService`).
