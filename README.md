<a id="topo"></a>

<div align="center">
  <img src="docs/readme/banner.svg" alt="Ignition — painel local de automações para Windows" width="100%">
  <br><br>
  <img src="src-tauri/icons/icon.png" alt="Ícone do Ignition: uma chama sobre um botão de partida azul" width="96">
  <h1>Ignition</h1>
  <p><strong>Um clique para colocar seu ambiente de trabalho em movimento.</strong></p>
  <p>Monte sequências de comandos PowerShell reutilizáveis, execute-as em um aplicativo desktop local e acompanhe o que está acontecendo em tempo real.</p>
</div>

<div align="center">

[![Windows](https://img.shields.io/badge/Plataforma-Windows-0078D4?style=flat-square&logo=windows&logoColor=white)](#requisitos)
[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?style=flat-square&logo=tauri&logoColor=white)](https://v2.tauri.app/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Rust](https://img.shields.io/badge/Rust-2024%20Edition-000000?style=flat-square&logo=rust&logoColor=white)](https://www.rust-lang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-local-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Versão](https://img.shields.io/badge/vers%C3%A3o-0.1.0-526fd0?style=flat-square)](#topo)
[![License](https://img.shields.io/badge/Licença-MIT-blue?style=flat-square)](#licenca)

**[📚 Navegação](#navegacao)** ·
**[🚀 Primeira execução](#primeira-execucao)** ·
**[▶️ Rotina](#rotina)** ·
**[🏗️ Arquitetura](#arquitetura)** ·
**[🛡️ Segurança](#seguranca)**

</div>

> [!NOTE]
> O Ignition foi desenvolvido para **Windows**. A interface e os dados ficam no dispositivo; as automações são executadas pelo PowerShell com as permissões da conta que abriu o aplicativo.

<a id="navegacao"></a>
## 🧭 Navegação

| | Seção | Conteúdo |
|---|---|---|
| 01 | [Visão geral](#visao-geral) | Propósito, conceitos e público |
| 02 | [Funcionalidades](#funcionalidades) | O que o aplicativo faz |
| 03 | [Tecnologias e arquitetura](#arquitetura) | Stack, componentes e fluxo |
| 04 | [Requisitos](#requisitos) | O que instalar no Windows |
| 05 | [Primeira execução](#primeira-execucao) | Preparar o ambiente e iniciar o app |
| 06 | [Rotina de uso](#rotina) | Desenvolvimento, execução e exemplo inicial |
| 07 | [Dados e configuração](#dados) | Banco local, backup e migração |
| 08 | [Segurança e limitações](#seguranca) | Permissões, comandos e processos |
| 09 | [Verificações e build](#desenvolvimento) | Testes, compilação e solução de problemas |
| — | [Guidelines de desenvolvimento](docs/padroes/REGISTRO.md) | Padrões visuais, de interface, de front, de back e de testes para funcionalidades novas |
| 10 | [Estrutura do projeto](#estrutura) | Onde encontrar cada parte |
| 11 | [Referências e licença](#referencias) | Documentação oficial e condições de uso |
| 12 | [Contato](#contato) | E-mail e LinkedIn do mantenedor |

---

<a id="visao-geral"></a>
## 01 · Visão geral

<img src="docs/readme/sections/overview.svg" alt="Visão geral: Ignition é um centro de controle local para executar automações" width="100%">

**Ignition** é um painel desktop para organizar tarefas repetitivas do ambiente de desenvolvimento ou trabalho. Em vez de abrir vários terminais e repetir comandos manualmente, você cadastra **automações** e as reúne em **botões de ação** que podem ser executados com um clique.

O aplicativo é local: não requer conta, servidor ou banco de dados externo. O cadastro é persistido em SQLite no computador; a interface desktop é fornecida pelo Tauri e os comandos são iniciados pelo PowerShell do Windows.

### Conceitos principais

| Conceito | Significado |
|---|---|
| **Workspace** | Espaço com nome, descrição e ícone próprios que mantém suas automações e botões separados dos demais. |
| **Automação** | Uma etapa reutilizável: nome, comando PowerShell e, opcionalmente, diretório de trabalho. |
| **Botão de ação** | Uma sequência ordenada de uma ou mais automações. Pode reutilizar etapas e repetir uma etapa mais de uma vez. |
| **Aguardar conclusão** | Executa uma etapa sem terminal interativo, mostra a saída no Ignition e só avança após o processo terminar com sucesso. |
| **Executar em segundo plano e continuar** | Inicia o comando sem abrir outra janela, avança para a próxima etapa e mantém a saída no Ignition; não determina quando o serviço está pronto. |

Editar uma automação altera o comando em todos os botões que a utilizam. Para excluí-la, primeiro remova suas vinculações. A exclusão de um botão não remove as automações que ele usa.

<a id="funcionalidades"></a>
## 02 · Funcionalidades

<img src="docs/readme/sections/features.svg" alt="Funcionalidades: automações reutilizáveis, sequências, execução e acompanhamento" width="100%">

- 🧩 **Biblioteca de automações:** crie, edite e exclua comandos; informe uma pasta de trabalho opcional.
- 🗂️ **Workspaces:** crie espaços pela lateral e alterne entre eles pela lista ou pelo seletor no breadcrumb. Para editar, abra o workspace e use o botão junto ao nome. Use **Ver todos** para pesquisar e escolher entre muitos espaços na área principal. Cada espaço possui sua própria biblioteca e seus botões; o último selecionado é reaberto.
- 🔗 **Botões compostos:** organize várias automações em uma sequência; reutilize ou repita etapas.
- ↕️ **Ordenação visual:** altere a ordem das etapas no editor do botão.
- ✏️ **Edição de etapas:** edite uma automação diretamente na sequência do botão sem perder as alterações ainda não salvas no editor. Ao salvar a automação, a alteração vale para todos os botões que a utilizam, mesmo se o editor do botão for cancelado.
- 📌 **Prioridade inteligente:** botões em execução aparecem primeiro; depois vêm os mais iniciados, com desempate por nome. A contagem começa após a atualização e fica salva no banco local.
- 🗂️ **Biblioteca agrupada:** automações permanecem agrupadas por botão. Grupos com automações em execução aparecem em destaque e primeiro; dentro deles, as ativas vêm antes das demais, ordenadas por frequência. Compartilhadas aparecem em cada botão associado e as não vinculadas ficam em grupo próprio.
- 🪟 **Dois modos de execução por etapa:** aguarde o comando ou execute em segundo plano e continue, com a saída dos dois modos no painel.
- 📟 **Saída em tempo real:** acompanhe `stdout` e erros abaixo de cada automação na biblioteca, separados por botão e execução. Ao iniciar uma execução, o aplicativo leva você à biblioteca; use **Ver saídas** para voltar quando quiser.
- ⏹️ **Interrupção por execução:** pare uma sequência e os processos associados sem interromper outros botões.
- 🔌 **Conflitos de portas TCP:** cadastre as portas na automação que inicia o servidor. O painel identifica processos que estão escutando e oferece **Encerrar e iniciar**, após confirmação e nova verificação; também é possível encerrá-los individualmente. Sem portas cadastradas, o painel alerta antes de executar, pois não consegue detectar conflitos. A verificação ocorre ao abrir o painel, periodicamente e novamente ao iniciar.
- 📋 **Copiar e limpar saída:** copie ou limpe as linhas de cada automação e execução sem afetar as demais.
- ⚡ **Execução paralela:** botões diferentes podem rodar ao mesmo tempo; o mesmo botão não pode iniciar outra execução enquanto estiver ativo.
- 🎨 **Ícones personalizados:** para workspaces, automações e botões, selecione um ícone integrado ou uma imagem PNG, JPEG ou WebP de até 500 KB.
- ⌨️ **Fechamento de diálogos:** use Esc ou Alt+F4 para fechar o diálogo aberto; sem diálogo, Alt+F4 fecha o aplicativo. Durante um salvamento, aguarde sua conclusão.
- 🌗 **Tema claro e escuro:** segue inicialmente a preferência do sistema; a troca manual vale enquanto o aplicativo estiver aberto.
- ℹ️ **Informações do aplicativo:** a lateral mostra a versão configurada no Tauri, a data do build da interface, a última modificação dos arquivos fonte e o último commit de código. A seção permanece aberta em janelas com largura acima de 900 px e altura de pelo menos 500 px; em janelas largas com menos altura, pode ser aberta manualmente. Com a lateral compacta, o botão abre as informações em um modal centralizado. As datas são capturadas no build ou na inicialização do servidor de desenvolvimento. A data dos fontes usa os horários do sistema de arquivos, que podem mudar ao copiar ou obter o projeto; a data do commit não inclui alterações não commitadas e fica indisponível sem Git ou histórico. Em desenvolvimento, o build é identificado como tal.
- 💾 **Persistência local:** botões, automações, comandos, diretórios e ícones ficam no banco SQLite do usuário.

### Exemplo de fluxo

```text
Botão "Preparar projeto"
  1. Abrir a pasta no editor       → aguardar conclusão
  2. Iniciar o servidor local      → executar em segundo plano e continuar
  3. Abrir a aplicação no browser  → aguardar conclusão
```

Uma etapa em segundo plano é considerada iniciada quando o processo é criado — não quando o programa termina ou fica pronto. Para depender da disponibilidade de um serviço, inclua uma verificação explícita em um script ou em uma etapa posterior.

<a id="arquitetura"></a>
## 03 · Tecnologias e arquitetura

<img src="docs/readme/sections/architecture.svg" alt="Arquitetura: interface React e TypeScript integrada pelo Tauri a serviços Rust e banco SQLite local" width="100%">

### Stack

| Camada | Tecnologia | Uso |
|---|---|---|
| Aplicativo desktop | [Tauri 2](https://v2.tauri.app/) | Janela nativa, integração com o sistema e comunicação com a interface |
| Interface | [React 19](https://react.dev/) + [TypeScript 6](https://www.typescriptlang.org/) | Painel, biblioteca, editores e estado das execuções |
| Estilos e ícones | CSS, [Lucide React](https://lucide.dev/) e fontes Manrope/JetBrains Mono | Apresentação, ícones e tipografia |
| Ferramenta de desenvolvimento | [Vite 8](https://vite.dev/) | Servidor de desenvolvimento e build da interface |
| Backend nativo | [Rust 2024](https://www.rust-lang.org/) | Comandos do Tauri, orquestração de processos e persistência |
| Persistência | [SQLite](https://www.sqlite.org/) via [rusqlite](https://docs.rs/rusqlite/) | Armazenamento local; SQLite é compilado junto (`bundled`) |
| Execução de automações | Windows PowerShell (`powershell.exe`) | Execução dos comandos cadastrados |
| Processos Windows | Windows Job Objects | Agrupamento e interrupção dos processos associados a uma execução |

### Fluxo interno

```text
Interface React
    │ invoke / eventos do Tauri
    ▼
Comandos Rust ───────► SQLite local
    │
    ├──► powershell.exe (aguardar; saída capturada pelo painel)
    └──► powershell.exe (segundo plano; saída capturada; avançar ao iniciar)
```

O frontend conversa com comandos Tauri para listar, salvar, remover e executar itens. O backend valida e persiste os dados; durante a execução, publica eventos para atualizar a saída e o estado de cada etapa. Cada fluxo tem um grupo de processos próprio.

<a id="requisitos"></a>
## 04 · Requisitos

<img src="docs/readme/sections/requirements.svg" alt="Requisitos para compilar e executar o Ignition no Windows" width="100%">

Para desenvolver e compilar no Windows, instale:

1. **Windows 10 ou 11** e o **Microsoft Edge WebView2 Runtime**. O WebView2 já vem na maioria das instalações atuais do Windows; instale-o se estiver ausente.
2. **Node.js e npm**. O Vite usado pelo projeto requer Node.js **20.19+** ou **22.12+**.
3. **Rust via rustup**, com a toolchain **MSVC**. O projeto usa a edição Rust 2024, que requer Rust **1.85 ou posterior**.
4. **Microsoft C++ Build Tools**, com o workload **Desktop development with C++** (Desenvolvimento para desktop com C++).

Confira as instalações em um novo terminal PowerShell:

```powershell
node --version
npm --version
rustc --version
cargo --version
```

Consulte os [pré-requisitos oficiais do Tauri para Windows](https://v2.tauri.app/start/prerequisites/). O SQLite não precisa ser instalado separadamente.

<a id="primeira-execucao"></a>
## 05 · Primeira execução

<img src="docs/readme/sections/quickstart.svg" alt="Primeira execução: prepare o ambiente e inicie o aplicativo" width="100%">

### 1. Abra um PowerShell na pasta do projeto

Substitua o caminho de exemplo pelo local onde está seu clone:

```powershell
cd "C:\caminho\para\ignition"
```

### 2. Instale as dependências JavaScript

Execute na primeira configuração da máquina e novamente quando o arquivo `package-lock.json` mudar:

```powershell
npm ci
```

### 3. Inicie o aplicativo desktop em modo de desenvolvimento

```powershell
npm run tauri dev
```

O comando compila a aplicação nativa e abre a janela do Ignition maximizada. Na primeira execução, a compilação Rust pode demorar alguns minutos. Mantenha o terminal aberto enquanto usa o app; feche a janela ou pressione `Ctrl+C` para encerrar.

> **Importante:** `npm run dev` inicia somente o servidor web da interface. O cadastro, o banco local e as automações dependem da janela Tauri; não são funcionais em um navegador comum.

### 4. Crie e execute seu primeiro botão

1. Na seção **Automações**, selecione **Nova automação**.
2. Cadastre uma etapa chamada `Primeira etapa` com este comando:

   ```powershell
   Write-Output "Ignition funcionando"
   ```

3. Salve a automação e selecione **Novo botão de ação**.
4. Dê um nome ao botão, escolha um ícone, adicione a automação e salve.
5. Selecione **Executar**. A mensagem `Ignition funcionando` deve aparecer abaixo da automação na biblioteca.

<a id="rotina"></a>
## 06 · Rotina de uso

<img src="docs/readme/sections/routine.svg" alt="Rotina diária: iniciar o Ignition, executar botões e acompanhar as saídas" width="100%">

### Iniciar o ambiente de desenvolvimento

Quando o ambiente já estiver instalado:

```powershell
cd "C:\caminho\para\ignition"
npm run tauri dev
```

Use os botões existentes no painel para iniciar seus fluxos. Para encerrar o ambiente de desenvolvimento, feche o app ou pressione `Ctrl+C` no terminal.

### Usar uma versão compilada

Depois de instalar um pacote gerado pelo build, abra o Ignition pelo menu Iniciar ou atalho instalado. Não é necessário iniciar Node.js, Vite ou um servidor para o uso normal do aplicativo compilado.

### Escolher o modo de cada etapa

| Modo | Comportamento | Bom para |
|---|---|---|
| **Aguardar conclusão** | Executa sem terminal interativo, mostra a saída no painel e espera a etapa finalizar. Se o processo terminar com erro, a sequência é interrompida. | Comandos rápidos, abertura de pastas, verificações e tarefas que não exigem interação |
| **Executar em segundo plano e continuar** | Executa sem janela externa e passa imediatamente à etapa seguinte. A saída e os erros continuam no painel, identificados pelo nome da automação. | Servidores locais e processos de longa duração que não exigem interação |

Os dois modos capturam a saída, mas não fornecem entrada interativa ao comando. Use opções não interativas nos scripts. A opção antiga **Abrir terminal e continuar** passa a usar automaticamente a execução em segundo plano, inclusive nos botões já salvos.

O botão permanece ativo enquanto houver processos associados. **Parar** encerra esses processos nos dois modos. Uma falha em segundo plano aparece na saída e marca a execução como falha ao finalizar; não desfaz etapas que já foram iniciadas. As últimas linhas são recebidas antes de finalizar o painel da execução.

### Exemplo: preparar um projeto

Cadastre cada comando como automação, informe a pasta do projeto em **Diretório de trabalho** e adicione as etapas ao botão nesta ordem:

| Ordem | Comando | Modo sugerido |
|---|---|---|
| 1 | `code .` | Aguardar conclusão |
| 2 | `npm run dev` | Executar em segundo plano e continuar |
| 3 | `Start-Process explorer.exe -ArgumentList '.'` | Aguardar conclusão |
| 4 | `git pull` | Aguardar conclusão |

O comando `code` precisa estar disponível no `PATH`. Ajuste as etapas à sua rotina; ações como `git pull`, `git push`, exclusão de arquivos ou publicação remota podem alterar dados e devem ser incluídas somente quando você realmente quiser acioná-las pelo botão.

<a id="dados"></a>
## 07 · Dados e configuração

<img src="docs/readme/sections/data.svg" alt="Armazenamento local SQLite e informações de backup" width="100%">

### O que é persistido

O banco SQLite é criado automaticamente na pasta de dados do aplicativo:

```text
%APPDATA%\com.ignition.desktop\ignition.db
```

Ele contém workspaces, a seleção atual, automações, comandos, diretórios de trabalho, botões, a ordem das etapas, os modos de execução, a contagem de execuções iniciadas por botão e por automação e ícones personalizados. As imagens são armazenadas no próprio banco como dados da imagem.

### Backup e restauração

- **Backup:** feche o Ignition e copie `ignition.db` para um local seguro.
- **Restauração:** feche o aplicativo, coloque a cópia do banco na pasta acima e reabra o Ignition.
- Mantenha uma cópia antes de substituir ou remover o banco. O arquivo pode conter comandos e caminhos pessoais.

O Ignition cria o diretório e o banco na inicialização. A primeira migração também converte automações de um banco legado em botões de uma etapa. Ao atualizar para a versão com workspaces, os registros existentes são mantidos no **Workspace principal**.

### O que não é persistido

- As linhas de saída e os detalhes das execuções ficam apenas na memória do aplicativo; somente os totais de execuções iniciadas por botão e automação são persistidos.
- Trocar de workspace não interrompe execuções: volte ao espaço original para acompanhar a saída ou parar seus processos.
- Cada execução mantém no máximo as **500 linhas mais recentes**. É possível limpar a saída de uma automação sem afetar as outras; durante a execução, novas linhas continuam aparecendo.
- Fechar o Ignition elimina as saídas e estados de execução exibidos, mas não apaga as automações ou os botões salvos no banco.
- A preferência de tema manual vale apenas durante a sessão aberta; por padrão, o tema acompanha a preferência atual do Windows.

Não há arquivo `.env` nem configuração de servidor para a execução local do aplicativo.

O repositório não precisa conter seu banco, comandos ou caminhos pessoais. A pasta de dados é determinada pelo sistema operacional e as automações são cadastradas por cada usuário após instalar o aplicativo. O `.gitignore` também exclui bancos SQLite, arquivos `.env` e alguns formatos comuns de chaves, mas não substitui a revisão dos arquivos antes de compartilhar.

<a id="seguranca"></a>
## 08 · Segurança e limitações

<img src="docs/readme/sections/security.svg" alt="Aviso: os comandos executam com as permissões do usuário local" width="100%">

> [!WARNING]
> Uma automação executa comandos PowerShell reais. Cadastre apenas comandos que você compreende e confia.

- **Permissões:** os processos herdam as permissões do usuário que abriu o Ignition. O aplicativo não eleva privilégios automaticamente e não isola comandos em um sandbox.
- **Credenciais:** comandos e parâmetros são guardados no banco local em texto simples. Não coloque senhas, tokens, chaves privadas ou outros segredos nos comandos.
- **Fontes de comando:** revise cuidadosamente scripts e comandos copiados de fontes externas antes de salvá-los ou executá-los.
- **Modo aguardar:** não é interativo e não expõe o terminal ao usuário. A saída capturada aparece no painel, mas não é gravada permanentemente.
- **Modo segundo plano:** a saída é capturada enquanto o Ignition estiver aberto, sem janela PowerShell externa. Ao encerrar o Ignition, o Windows encerra à força os processos que permanecerem nos grupos gerenciados pelo aplicativo.
- **Parar:** a interrupção encerra à força os processos associados àquela execução; dados ainda não salvos podem ser perdidos. Não use como substituto para o encerramento normal de serviços que precisam concluir tarefas.
- **Portas:** a verificação considera todos os endereços locais da porta, e o encerramento pode afetar programas externos; confira endereços, nomes e PIDs antes de confirmar. Uma porta ocupada não identifica, por si só, a aplicação esperada. O Ignition verifica novamente a identidade do processo e a porta antes de encerrá-lo; processos protegidos ou inacessíveis não podem ser encerrados. Se algum processo permanecer ou outro aparecer, a execução é bloqueada. Outro programa ainda pode ocupar a porta após a última checagem.
- **Limites do rastreamento:** a captura inclui processos filhos que herdam a saída padrão e de erros. Comandos que abrem suas próprias janelas, redirecionam a saída para arquivos ou encaminham a execução a processos já existentes não têm essa saída capturada automaticamente. Programas que criam processos fora do grupo podem não ser acompanhados ou encerrados pelo Ignition. Para acompanhar um servidor, execute-o diretamente (por exemplo, `npm run dev`), sem abrir outro terminal via `Start-Process`.
- **Concorrência:** fluxos diferentes podem acessar simultaneamente os mesmos arquivos, serviços ou portas. Planeje suas etapas para evitar conflitos.
- **Sem sincronização:** o banco local não sincroniza automaticamente com outras máquinas.

<a id="desenvolvimento"></a>
## 09 · Verificações, build e solução de problemas

<img src="docs/readme/sections/development.svg" alt="Desenvolvimento: compilar a interface, testar o backend e gerar o aplicativo" width="100%">

### Verificações

Na raiz do repositório, rode:

```powershell
npm run build
cargo test --manifest-path .\src-tauri\Cargo.toml
```

`npm run build` executa o TypeScript em modo de verificação e gera a interface em `dist`. Os testes Rust exercitam persistência, migração, ordem das etapas e coordenação de execuções.

Para verificar as regras da interface com Node.js 22.12 ou superior:

```powershell
node --experimental-strip-types --test tests\catalog\forms.test.mjs tests\catalog\ordering.test.mjs tests\execution\execution.test.mjs tests\execution\logStore.test.mjs tests\ports\portCleanup.test.mjs
```

### Gerar o aplicativo e instaladores

```powershell
npm run tauri build
```

Os artefatos compilados ficam em `src-tauri\target\release`; os pacotes específicos, como instaladores, são colocados em `src-tauri\target\release\bundle`. O build precisa dos pré-requisitos nativos da seção [Requisitos](#requisitos).

### Solução de problemas comuns

| Sintoma | O que verificar |
|---|---|
| Node/Vite informa versão incompatível | Confirme Node.js `20.19+` ou `22.12+` com `node --version`; instale uma versão compatível e rode `npm ci` novamente. |
| Erro ao compilar o backend Rust no Windows | Confirme rustup com toolchain MSVC e o workload **Desktop development with C++** do Visual Studio Build Tools. |
| A janela não abre ou informa WebView ausente | Instale ou repare o Microsoft Edge WebView2 Runtime. |
| O ícone antigo aparece na barra de tarefas | Feche o Ignition e inicie-o novamente com `npm run tauri dev` para recompilar os recursos. Se usar uma versão instalada, gere e instale um novo pacote; um atalho fixado antigo pode precisar ser desafixado e fixado novamente. |
| `npm run dev` abre um browser sem funcionalidades | Inicie `npm run tauri dev`; `npm run dev` sozinho só serve a interface. |
| A porta de desenvolvimento já está em uso | O Vite usa a porta fixa `1420` e encerra se ela estiver ocupada. Feche o processo que a utiliza antes de tentar novamente. |
| Um comando falha no botão | Execute-o manualmente em PowerShell, confira a pasta de trabalho, o `PATH`, as permissões e o código de saída. A sequência em modo aguardar para na primeira etapa com falha. |
| O comando precisa de interação | Configure argumentos não interativos; o painel captura saída, mas não fornece entrada ao comando. |
| Um processo parece continuar após fechar o app | Verifique se o comando iniciou processos fora do grupo gerenciado ou delegou trabalho a outro programa; esses processos não são encerrados automaticamente. |
| Os dados não aparecem em outra máquina | O banco é local. Faça backup e transporte o arquivo manualmente com o aplicativo fechado. |

### Scripts disponíveis

| Comando | Resultado |
|---|---|
| `npm run tauri dev` | Executa o aplicativo desktop em desenvolvimento |
| `npm run build` | Verifica os tipos TypeScript e compila a interface |
| `npm run dev` | Inicia somente o servidor Vite da interface |
| `npm run preview` | Pré-visualiza a interface compilada no navegador; não substitui a janela Tauri |
| `npm run tauri build` | Compila o aplicativo e os bundles configurados |
| `cargo test --manifest-path .\src-tauri\Cargo.toml` | Executa os testes do backend Rust |

### Contribuir

Antes de compartilhar uma alteração, confirme que ela funciona no aplicativo desktop e rode `npm run build` e os testes Rust. Funcionalidade nova segue as [guidelines de desenvolvimento](docs/padroes/REGISTRO.md): ícone em botão de ação, ícone ao lado do título do modal, listas e cards na medida já definida, tema claro e escuro pelos tokens, e o padrão reutilizável que ainda não existir registrado no índice. Atualize este README quando mudar o fluxo de inicialização, os requisitos, o armazenamento ou os comandos disponíveis. Nunca inclua credenciais ou dados pessoais em código, comandos de exemplo ou no banco de teste.

### Antes de publicar no GitHub

- Revise arquivos rastreados, imagens, exemplos e configurações; não inclua bancos, backups, logs, credenciais ou caminhos pessoais.
- Revise também todo o histórico e os metadados dos commits: remover um arquivo da versão atual ou adicioná-lo ao `.gitignore` não o remove dos commits anteriores.
- Caso encontre uma credencial exposta, revogue ou rotacione-a; a limpeza do histórico, quando necessária, exige planejamento e não é automática.
- Verifique os endereços de autoria dos commits e use um endereço público ou o endereço `noreply` do GitHub conforme sua preferência.

<a id="estrutura"></a>
## 10 · Estrutura do projeto

<img src="docs/readme/sections/structure.svg" alt="Estrutura do projeto: interface, backend Rust e recursos Tauri" width="100%">

```text
ignition/
├── docs/
│   ├── padroes/                # Guidelines de desenvolvimento e registro de padrões
│   └── readme/                 # Banner e ilustrações deste README
├── .cursor/
│   └── rules/                  # Regras que agentes de IA aplicam ao editar o projeto
├── AGENTS.md                   # Ponto de entrada para agentes de IA
├── src/
│   ├── app/                    # Composição principal e estilos
│   ├── modules/
│   │   ├── catalog/            # Automações, botões e seus formulários
│   │   ├── execution/          # Execuções, saída e confirmação de parada
│   │   ├── ports/              # Monitoramento e tratamento de portas
│   │   ├── layout/             # Navegação, resumo e tema
│   │   └── workspace/          # Espaços de trabalho e seleção
│   ├── shared/
│   │   ├── components/         # Ícones compartilhados
│   │   ├── hooks/              # Comportamentos compartilhados
│   │   └── infrastructure/     # Integração tipada com Tauri
│   ├── main.tsx                # Inicialização do React
│   └── vite-env.d.ts           # Declarações globais do Vite
├── tests/
│   ├── catalog/                # Formulários e ordenação
│   ├── execution/              # Estado e armazenamento de saída
│   └── ports/                  # Preparação de portas
├── src-tauri/
│   ├── capabilities/           # Permissões Tauri da janela
│   ├── icons/                  # Ícones do aplicativo e instaladores
│   ├── src/
│   │   ├── lib.rs              # Comandos Tauri e orquestração
│   │   ├── database.rs         # Migrações e persistência SQLite
│   │   ├── main.rs             # Entrada do aplicativo desktop
│   │   ├── ports.rs            # Verificação e gerenciamento de portas
│   │   ├── process_group.rs    # Gerenciamento de processos Windows
│   │   └── workspaces.rs       # Cadastro e seleção de workspaces
│   ├── Cargo.toml              # Dependências e configuração Rust
│   └── tauri.conf.json         # Janela, build e empacotamento Tauri
├── index.html                  # Documento inicial da interface
├── package.json                # Scripts e dependências JavaScript
├── package-lock.json           # Versões resolvidas do npm
└── vite.config.ts              # Configuração do servidor e build Vite
```

Cada módulo agrupa suas responsabilidades em `components/` (interface React), `hooks/` (estado e efeitos) e `domain/` (tipos e regras independentes da interface), quando aplicável. Os hooks usam `shared/infrastructure/tauriApi.ts` para acessar o backend.

Para manter a padronização, use **PascalCase** nos componentes `.tsx`, **camelCase** nos hooks e demais arquivos `.ts`, e `*.test.mjs` para testes, agrupados pelo módulo correspondente. `main.tsx` e `vite-env.d.ts` são pontos de entrada e declarações do Vite.

A arte original do ícone está em [`src-tauri/icons/source.png`](src-tauri/icons/source.png), com fundo transparente ao redor do emblema arredondado. Preserve essa transparência ao editar a imagem. Para atualizar os formatos nativos, execute na raiz do projeto:

```powershell
npm run tauri -- icon src-tauri\icons\source.png
```

<a id="referencias"></a>
## 11 · Referências, licença e créditos

<img src="docs/readme/sections/references.svg" alt="Referências oficiais das tecnologias utilizadas" width="100%">

### Documentação oficial

| Tecnologia | Referência |
|---|---|
| Tauri 2 | [Documentação](https://v2.tauri.app/) · [Pré-requisitos do Windows](https://v2.tauri.app/start/prerequisites/) |
| React | [Documentação](https://react.dev/learn) |
| TypeScript | [Documentação](https://www.typescriptlang.org/docs/) |
| Vite | [Documentação](https://vite.dev/guide/) |
| Rust e Cargo | [Rust](https://doc.rust-lang.org/book/) · [Cargo](https://doc.rust-lang.org/cargo/) |
| rusqlite | [Documentação da crate](https://docs.rs/rusqlite/) |
| SQLite | [Documentação](https://www.sqlite.org/docs.html) |
| Node.js e npm | [Node.js](https://nodejs.org/docs/latest/api/) · [npm](https://docs.npmjs.com/) |
| PowerShell | [Documentação](https://learn.microsoft.com/powershell/) |
| WebView2 | [Documentação](https://learn.microsoft.com/microsoft-edge/webview2/) |
| Visual Studio Build Tools | [Downloads e instalação](https://visualstudio.microsoft.com/visual-cpp-build-tools/) |
| Lucide | [Ícones](https://lucide.dev/icons/) |

<a id="licenca"></a>
### Licença

O Ignition é disponibilizado sob a [licença MIT](LICENSE). Ela permite usar, copiar, modificar, distribuir e incorporar o projeto, inclusive comercialmente, desde que o aviso de direitos autorais e a licença acompanhem as cópias ou partes substanciais. O software é fornecido sem garantia; consulte o texto integral da licença para os termos.

<a id="contato"></a>
## 12 · Contato

<img src="docs/readme/sections/contact.svg" alt="Contato: fale com o mantenedor do Ignition" width="100%">

| Canal | Contato |
|---|---|
| E-mail | [hernangior@gmail.com](mailto:hernangior@gmail.com) |
| LinkedIn | [linkedin.com/in/hernangior](https://www.linkedin.com/in/hernangior/) |

<p align="right"><a href="#topo">⬆️ Voltar ao topo</a></p>
