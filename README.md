<a id="topo"></a>

<div align="center">
  <img src="docs/readme/banner.svg" alt="Ignition — painel local de automações para Windows" width="100%">
  <br><br>
  <img src="src-tauri/icons/icon.png" alt="Ícone do Ignition: uma chama sobre um botão de partida azul" width="96">
  <h1>Ignition</h1>
  <p><strong>Um clique para colocar seu ambiente de trabalho em movimento.</strong></p>
  <p>Monte sequências de comandos PowerShell reutilizáveis, execute-as em um aplicativo desktop local e acompanhe o que está acontecendo em tempo real.</p>
</div>

<div align="center">

[![Windows](https://img.shields.io/badge/Plataforma-Windows-0078D4?style=flat-square&logo=windows&logoColor=white)](docs/technical/03-requirements-and-installation.md)
[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?style=flat-square&logo=tauri&logoColor=white)](https://v2.tauri.app/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Rust](https://img.shields.io/badge/Rust-2024%20Edition-000000?style=flat-square&logo=rust&logoColor=white)](https://www.rust-lang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-local-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Versão](https://img.shields.io/badge/vers%C3%A3o-0.1.0-526fd0?style=flat-square)](docs/technical/01-overview.md)
[![License](https://img.shields.io/badge/Licença-MIT-blue?style=flat-square)](#licenca)

</div>

> [!NOTE]
> O Ignition foi desenvolvido para **Windows**. A interface e os dados ficam no dispositivo; as automações são executadas pelo PowerShell com as permissões da conta que abriu o aplicativo.

## Documentação

O detalhe está em [`docs`](docs/README.md), separado para não concentrar tudo neste arquivo.

| | Documento | Para quem |
|---|---|---|
| Técnica | [Arquitetura, instalação, dados, testes e estrutura](docs/technical/README.md) | Quem desenvolve ou compila |
| Operacional | [Telas, botões, modais e caminhos, no tema claro e no escuro](docs/operations/README.md) | Quem usa o aplicativo |
| Padrões | [Guidelines para funcionalidades novas](docs/patterns/REGISTER.md) | Quem altera a interface ou o backend |

## Primeira execução

Na pasta do projeto, com [os requisitos](docs/technical/03-requirements-and-installation.md) já instalados:

```powershell
npm ci
npm run tauri dev
```

`npm run dev` sozinho não abre o aplicativo de verdade: o cadastro e as automações dependem da janela Tauri.

## Licença

O Ignition é disponibilizado sob a [licença MIT](LICENSE).

## Contato

| Canal | Contato |
|---|---|
| E-mail | [hernangior@gmail.com](mailto:hernangior@gmail.com) |
| LinkedIn | [linkedin.com/in/hernangior](https://www.linkedin.com/in/hernangior/) |
