# 06 · Estrutura do projeto

[English](../../en/technical/06-structure.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/technical/06-structure.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

<img src="../../assets/readme/sections/structure.svg" alt="Estrutura do projeto: interface, backend Rust e recursos Tauri" width="100%">

```text
ignition/
├── docs/
│   ├── en/                     # Documentação em inglês
│   ├── pt-BR/                  # Documentação em português
│   └── assets/                 # Capturas, banner e ilustrações compartilhadas
├── .cursor/rules/              # Regras carregadas por agentes de IA
├── AGENTS.md                   # Entrada para agentes de IA
├── src/
│   ├── app/                    # Composição da janela e estilos
│   ├── modules/
│   │   ├── catalog/            # Automações, botões e formulários
│   │   ├── execution/          # Execuções, saída e parada
│   │   ├── ports/              # Portas TCP
│   │   ├── layout/             # Lateral, barra, resumo e tema
│   │   └── workspace/          # Espaços e seleção
│   └── shared/                 # Diálogos, ícones e tauriApi
├── tests/                      # Testes do domínio da interface
├── src-tauri/
│   ├── capabilities/           # Permissões da janela
│   ├── icons/                  # Ícones do aplicativo
│   └── src/                    # Comandos, banco, portas e processos
├── index.html
├── package.json
└── vite.config.ts
```

Cada módulo reparte `components/` (React), `hooks/` (estado) e `domain/` (regras sem interface). Os hooks passam por `src/shared/infrastructure/tauriApi.ts`.

Componentes usam PascalCase. Hooks e o restante dos arquivos TypeScript usam camelCase. Teste da interface é `*.test.mjs`, na pasta do módulo correspondente.

A arte do ícone está em `src-tauri/icons/source.png`, com transparência ao redor do emblema. Para regenerar os formatos nativos, na raiz:

```powershell
npm run tauri -- icon src-tauri\icons\source.png
```

[Índice técnico](README.md)
