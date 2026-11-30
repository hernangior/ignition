# Frontend

[English](../../en/patterns/frontend.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/patterns/frontend.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

A interface é React 19 e TypeScript. Ela não executa processo e não abre o banco. Quem faz isso é o backend, chamado por `src/shared/infrastructure/tauriApi.ts`.

## FE-01 · Módulo

| Pasta | Responsabilidade |
|---|---|
| `src/app` | Composição da janela e `App.css` |
| `src/modules/catalog` | Automações, botões e formulários |
| `src/modules/execution` | Execução, saída e parada |
| `src/modules/ports` | Conflito e limpeza de porta |
| `src/modules/layout` | Lateral, barra, resumo, tema e informações |
| `src/modules/workspace` | Espaços e a seleção ativa |
| `src/shared` | Diálogo, ícone, confirmação e a API Tauri |

Dentro do módulo:

- `components/` renderiza. PascalCase, um componente principal por arquivo.
- `hooks/` guarda estado, efeito e chamada ao backend. O arquivo começa com `use`.
- `domain/` guarda tipo e função pura, sem React e sem Tauri.

`App.tsx` junta os hooks e distribui dados já filtrados pelo workspace ativo. Não coloque regra de ordenação, porta ou formulário dentro dele; isso já vive em `ordering`, `portCleanup` e `forms`.

Funcionalidade que pertence a um módulo existente não ganha módulo novo. Código usado por dois módulos vai para `shared`.

## FE-02 · Domínio, hook e API

A função que decide ordem, validação ou texto de formulário fica no `domain/` e recebe dados simples. O hook chama essa função e o `tauriApi`. O componente recebe o resultado por props e não importa `invoke`.

Comando novo:

1. Tipo de entrada e saída junto do domínio ou do tipo já exportado.
2. Método em `tauriApi`, com o nome do comando em camelCase no objeto e o nome Rust em snake_case na string do `invoke`.
3. Uso desse método em um hook, que grava erro com o `setError` já recebido.

Evento de saída continua em `listenOutput`. Não crie outro canal sem necessidade registrada.

Textos de erro e rótulos ficam em português, no ponto que já mostra o erro (alerta, `.form-error` ou diálogo).

## FE-03 · Confirmação

Excluir automação, excluir botão e encerrar processo pedem confirmação. Use `useConfirmation`: o retorno `confirm` abre `ConfirmDialog` com ícone, eyebrow e rótulo. Não use `window.confirm`. Não apague registro no clique direto do ícone de lixeira.

Fechar com Esc segue `useModalDismiss`. Durante `busy`, os botões do formulário ficam desabilitados e o diálogo espera o salvamento.

## FE-04 · Nomes técnicos em inglês

Arquivos, pastas e pacotes novos usam nomes técnicos em inglês. `catalog`, `execution`, `ports`, `layout`, `workspace` e `shared` são exemplos vigentes. Textos exibidos ao usuário continuam em português.

## Nome de arquivo

| Tipo | Exemplo |
|---|---|
| Componente | `WorkflowSection.tsx` |
| Hook | `useEditors.ts` |
| Domínio | `ordering.ts` |
| Teste | `tests/catalog/ordering.test.mjs` |

O teste importa o domínio pelo caminho `src/modules/<módulo>/domain/<arquivo>.ts`.
