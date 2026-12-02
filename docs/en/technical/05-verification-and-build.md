# Verification and Build

**English** | [Português (Brasil)](../../pt-BR/technical/05-verification-and-build.md)

<img src="../../assets/readme/sections/en-US/development.svg" alt="Validate, test, and build the desktop application" width="100%">

Run the relevant checks in the project root:

```powershell
npm run build
node --experimental-strip-types --test tests\catalog\compactView.test.mjs tests\catalog\forms.test.mjs tests\catalog\ordering.test.mjs tests\execution\execution.test.mjs tests\execution\logStore.test.mjs tests\ports\portCleanup.test.mjs
cargo test --manifest-path .\src-tauri\Cargo.toml
```

Create the application packages with:

```powershell
npm run tauri build
```

⚠️ Do not include credentials, databases, logs, or personal paths when sharing changes.
