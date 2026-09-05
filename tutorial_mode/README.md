# Módulo Tutorial (Codex Initium)

Sistema de tutorial interativo que onboarda novos usuários, guiado pelo personagem Rina.

## Componentes

| Componente | Função |
|---|---|
| `TutorialStartModal.tsx` | Modal de boas-vindas (primeira execução) |
| `TutorialPlayer.tsx` | Apresentação guiada dos recursos do app |
| `tutorialData.ts` | Conteúdo estruturado de cada passo |
| `UserManual.tsx` | Manual interativo com pesquisa |

## Integração

`MainApplication → TutorialStartModal / TutorialPlayer / UserManual`
