# 03 · Automações

[English](../../en/operations/03-automations.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/operations/03-automations.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

A automação é o comando reutilizável. Ela vive na biblioteca do workspace atual e pode entrar em vários botões.

| Biblioteca no tema claro | Biblioteca no tema escuro |
|---|---|
| ![Biblioteca no tema claro](../../assets/captures/light/06-library.png) | ![Biblioteca no tema escuro](../../assets/captures/dark/06-library.png) |

Sem nenhuma automação, a seção mostra o aviso **Nenhuma automação cadastrada. Comece criando um comando.** e o botão **Nova automação**.

| Biblioteca vazia no tema claro | Biblioteca vazia no tema escuro |
|---|---|
| ![Biblioteca vazia no tema claro](../../assets/captures/light/07-empty.png) | ![Biblioteca vazia no tema escuro](../../assets/captures/dark/07-empty.png) |

## Nova automação

| Modal no tema claro | Modal no tema escuro |
|---|---|
| ![Nova automação no tema claro](../../assets/captures/light/08-automation-modal.png) | ![Nova automação no tema escuro](../../assets/captures/dark/08-automation-modal.png) |

1. Em **Automações**, escolha **Nova automação**.
2. Preencha o nome e o comando PowerShell. Os dois são obrigatórios.
3. Escolha o ícone.
4. **Diretório de trabalho** é opcional. Se preencher, a pasta precisa existir. O comando roda a partir dela. Vazio usa o diretório padrão do processo.
5. **Portas TCP** é opcional. Separe os números por vírgula, por exemplo `8787, 3000`. Essas portas passam a ser verificadas antes de executar um botão que use esta automação. O detalhe está em [Portas](06-ports.md).
6. ⚠️ Leia o aviso do formulário: o comando roda de verdade, e a edição vale para todos os botões que usam esta automação.
7. **Salvar automação** grava. **Cancelar**, **Fechar** ou Esc descartam.

Se o nome ou o comando ficarem em branco, o campo obrigatório impede o envio. Diretório inexistente, porta inválida ou imagem grande demais aparecem em vermelho dentro do modal.

## Como a lista se organiza

Cada linha mostra ícone, nome, o comando, a pasta e os botões que a usam. **Executar** roda só aquela automação, com a mesma verificação de portas de um botão. **Parar** encerra essa execução. Se a automação já estiver em execução dentro de um botão, **Executar** fica indisponível. O lápis edita. A lixeira pede confirmação.

As linhas se agrupam pelo botão. O grupo de um botão em execução sobe e ganha a marca **Em execução**. Dentro do grupo, as automações ativas vêm primeiro. Uma automação usada em dois botões aparece nos dois grupos. As que não estão em botão nenhum ficam em **Sem botão vinculado**.

## Editar

O lápis da linha, ou o lápis de uma etapa dentro do editor do botão, abre **Editar automação** com os dados atuais. Salvar altera o comando em todos os botões que a referenciam, mesmo se o editor do botão for cancelado depois.

## Excluir

| Confirmação no tema claro | Confirmação no tema escuro |
|---|---|
| ![Excluir automação no tema claro](../../assets/captures/light/09-delete-modal.png) | ![Excluir automação no tema escuro](../../assets/captures/dark/09-delete-modal.png) |

A lixeira abre **Excluir automação?** com o nome. **Excluir** remove. **Cancelar** mantém. Se a automação ainda estiver numa etapa de algum botão, o Ignition recusa e pede para tirá-la dos botões antes. Automação em execução também não deve ser removida no meio do fluxo: pare antes.

[Índice do manual](README.md)
