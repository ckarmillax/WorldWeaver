# Módulo Literário (Codex Literarii)

Parte do **Codex Literarii** dentro dos Tomos de Criação. Permite criar e gerenciar obras literárias (poemas, contos, lendas) vinculadas a mundos.

## Componentes

| Componente | Função |
|---|---|
| `LiterarioSubMenu.tsx` | Ponto de entrada — cria nova obra ou visualiza existentes |
| `ObraCreator.tsx` | Formulário de criação/edição de obras literárias |
| `ObraViewer.tsx` | Navegação de obras com filtro por mundo |
| `ObraViewModal.tsx` | Exibição completa do conteúdo de uma obra |

## Armazenamento

- **Store:** `OBRIAS` (IndexedDB v18)
- **Integração:** MainApplication → LiterarioSubMenu
