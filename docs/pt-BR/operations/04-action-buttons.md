# 04 · Botões de ação

[English](../../en/operations/04-action-buttons.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/operations/04-action-buttons.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

O botão de ação é a sequência. Um clique percorre as automações na ordem salva.

| Cartões no tema claro | Cartões no tema escuro |
|---|---|
| ![Botões no tema claro](../../assets/captures/light/10-action-buttons.png) | ![Botões no tema escuro](../../assets/captures/dark/10-action-buttons.png) |

Sem botões, a seção explica o próximo passo e oferece **Criar botão**. O mesmo atalho está no hero: **Novo botão de ação**.

Os cartões têm a mesma altura. Em execução, o cartão ganha a borda destacada e sobe na grade. Depois vêm os mais usados. O desempate é o nome. A contagem sobe quando a execução é aceita e fica salva neste computador.

Há também o cartão tracejado **Novo botão de ação** no fim da grade.

## Novo botão

| Editor no tema claro | Editor no tema escuro |
|---|---|
| ![Novo botão no tema claro](../../assets/captures/light/11-action-button-modal.png) | ![Novo botão no tema escuro](../../assets/captures/dark/11-action-button-modal.png) |

1. Escolha **Novo botão de ação**.
2. Dê um nome e um ícone.
3. Em **Adicionar automação**, escolha uma automação da biblioteca deste workspace. A etapa entra no fim, em **Aguardar conclusão**.
4. Em cada etapa, troque o modo se precisar:
   - **Aguardar conclusão** espera o processo terminar com sucesso antes da próxima etapa.
   - **Executar em segundo plano e continuar** segue adiante assim que o processo nasce. A saída continua no painel.
5. A seta para cima e a seta para baixo mudam a ordem. O lápis abre a automação daquela etapa sem perder o que ainda não foi salvo neste botão. O **X** tira a etapa da sequência e não apaga a automação.
6. É obrigatório manter ao menos uma etapa. **Salvar botão** grava. **Cancelar** descarta o rascunho do botão. Uma automação salva a partir do lápis da etapa permanece salva mesmo se o botão for cancelado.

💡 A mesma automação pode entrar mais de uma vez. Automação de outro workspace não aparece na lista.

## O cartão

Cada cartão mostra:

- ícone e nome
- lápis para **Editar** e lixeira para excluir
- quantas automações estão vinculadas
- o diagnóstico de portas, explicado em [Portas](06-ports.md)
- o estado: **Parado**, **Verificando**, **Porta ocupada**, **Verificação indisponível** ou **Em execução**
- **Executar**, **Encerrar e iniciar** ou **Parar**, conforme o estado

A lixeira fica desabilitada enquanto o botão está em execução. Excluir pede confirmação e não apaga as automações usadas por ele.

[Índice do manual](README.md)
