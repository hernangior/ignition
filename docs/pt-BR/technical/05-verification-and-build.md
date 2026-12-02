# 05 · Verificações e build

[English](../../en/technical/05-verification-and-build.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/technical/05-verification-and-build.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

<img src="../../assets/readme/sections/development.svg" alt="Desenvolvimento: compilar a interface, testar o backend e gerar o aplicativo" width="100%">

Na raiz do repositório:

```powershell
npm run build
node --experimental-strip-types --test tests\catalog\compactView.test.mjs tests\catalog\forms.test.mjs tests\catalog\ordering.test.mjs tests\execution\execution.test.mjs tests\execution\logStore.test.mjs tests\ports\portCleanup.test.mjs
cargo test --manifest-path .\src-tauri\Cargo.toml
```

`npm run build` verifica o TypeScript e gera a interface em `dist`. Os testes Node cobrem regras de formulário, ordem, execução e portas, e pedem Node.js 22.12 ou superior. Os testes Rust cobrem persistência, migração, ordem das etapas e coordenação de processos. Onde colocar um teste novo está em [testes](../patterns/tests.md).

## Instalador

```powershell
npm run tauri build
```

O executável fica em `src-tauri\target\release`. Os pacotes, como instaladores, ficam em `src-tauri\target\release\bundle`. O build usa os mesmos pré-requisitos de [instalação](03-requirements-and-installation.md).

## Scripts

| Comando | Resultado |
|---|---|
| `npm run tauri dev` | Aplicativo desktop em desenvolvimento |
| `npm run build` | Verificação de tipos e build da interface |
| `npm run dev` | Só o Vite. Sem banco e sem automações |
| `npm run preview` | Pré-visualiza a interface compilada no navegador |
| `npm run tauri build` | Aplicativo e bundles |
| `cargo test --manifest-path .\src-tauri\Cargo.toml` | Testes do backend |

## Problemas comuns

| Sintoma | O que verificar |
|---|---|
| Node ou Vite recusa a versão | `node --version` precisa ser 20.19+ ou 22.12+. Depois rode `npm ci` de novo. |
| O backend Rust não compila | rustup com toolchain MSVC e o workload Desktop development with C++. |
| A janela não abre ou falta WebView | Instale ou repare o Microsoft Edge WebView2 Runtime. |
| O ícone antigo continua na barra de tarefas | Feche e abra de novo com `npm run tauri dev`. Numa cópia instalada, gere e instale outro pacote. Um atalho fixado antigo pode precisar ser fixado de novo. |
| `npm run dev` abre o navegador sem as funções | Use `npm run tauri dev`. |
| A porta de desenvolvimento está ocupada | O Vite usa a porta fixa 1420 e para se ela estiver em uso. |
| Um comando falha no botão | Rode o mesmo comando no PowerShell. Confira a pasta, o `PATH`, a permissão e o código de saída. No modo aguardar, a sequência para na primeira falha. |
| O comando pede interação | O painel não envia tecla ao processo. Use opções não interativas. |
| Um processo continua depois de fechar o app | O comando pode ter aberto processo fora do grupo, ou entregue o trabalho a outro programa. Esses não são encerrados pelo Ignition. |
| Os dados não aparecem em outra máquina | O banco é local. Copie `ignition.db` com o aplicativo fechado. |

## Antes de compartilhar uma alteração

Confirme o fluxo na janela desktop e rode `npm run build` e os testes da camada alterada. Funcionalidade nova segue o [registro de padrões](../patterns/REGISTER.md). Atualize a documentação técnica ou o manual quando mudar instalação, armazenamento, comandos ou um caminho da interface.

⚠️ Não inclua credencial, banco, log nem caminho pessoal. Remover um arquivo da versão atual não o tira dos commits antigos. Se uma credencial chegou a um commit, revogue-a. Confira também o e-mail de autoria dos commits.

[Índice técnico](README.md)
