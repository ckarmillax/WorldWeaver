# Módulo Monetário (Codex Monetarii)

Parte do **Codex Monetarii** dentro dos Tomos de Criação. Permite criar e gerenciar moedas, sistemas financeiros e valores monetários para mundos.

## Componentes

| Componente | Função |
|---|---|
| `MonetarioSubMenu.tsx` | Ponto de entrada do módulo |
| `CurrencyCreator.tsx` | Criação/edição de moedas com valores por cultura |
| `CurrencyViewer.tsx` | Navegação de moedas filtradas por mundo |

## Armazenamento

- **Store:** `CURRENCIES` (IndexedDB v18)
- **Integração:** MainApplication → MonetarioSubMenu
