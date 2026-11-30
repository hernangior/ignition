# 03 · Requisitos e instalação

[English](../../en/technical/03-requirements-and-installation.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/technical/03-requirements-and-installation.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

<img src="../../assets/readme/sections/requirements.svg" alt="Requisitos para compilar e executar o Ignition no Windows" width="100%">

## Requisitos

1. Windows 10 ou 11 e o Microsoft Edge WebView2 Runtime. O WebView2 já vem na maioria das instalações atuais. Instale-o se estiver ausente.
2. Node.js e npm. O Vite deste projeto pede Node.js 20.19 ou superior, ou 22.12 ou superior.
3. Rust via rustup, com a toolchain MSVC. O projeto usa a edição Rust 2024 e exige Rust 1.89 ou posterior. O arquivo `rust-toolchain.toml` seleciona a stable do Rust para Windows.
4. Microsoft C++ Build Tools, com o workload Desktop development with C++ (Desenvolvimento para desktop com C++).

Confira em um PowerShell novo:

```powershell
node --version
npm --version
rustc --version
cargo --version
```

O SQLite não é instalado à parte. Os pré-requisitos oficiais do Tauri para Windows estão em [v2.tauri.app/start/prerequisites](https://v2.tauri.app/start/prerequisites/).

## Primeira execução

<img src="../../assets/readme/sections/quickstart.svg" alt="Primeira execução: prepare o ambiente e inicie o aplicativo" width="100%">

Abra um PowerShell na pasta do clone:

```powershell
cd "C:\caminho\para\ignition"
npm ci
npm run tauri dev
```

`npm ci` vale na primeira vez e de novo quando `package-lock.json` mudar. `npm run tauri dev` compila o nativo e abre a janela maximizada. A primeira compilação Rust pode levar alguns minutos. Mantenha o terminal aberto. Feche a janela ou pressione `Ctrl+C` para encerrar.

💡 `npm run dev` sobe só o Vite. Cadastro, banco e automações dependem da janela Tauri. No navegador comum essas ações não funcionam.

Para conferir o ambiente, cadastre uma automação com o comando abaixo, coloque-a num botão e execute. A saída deve mostrar o texto.

```powershell
Write-Output "Ignition funcionando"
```

O passo a passo das telas está no [manual operacional](../operations/README.md).

## Uso seguinte

<img src="../../assets/readme/sections/routine.svg" alt="Rotina diária: iniciar o Ignition, executar botões e acompanhar as saídas" width="100%">

Com o ambiente já instalado:

```powershell
cd "C:\caminho\para\ignition"
npm run tauri dev
```

Depois de gerar um instalador, o uso normal abre o Ignition pelo menu Iniciar. Essa cópia instalada não precisa de Node, Vite nem terminal.

[Índice técnico](README.md)
