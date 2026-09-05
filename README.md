# WorldWeaver

Aplicativo **local-first** de worldbuilding para escritores, mestres de RPG e criadores de mundos.

## Rodar localmente

1. `npm install`
2. `npm run dev` — abre em `http://localhost:5173`
3. `npm run build` — build de produção em `dist/`

## Arquitetura (v1.6.0.8 + restructure/v2)

- **Frontend:** React 19 + TypeScript + Vite
- **Dados:** IndexedDB (`utils/db.ts`, DB v18) — 100% local
- **Módulos:** `tomes_of_creation`, `character_creation`, `rpg_sheets` (menus), `rpg_system` (fichas por sistema), `TCG_game` (CardWeaver Studio), `interactive_book`, `dice_roll`, `usermenu`, `settings`, `themes`, `tutorial_mode`, `locales`, `devmode`, `app_data`

