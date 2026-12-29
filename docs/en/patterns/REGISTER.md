# Pattern Register

**English** | [Português (Brasil)](../../pt-BR/patterns/REGISTER.md)

Use an existing pattern before creating a new one. Reusable behavior must be registered before it becomes a project convention.

## Interface

- UI-04: modal footer actions share the full row width equally.
- UI-05: workflow card footer actions share the row equally and use the same radius.
- UI-09: top-bar selectors reuse the workspace switcher's trigger, menu, selection, and keyboard interaction styles.
- UI-10: library groups, automation rows, the automation library, and the button panel collapse to a compact view with the existing icon button or a secondary action. The panel and the library start compact.
- UI-11: hero actions stack at equal size; panel and library heading actions share equal widths and align as columns. Create, edit, collapse, and output use distinct existing token treatments.

## Frontend

- FE-01: feature modules use `components`, `hooks`, and `domain`.
- FE-02: pure rules stay in `domain`; effects stay in hooks; Tauri calls stay in `tauriApi`.
- FE-03: destructive actions use the shared confirmation flow.
- FE-04: technical folders and file names use English.
- FE-05: English (United States) is the default; Portuguese (Brazil) is a persisted alternative.

## Backend

- BE-01: Tauri commands return `Result<T, String>`.
- BE-02: SQLite queries are parameterized and migrations use `user_version`.
- BE-03: automation processes use `ProcessGroup`.
- BE-04: port termination rechecks process identity and port ownership.

## Tests

- QA-01: frontend domain rules use Node.js tests.
- QA-02: backend rules use Rust tests with in-memory SQLite.
- QA-03: run `npm run build` for interface changes.
