# Módulo Culturas (Codex Culturae)

Parte do **Codex Culturae** dentro dos Tomos de Criação. Permite criar e gerenciar culturas com atributos detalhados (clima, tecnologia, religião, arte, culinária, costumes, etc).

## Componentes

| Componente | Função |
|---|---|
| `CulturesSubMenu.tsx` | Ponto de entrada — cria nova cultura ou visualiza existentes |
| `CultureCreator.tsx` | Formulário de criação/edição com sliders de atributos |
| `CultureViewer.tsx` | Navegação, filtro e exclusão de culturas |
| `CultureTooltip.tsx` | Exibição detalhada em hover |
| `constants.ts` | Constantes de atributos culturais |

## Armazenamento

- **Store:** `CULTURES` (IndexedDB v18)
- **Integração:** MainApplication → CulturesSubMenu