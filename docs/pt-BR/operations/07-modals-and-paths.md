# 07 · Modais e caminhos

[English](../../en/operations/07-modals-and-paths.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/operations/07-modals-and-paths.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

Todo modal tem um ícone ao lado do título, um rótulo da área e um **Fechar**. Esc e Alt+F4 fecham o diálogo da frente. Com um salvamento em andamento, os botões esperam o fim. Sem diálogo, Alt+F4 fecha o aplicativo.

| Modal | Como abrir | Confirmar | Desistir |
|---|---|---|---|
| Novo workspace | **+** na lateral | **Salvar workspace** | **Cancelar**, **Fechar** ou Esc |
| Editar workspace | Lápis ao lado do nome no hero | **Salvar workspace** | **Cancelar**, **Fechar** ou Esc |
| Nova automação | **Nova automação** | **Salvar automação** | **Cancelar**, **Fechar** ou Esc |
| Editar automação | Lápis na biblioteca ou na etapa do botão | **Salvar automação** | **Cancelar**, **Fechar** ou Esc |
| Novo botão de ação | Hero, seção vazia ou cartão tracejado | **Salvar botão** | **Cancelar**, **Fechar** ou Esc |
| Editar botão | Lápis no cartão | **Salvar botão** | **Cancelar**, **Fechar** ou Esc |
| Excluir automação ou botão | Lixeira | **Excluir** | **Cancelar**, **Fechar** ou Esc |
| Iniciar sem verificar portas | **Executar** num botão sem portas | **Iniciar** | **Cancelar**, **Fechar** ou Esc |
| Encerrar processos e iniciar | **Encerrar e iniciar** | **Encerrar e iniciar** | **Cancelar**, **Fechar** ou Esc |
| Encerrar processo | **Encerrar processo** na linha da porta | **Encerrar processo** | **Cancelar**, **Fechar** ou Esc |
| Parar execução | **Parar** | **Parar execução** | **Cancelar**, **Fechar** ou Esc |
| Saída copiada ou erro ao copiar | **Copiar** na saída | — | **Fechar** ou Esc |
| Informações do aplicativo | Botão da lateral compacta | — | **Fechar** ou Esc |

Um alerta vermelho no topo do miolo aparece quando uma ação falha fora de um formulário, por exemplo ao excluir uma automação que ainda está num botão. O **X** do alerta dispensa a mensagem.

| Alerta no tema claro | Alerta no tema escuro |
|---|---|
| ![Alerta no tema claro](../../assets/captures/light/21-alert.png) | ![Alerta no tema escuro](../../assets/captures/dark/21-alert.png) |

## Caminhos do dia a dia

**Preparar um espaço novo**

1. **+** na lateral, nome, ícone, salvar.
2. **Nova automação** para cada comando. Informe a pasta e, se houver servidor, as portas.
3. **Novo botão de ação**, monte a ordem, escolha o modo de cada etapa, salve.
4. **Executar**. Se não houver portas, confirme **Iniciar**. Se houver porta ocupada, decida entre **Encerrar e iniciar** e ir resolver o processo manualmente.
5. Acompanhe a saída na biblioteca. Copie ou limpe o que precisar. **Parar** se for interromper.

**Ajustar um comando usado em vários botões**

1. Lápis na linha da automação, ou lápis da etapa dentro do editor do botão.
2. Salve a automação. Todos os botões que a usam passam a usar o comando novo.

**Procurar outro espaço**

1. **Ver todos**, ou o seletor da barra.
2. Abra o workspace. As execuções do espaço anterior continuam até você voltar e parar.

**Erro de validação no formulário**

Diretório que não existe, porta fora de 1 a 65535, nome vazio demais para o limite ou imagem que não é PNG, JPEG ou WebP ficam no modal, em vermelho. Corrija o campo e salve de novo. Nada é gravado enquanto a validação falha.

| Erro no formulário no tema claro | Erro no formulário no tema escuro |
|---|---|
| ![Erro de formulário no tema claro](../../assets/captures/light/22-form-error.png) | ![Erro de formulário no tema escuro](../../assets/captures/dark/22-form-error.png) |

## O que fechar o aplicativo faz

⚠️ Some a saída e o estado em execução da tela. Permanecem workspaces, automações, botões, ícones e contagens. O tema manual não permanece. Processos ainda presos ao grupo da execução são encerrados.

[Índice do manual](README.md)
