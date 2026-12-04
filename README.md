🇺🇸 **English** | 🇧🇷 [Português (Brasil)](README.pt-BR.md)

<a id="top"></a>

<div align="center">
  <img src="docs/assets/readme/en-US/banner.svg" alt="Ignition - local automation dashboard for Windows" width="100%">
  <br><br>
  <img src="src-tauri/icons/icon.png" alt="Ignition icon: a flame over a blue start button" width="96">
  <h1>Ignition</h1>
  <p><strong>One click to get your work environment moving.</strong></p>
  <p>Build reusable PowerShell command sequences, run them from a local desktop application, and follow activity in real time.</p>
</div>

<p align="center">
  <img src="docs/assets/readme/before.gif" alt="Before: PowerShell windows open side by side and each one keeps scrolling" width="49%">
  <img src="docs/assets/readme/after.gif" alt="After: those windows fold into Ignition, where one click runs the sequence and one screen follows it" width="49%">
</p>
<p align="center">
  <sub><strong>Before</strong> — one terminal for every command &nbsp;&nbsp;·&nbsp;&nbsp; <strong>After</strong> — one click runs the sequence</sub>
</p>

<p align="center">
  <img src="docs/assets/readme/flow.gif" alt="Ignition flow, dark theme first and then light: control center, workspaces, a reusable PowerShell automation, an action-button sequence, run confirmation, live execution, copied output, a port conflict, and the stop confirmation" width="100%">
</p>

<div align="center">

[![Windows](https://img.shields.io/badge/Platform-Windows-0078D4?style=flat-square&logo=windows&logoColor=white)](docs/en/technical/03-requirements-and-installation.md)
[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?style=flat-square&logo=tauri&logoColor=white)](https://v2.tauri.app/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Rust](https://img.shields.io/badge/Rust-2024%20Edition-000000?style=flat-square&logo=rust&logoColor=white)](https://www.rust-lang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-local-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Version](https://img.shields.io/badge/version-0.1.0-526fd0?style=flat-square)](docs/en/technical/01-overview.md)
[![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](#license)

</div>

> [!NOTE]
> Ignition is developed for **Windows**. The interface and data stay on the device; automations run through PowerShell with the permissions of the account that opened the application.

## Documentation

The project documentation is available in [`docs`](docs/en/README.md).

| | Document | Audience |
|---|---|---|
| Technical | [Architecture, installation, data, tests, and structure](docs/en/technical/README.md) | Developers and builders |
| Operations | [Screens, buttons, modals, and workflows in light and dark themes](docs/en/operations/README.md) | Application users |
| Patterns | [Guidelines for new features](docs/en/patterns/REGISTER.md) | Interface and backend contributors |
| Portuguese | [Brazilian Portuguese documentation](README.pt-BR.md) | Portuguese readers |

## First run

In the project directory, after installing the [requirements](docs/en/technical/03-requirements-and-installation.md):

```powershell
npm ci
npm run tauri dev
```

`npm run dev` only starts the browser interface. Automation and workspace features require `npm run tauri dev`.

## Contributing

See the [contribution guidelines](CONTRIBUTING.md).

## License

Ignition is available under the [MIT license](LICENSE).

## Contact

| Channel | Contact |
|---|---|
| E-mail | [hernangior@gmail.com](mailto:hernangior@gmail.com) |
| LinkedIn | [linkedin.com/in/hernangior](https://www.linkedin.com/in/hernangior/) |
