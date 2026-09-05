# Módulo Dados (Codex Datos)

Gerencia os dados centrais da aplicação: exportação, importação e limpeza de dados do IndexedDB.

## Componentes

| Componente | Função |
|---|---|
| `DataManagementSubMenu.tsx` | UI para exportar, importar e limpar dados |
| `crudHooks.ts` | Hooks CRUD genéricos (useGetAllItems, useAddItem, useUpdateItem, useDeleteItem, useGetItemById) |

## Armazenamento

- **Provider:** `core/data/IndexedDBProvider` (data layer unificada)
- **Stores:** todos os módulos via `STORE_NAMES`
- **Integração:** `MainApplication → DataManagementSubMenu`
