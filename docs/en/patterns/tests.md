# Tests

**English** | [Português (Brasil)](../../pt-BR/patterns/tests.md)

Run the relevant checks:

```powershell
npm run build
node --experimental-strip-types --test tests\catalog\compactView.test.mjs tests\catalog\forms.test.mjs tests\catalog\ordering.test.mjs tests\execution\execution.test.mjs tests\execution\logStore.test.mjs tests\ports\portCleanup.test.mjs
cargo test --manifest-path .\src-tauri\Cargo.toml
```

Frontend domain tests use Node.js and do not use a DOM or Tauri. Rust tests use in-memory SQLite and test migrations repeatedly to verify data preservation.

⚠️ Use an in-memory test database; do not point tests at the user's database.
