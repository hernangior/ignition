# Backend

**English** | [Português (Brasil)](../../pt-BR/patterns/backend.md)

The backend is the Rust crate in `src-tauri`.

- Register every Tauri command in `generate_handler!` and expose it through `tauriApi`.
- Do not include internal SQL or raw Win32 details in user-facing errors.
- Parameterize SQLite operations.
- Create processes through `ProcessGroup`.
- ⚠️ Never elevate privileges.
- Recheck process identity, start time, and port ownership before termination.
