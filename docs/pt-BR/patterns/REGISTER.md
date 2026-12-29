# Registro de padrões

[English](../../en/patterns/REGISTER.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/patterns/REGISTER.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

Este é o índice do que já vale no Ignition e o lugar onde um padrão novo passa a valer. Os documentos ligados descrevem a regra. O código citado é a referência viva.

Quem for criar uma funcionalidade lê este índice, o documento da família e implementa com o que já está vigente. Agentes de IA seguem o mesmo caminho a partir de [`AGENTS.md`](../../../AGENTS.md) e de `.cursor/rules/`.

## Checklist de funcionalidade nova

- A interface usa tokens, botões, modais, listas e movimento já registrados. Não há cor, raio ou padding avulso.
- Todo botão com texto tem ícone. Todo modal tem ícone ao lado do título.
- A tela continua utilizável abaixo de 900px e de 560px.
- A regra pura foi para `domain/` ou para o módulo Rust, com teste.
- O comando novo está no `invoke_handler` e em `tauriApi.ts`.
- Se surgiu um padrão reutilizável que não está na tabela, ele foi registrado antes de encerrar a tarefa.

## Como registrar um padrão novo

1. Confira as tabelas abaixo. Se um ID vigente já cobre o caso, use esse padrão.
2. Escolha a família e o próximo número: `VIS` visual, `UI` interface, `FE` frontend, `BE` backend, `QA` testes, `AG` agentes.
3. Adicione uma linha nesta tabela com status `vigente`.
4. Escreva a seção correspondente no documento da família, incluindo onde está o código de referência.
5. Se toda alteração futura precisar obedecer à regra, atualize a rule em `.cursor/rules/`.

Não apague um padrão vigente. Quando ele deixar de valer, mude o status para `substituído` e aponte o ID novo.

## Identidade visual

Documento: [visual-identity.md](visual-identity.md). Código: `src/app/App.css`.

| ID | Padrão | Status |
|---|---|---|
| VIS-01 | Tokens de cor, borda, sombra e foco em `:root` e `:root[data-theme="dark"]` | vigente |
| VIS-02 | Manrope na interface e JetBrains Mono em comando e saída | vigente |
| VIS-03 | Tema claro, escuro e preferência do sistema na mesma folha | vigente |
| VIS-04 | Raio, padding, borda e elevação canônicos | vigente |

## Interface

Documento: [interface.md](interface.md).

| ID | Padrão | Status |
|---|---|---|
| UI-01 | Título de seção ou hero com ícone ao lado do texto | vigente |
| UI-02 | Botão de ação com ícone e rótulo | vigente |
| UI-03 | Botão só de ícone com nome acessível | vigente |
| UI-04 | Modal com ícone junto ao título, eyebrow, fechar e ações do rodapé com a mesma largura | vigente |
| UI-05 | Listas e cards com medida estável; rodapé do card divide a linha por igual | vigente |
| UI-06 | Responsivo em 900px, 640px e 560px | vigente |
| UI-07 | Movimento curto e desligamento por redução de movimento | vigente |
| UI-08 | Vazio, alerta e estado em execução | vigente |
| UI-09 | Seletores da barra superior reutilizam o padrão visual e de teclado do seletor de workspace | vigente |
| UI-10 | Grupos da biblioteca, linhas de automação, a biblioteca e o painel de botões recolhem para uma visão compacta; painel e biblioteca começam compactos | vigente |
| UI-11 | Ações da hero empilham no mesmo tamanho; ações do painel e da biblioteca compartilham largura e alinham em colunas. Criar, editar, recolher e ver saída usam tratamentos distintos dos tokens existentes | vigente |

## Frontend

Documento: [frontend.md](frontend.md).

| ID | Padrão | Status |
|---|---|---|
| FE-01 | Módulo por capacidade, com `components`, `hooks` e `domain` | vigente |
| FE-02 | Regra pura no domínio, efeito no hook, `invoke` só em `tauriApi` | vigente |
| FE-03 | Confirmação destrutiva pelo diálogo compartilhado | vigente |
| FE-04 | Pastas e nomes técnicos em inglês, sem transliteração de português | vigente |

## Backend

Documento: [backend.md](backend.md).

| ID | Padrão | Status |
|---|---|---|
| BE-01 | Comando Tauri com `Result<T, String>` e mensagem em português | vigente |
| BE-02 | SQLite parametrizado e migração por `user_version` | vigente |
| BE-03 | Processo de automação dentro de `ProcessGroup` | vigente |
| BE-04 | Encerramento de porta só depois de reconferir PID, início e porta | vigente |

## Testes

Documento: [tests.md](tests.md).

| ID | Padrão | Status |
|---|---|---|
| QA-01 | Domínio da interface em `node:test`, sem DOM | vigente |
| QA-02 | Backend em `#[test]` no módulo Rust, com banco em memória | vigente |
| QA-03 | `npm run build` antes de considerar a interface pronta | vigente |

## Agentes

| ID | Padrão | Status |
|---|---|---|
| AG-01 | Agente lê o registro, implementa o padrão vigente e registra o que for novo | vigente |
