# Requirements and Installation

**English** | [Português (Brasil)](../../pt-BR/technical/03-requirements-and-installation.md)

<img src="../../assets/readme/sections/en-US/requirements.svg" alt="Tools required to build Ignition on Windows" width="100%">

## Requirements

- Windows 10 or 11
- WebView2 Runtime
- Node.js 22.12 or newer
- Rust 1.89 or newer with the MSVC toolchain
- Microsoft C++ Build Tools with the Desktop development with C++ workload

## Development

<img src="../../assets/readme/sections/en-US/quickstart.svg" alt="Prepare the environment and start Ignition" width="100%">

```powershell
npm ci
npm run tauri dev
```

💡 Use `npm run dev` only for the browser interface. Workspace and automation features require Tauri.

## Daily use

<img src="../../assets/readme/sections/en-US/routine.svg" alt="Starting Ignition and monitoring workflows during daily use" width="100%">

Once the environment is installed, use `npm run tauri dev` to start the development application. An installed copy can be opened from the Windows Start menu.
