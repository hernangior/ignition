# 05 · Execução e saída

[English](../../en/operations/05-execution.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/operations/05-execution.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

**Executar** inicia a sequência. Se o botão não tem portas cadastradas, o Ignition pede confirmação antes, porque não consegue saber se já existe um servidor naquela função. O texto do modal é **Iniciar sem verificar portas?**. **Iniciar** segue. **Cancelar** não roda nada.

| Confirmação no tema claro | Confirmação no tema escuro |
|---|---|
| ![Iniciar sem portas no tema claro](../../assets/captures/light/12-no-ports-modal.png) | ![Iniciar sem portas no tema escuro](../../assets/captures/dark/12-no-ports-modal.png) |

Ao aceitar, o painel desce até a biblioteca. O cartão passa a **Em execução** e o botão principal vira **Parar**. Outro botão do mesmo workspace, ou de outro, pode rodar ao mesmo tempo. O mesmo botão não inicia uma segunda execução enquanto a primeira está ativa.

| Execução no tema claro | Execução no tema escuro |
|---|---|
| ![Execução no tema claro](../../assets/captures/light/13-execution.png) | ![Execução no tema escuro](../../assets/captures/dark/13-execution.png) |

## O que cada modo faz

| Modo | Na prática |
|---|---|
| Aguardar conclusão | A saída aparece no painel. A próxima etapa só começa se esta terminar bem. Um código de erro interrompe a sequência. |
| Executar em segundo plano e continuar | A etapa é considerada iniciada quando o processo nasce, não quando o serviço fica pronto. A sequência segue. A saída continua chegando. |

Os dois modos capturam texto e não enviam tecla ao processo. Comando que pede confirmação no terminal precisa de uma forma não interativa. Uma etapa em segundo plano que falha marca a execução como falha no fim e não desfaz o que as etapas anteriores já fizeram.

O painel mostra no máximo as 500 linhas mais recentes de cada execução.

## Saída na biblioteca

Debaixo de cada automação que participou da execução aparecem as linhas, separadas por botão e por execução. **Ver saídas**, no título da seção de botões, rola a página de volta para essa região.

Em cada bloco de saída:

- **Copiar** manda o texto para a área de transferência e abre o resultado.
- **Limpar** some com as linhas daquela automação naquela execução. As outras permanecem. Linhas novas continuam entrando se o processo ainda estiver vivo.
- **Fechar saída** remove o bloco daquela execução depois que o processo terminou. Enquanto o processo está em execução, o botão fica indisponível.

| Saída copiada no tema claro | Saída copiada no tema escuro |
|---|---|
| ![Saída copiada no tema claro](../../assets/captures/light/14-copied-output.png) | ![Saída copiada no tema escuro](../../assets/captures/dark/14-copied-output.png) |

Se a cópia falhar, o mesmo modal abre com o título **Erro ao copiar saída** e o motivo. **Fechar** dispensa.

## Parar

| Parar no tema claro | Parar no tema escuro |
|---|---|
| ![Parar execução no tema claro](../../assets/captures/light/15-stop-modal.png) | ![Parar execução no tema escuro](../../assets/captures/dark/15-stop-modal.png) |

⚠️ **Parar** abre **Parar execução?**. O texto avisa que os processos daquele botão serão encerrados à força e que dados não salvos podem se perder. **Parar execução** confirma. **Cancelar** deixa o fluxo seguir. Outros botões em execução não são afetados.

Fechar o Ignition também encerra os processos que ainda estiverem no grupo gerenciado. Processo que o comando tenha solto para fora desse grupo pode continuar. A saída some da tela. O cadastro do botão permanece.

## Exemplo de sequência

| Ordem | Comando | Modo |
|---|---|---|
| 1 | `code .` | Aguardar conclusão |
| 2 | `npm run dev` | Executar em segundo plano e continuar |
| 3 | `Start-Process explorer.exe -ArgumentList '.'` | Aguardar conclusão |

`code` precisa estar no `PATH`. Comandos que alteram arquivo, enviam código ou publicam algo só devem entrar no botão quando essa for a intenção.

[Índice do manual](README.md)
