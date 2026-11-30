# 02 · Workspaces

[English](../../en/operations/02-workspaces.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/operations/02-workspaces.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

Um workspace guarda as próprias automações e os próprios botões. O último espaço escolhido é reaberto na próxima vez.

| Lista no tema claro | Lista no tema escuro |
|---|---|
| ![Escolher workspace no tema claro](../../assets/captures/light/04-workspaces.png) | ![Escolher workspace no tema escuro](../../assets/captures/dark/04-workspaces.png) |

## Ver todos

1. Na lateral, escolha **Ver todos**. O miolo troca o painel pela busca.
2. Digite parte do nome em **Buscar workspace**. A lista filtra na hora. Se nada coincidir, a tela diz **Nenhum workspace encontrado**.
3. Cada cartão mostra ícone, nome e descrição. O espaço aberto traz a marca **Atual**.
4. Escolha um cartão para abri-lo e voltar ao painel.
5. **Voltar ao workspace** retorna ao espaço que já estava aberto, sem trocar a seleção.

O seletor da barra faz a mesma troca sem abrir esta página. O caminho está em [A janela](01-window.md).

## Criar

| Novo workspace no tema claro | Novo workspace no tema escuro |
|---|---|
| ![Novo workspace no tema claro](../../assets/captures/light/05-workspace-modal.png) | ![Novo workspace no tema escuro](../../assets/captures/dark/05-workspace-modal.png) |

1. Na lateral, escolha **+**.
2. Informe o nome, com até 100 caracteres. A descrição é opcional e aceita até 500 caracteres.
3. Escolha um ícone dos presets ou **Usar imagem**. A imagem precisa ser PNG, JPEG ou WebP de até 500 KB.
4. **Salvar workspace** grava e, quando o espaço é novo, já abre o painel dele.
5. **Cancelar**, **Fechar** ou Esc descartam o que ainda não foi salvo.

## Editar

No painel, o lápis ao lado do nome abre o mesmo modal, com o título **Editar workspace** e os dados atuais. Salvar atualiza nome, descrição e ícone. Os botões e as automações daquele espaço permanecem.

Enquanto o salvamento acontece, os botões do modal ficam desabilitados.

## O que a troca não faz

⚠️ Mudar de workspace não interrompe uma execução que ficou no espaço anterior. Volte àquele espaço para ver a saída ou parar o fluxo. Cada espaço tem a própria biblioteca: um botão de um workspace não enxerga automação de outro.

[Índice do manual](README.md)
