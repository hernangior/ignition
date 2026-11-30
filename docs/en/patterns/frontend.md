# Frontend

**English** | [Português (Brasil)](../../pt-BR/patterns/frontend.md)

The React interface must not execute processes or open SQLite directly. Those responsibilities belong to the Rust backend.

- Feature modules: `catalog`, `execution`, `ports`, `layout`, and `workspace`.
- Shared behavior: `src/shared`.
- Pure rules: `domain`.
- State and effects: `hooks`.
- Components: `components`.
- Tauri integration: `src/shared/infrastructure/tauriApi.ts`.

All visible text uses `src/shared/i18n.ts`. English (United States) is the default, and Portuguese (Brazil) is the persisted alternative.
