# Testes

[English](../../en/patterns/tests.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/patterns/tests.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

Há duas suítes. As duas precisam passar quando a alteração cruza interface e backend. Uma alteração só de estilo não pede teste novo; uma alteração de regra pede.

## QA-03 · Verificar a interface

Na raiz:

```powershell
npm run build
```

Isso checa o TypeScript e gera `dist`. `dist` não é versionado. Para abrir o aplicativo de verdade, use `npm run tauri dev`. `npm run dev` sozinho não tem os comandos nativos.

## QA-01 · Domínio da interface

Node.js 22.12 ou superior:

```powershell
node --experimental-strip-types --test tests\catalog\compactView.test.mjs tests\catalog\forms.test.mjs tests\catalog\ordering.test.mjs tests\execution\execution.test.mjs tests\execution\logStore.test.mjs tests\ports\portCleanup.test.mjs
```

O arquivo importa a função de `src/modules/<módulo>/domain/*.ts` com `node:test` e `node:assert/strict`. O nome do `test()` descreve o comportamento: o que entra e o que tem de sair. Cubra o vazio, o valor válido e o rejeitado.

Não suba DOM, não leia arquivo do usuário e não chame Tauri. Se a regra precisar disso, ela ainda não está no domínio.

Ao criar `tests/<módulo>/<assunto>.test.mjs`, inclua o caminho no comando acima e neste documento.

## QA-02 · Backend

```powershell
cargo test --manifest-path .\src-tauri\Cargo.toml
```

O Rust usa `edition = "2024"` e `rust-version = "1.89"` em `src-tauri/Cargo.toml`. O rustup usa a stable configurada em `rust-toolchain.toml`; não reduza a versão mínima sem verificar a compilação completa.

⚠️ O teste mora em `#[cfg(test)] mod tests` no arquivo da função. Banco de teste é `Connection::open_in_memory()`, seguido de `initialize_database`. Não aponte para `ignition.db`.

Cada migração nova ganha um teste que parte do `user_version` anterior, chama a inicialização duas vezes e mostra que contagem, vínculo e workspace continuam lá.

Teste de processo que abre PowerShell fica atrás de `#[cfg(windows)]` quando depende do sistema. Ele não usa caminho fixo da máquina; use `std::env::temp_dir()` quando precisar de pasta.

## O que a verificação não cobre

A suíte não abre a janela. Depois de mudar fluxo visível, percorra no aplicativo: criar, salvar, cancelar, executar e o estado vazio, em tema claro e escuro, na largura normal e abaixo de 900px. Confira ícone no botão, ícone ao lado do título do modal e lista sem item de altura diferente.
