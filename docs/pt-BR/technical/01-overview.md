# 01 · Visão geral

[English](../../en/technical/01-overview.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/technical/01-overview.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

<img src="../../assets/readme/sections/overview.svg" alt="Visão geral: Ignition é um centro de controle local para executar automações" width="100%">

O Ignition é um painel desktop para organizar tarefas repetitivas do ambiente de desenvolvimento ou de trabalho. Em vez de abrir vários terminais e repetir comandos, a pessoa cadastra automações e as reúne em botões de ação executados com um clique.

O aplicativo é local. Não há conta, servidor nem banco externo. O cadastro fica em SQLite no computador. A janela é fornecida pelo Tauri. Os comandos saem pelo PowerShell do Windows, com as permissões da conta que abriu o aplicativo.

Foi feito para Windows.

## Conceitos

| Conceito | Significado |
|---|---|
| Workspace | Espaço com nome, descrição e ícone. Separa automações e botões dos demais espaços. |
| Automação | Etapa reutilizável: nome, comando PowerShell e, se quiser, diretório de trabalho e portas TCP. |
| Botão de ação | Sequência ordenada de uma ou mais automações. Pode repetir a mesma etapa. |
| Aguardar conclusão | Mostra a saída no painel e só avança depois que o processo termina com sucesso. |
| Executar em segundo plano e continuar | Inicia o comando sem outra janela, segue para a próxima etapa e mantém a saída no painel. |

Editar uma automação altera o comando em todos os botões que a usam. Para excluí-la, primeiro remova os vínculos. Excluir um botão não apaga as automações.

## O que o aplicativo faz

<img src="../../assets/readme/sections/features.svg" alt="Funcionalidades: automações reutilizáveis, sequências, execução e acompanhamento" width="100%">

- Biblioteca de automações, com pasta de trabalho opcional.
- Vários workspaces, troca pela lateral ou pelo seletor, e a tela **Ver todos** para buscar entre muitos espaços.
- Botões compostos, com ordem visual das etapas e edição da automação sem perder o rascunho do botão.
- Prioridade dos botões: em execução primeiro, depois os mais iniciados, com desempate por nome.
- Biblioteca agrupada pelo botão. Grupos ativos sobem. Automações compartilhadas aparecem em cada botão. As sem vínculo ficam num grupo próprio.
- Dois modos de execução por etapa, com a saída dos dois no painel.
- Parada de uma execução sem interromper os outros botões.
- Verificação de portas TCP cadastradas, com encerramento confirmado do processo que escuta a porta.
- Copiar ou limpar a saída de uma automação sem afetar as outras.
- Execução paralela de botões diferentes. O mesmo botão não inicia de novo enquanto está ativo.
- Ícones de preset ou imagem PNG, JPEG ou WebP de até 500 KB.
- Tema que segue o Windows e pode ser trocado durante a sessão.
- Informações da versão, do build, da última alteração dos fontes e do último commit de código.

O detalhe de cada controle está no [manual operacional](../operations/README.md).

[Índice técnico](README.md)
