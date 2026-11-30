# Requirements and Installation

**English** | [Português (Brasil)](../../pt-BR/technical/03-requirements-and-installation.md)

## Requirements

- Windows 10 or 11
- WebView2 Runtime
- Node.js 22.12 or newer
- Rust 1.89 or newer with the MSVC toolchain
- Microsoft C++ Build Tools with the Desktop development with C++ workload

## Development

```powershell
npm ci
npm run tauri dev
```

Use `npm run dev` only for the browser interface. Workspace and automation features require Tauri.
