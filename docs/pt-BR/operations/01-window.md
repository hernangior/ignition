# 01 · A janela

[English](../../en/operations/01-window.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/operations/01-window.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

Ao abrir, o Ignition mostra o último workspace usado. Na primeira vez, esse espaço se chama **Workspace principal**.

| Tema claro | Tema escuro |
|---|---|
| ![Painel no tema claro](../../assets/captures/light/01-panel.png) | ![Painel no tema escuro](../../assets/captures/dark/01-panel.png) |

A janela tem quatro faixas fixas e o miolo rolável.

## Lateral

- **ignition / WORKSPACE CONTROL** identifica o aplicativo.
- **Workspaces** lista os espaços. O ativo fica destacado. O ícone e o nome abrem aquele espaço e voltam ao painel.
- **+** cria um workspace e abre o modal [Novo workspace](02-workspaces.md).
- **Ver todos** aparece quando existe mais de um espaço. Abre a [lista de busca](02-workspaces.md).
- **Informações do aplicativo** mostra versão, build da interface, última alteração dos fontes e último commit de código. Em janela larga e com altura de pelo menos 500 px, o bloco permanece aberto. Em janela larga e baixa, dá para abri-lo. Na lateral compacta, o botão abre o modal de informações.
- **Ambiente local** lembra que os dados e os processos ficam neste computador.

Abaixo de 900 px de largura, a lateral encolhe para ícones. Os nomes somem. As ações continuam, com o mesmo nome acessível.

## Barra superior

- O seletor à esquerda abre a lista de workspaces sem sair do painel. O item marcado é o atual.
- O seletor de idioma alterna entre inglês dos Estados Unidos e português do Brasil, exibe as bandeiras e marca o idioma ativo. O inglês é o padrão em novas instalações.
- O miolo diz onde você está: **Painel de ações** ou **Workspaces**.
- O selo **LOCAL** indica execução neste computador.
- O botão de sol ou lua alterna o tema. A escolha vale até fechar o aplicativo. Na próxima abertura, o tema volta a seguir o Windows.

| Seletor aberto, tema claro | Seletor aberto, tema escuro |
|---|---|
| ![Seletor de workspace no tema claro](../../assets/captures/light/02-selector.png) | ![Seletor de workspace no tema escuro](../../assets/captures/dark/02-selector.png) |

## Miolo

No painel, de cima para baixo:

1. O hero mostra o ícone, o nome e a descrição do workspace, o lápis para editar e o botão **Novo botão de ação**.
2. Três cartões contam botões de ação, automações e quantos fluxos estão em execução.
3. A seção **Seus botões** lista os cartões de ação.
4. A seção **Automações** é a biblioteca.

O rodapé traz a frase de apoio e a palavra IGNITION.

## Informações do aplicativo

| Modal no tema claro | Modal no tema escuro |
|---|---|
| ![Informações no tema claro](../../assets/captures/light/03-information.png) | ![Informações no tema escuro](../../assets/captures/dark/03-information.png) |

O modal repete os mesmos quatro dados da lateral. **Fechar**, Esc ou Alt+F4 dispensam o diálogo. Sem diálogo aberto, Alt+F4 fecha o aplicativo.

## Tema

O claro usa fundo de papel e texto verde-escuro. O escuro usa fundo quase preto e o mesmo verde-limão da marca. Botões, cartões e modais mudam juntos, porque usam as mesmas peças. As capturas de cada tela existem nos dois temas ao longo deste manual.

[Índice do manual](README.md)
