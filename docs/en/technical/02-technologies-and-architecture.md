# Technologies and Architecture

**English** | [Português (Brasil)](../../pt-BR/technical/02-technologies-and-architecture.md)

Ignition combines a React 19 and TypeScript interface with a Rust backend running through Tauri 2.

- Frontend: React, TypeScript, Vite, and Lucide icons.
- Desktop runtime: Tauri 2.
- Backend: Rust 2024 Edition.
- Persistence: bundled SQLite.
- Windows process control: native job objects and process-group coordination.

The interface calls only registered Tauri commands. Database access and process creation remain in the Rust backend.
