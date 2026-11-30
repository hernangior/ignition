# 02 · Tecnologias e arquitetura

[English](../../en/technical/02-technologies-and-architecture.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/technical/02-technologies-and-architecture.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

<img src="../../assets/readme/sections/architecture.svg" alt="Arquitetura: interface React e TypeScript integrada pelo Tauri a serviços Rust e banco SQLite local" width="100%">

## Stack

| Camada | Tecnologia | Uso |
|---|---|---|
| Aplicativo desktop | [Tauri 2](https://v2.tauri.app/) | Janela nativa, integração com o sistema e comunicação com a interface |
| Interface | [React 19](https://react.dev/) e [TypeScript 6](https://www.typescriptlang.org/) | Painel, biblioteca, editores e estado das execuções |
| Estilos e ícones | CSS, [Lucide React](https://lucide.dev/) e fontes Manrope e JetBrains Mono | Apresentação, ícones e tipografia |
| Desenvolvimento da interface | [Vite 8](https://vite.dev/) | Servidor de desenvolvimento e build da interface |
| Backend nativo | [Rust 2024](https://www.rust-lang.org/) | Comandos do Tauri, orquestração de processos e persistência |
| Persistência | [SQLite](https://www.sqlite.org/) via [rusqlite](https://docs.rs/rusqlite/) | Banco local. O SQLite é compilado junto (`bundled`) |
| Execução | Windows PowerShell (`powershell.exe`) | Comandos cadastrados |
| Processos | Windows Job Objects | Agrupar e interromper os processos de uma execução |

Identificador do aplicativo: `com.ignition.desktop`. Nome do produto: Ignition.

## Fluxo

```text
Interface React
    │ invoke / eventos do Tauri
    ▼
Comandos Rust ───────► SQLite local
    │
    ├──► powershell.exe (aguardar; saída capturada pelo painel)
    └──► powershell.exe (segundo plano; saída capturada; avançar ao iniciar)
```

A interface pede listar, salvar, remover e executar. O backend valida e grava. Durante a execução, publica o evento `automation-output` com a saída e o estado de cada etapa. Cada fluxo tem um grupo de processos próprio.

## Onde cada decisão mora

| Decisão | Lugar |
|---|---|
| Comandos expostos à janela | `src-tauri/src/lib.rs`, registrados em `invoke_handler` |
| Esquema e migração | `src-tauri/src/database.rs`, por `PRAGMA user_version` |
| Workspaces | `src-tauri/src/workspaces.rs` |
| Portas e área de transferência | `src-tauri/src/ports.rs` |
| Job objects e parada | `src-tauri/src/process_group.rs` |
| Chamadas da interface | `src/shared/infrastructure/tauriApi.ts` |
| Regras sem efeito colateral | `src/modules/*/domain` |
| Aparência | `src/app/App.css` |

A interface não abre o banco e não cria processo. O backend não desenha tela. Um comando novo entra nos dois lados no mesmo cambio: a função Rust e o método em `tauriApi`.

O contrato visual, de frontend e de backend está em [padrões de desenvolvimento](../patterns/REGISTER.md).

[Índice técnico](README.md)
