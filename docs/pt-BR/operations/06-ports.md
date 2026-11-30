# 06 · Portas

[English](../../en/operations/06-ports.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/operations/06-ports.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

A porta TCP é cadastrada na automação que sobe o servidor. O cartão do botão reúne as portas de todas as automações da sequência.

| Portas livres no tema claro | Portas livres no tema escuro |
|---|---|
| ![Portas livres no tema claro](../../assets/captures/light/16-free-ports.png) | ![Portas livres no tema escuro](../../assets/captures/dark/16-free-ports.png) |

## Sem portas

O cartão diz **Portas não configuradas** e explica que o conflito não será detectado. **Configurar portas** abre a lista de automações daquele botão. Escolher um nome abre o editor da automação, no campo **Portas TCP**.

| Configurar portas no tema claro | Configurar portas no tema escuro |
|---|---|
| ![Configurar portas no tema claro](../../assets/captures/light/17-configure-ports.png) | ![Configurar portas no tema escuro](../../assets/captures/dark/17-configure-ports.png) |

**Executar** nesse cartão passa antes pelo modal [Iniciar sem verificar portas?](05-execution.md).

## Com portas

O Ignition consulta quem está escutando ao abrir o painel, de tempos em tempos e de novo ao iniciar. Enquanto a consulta não volta, o estado é **Verificando** e **Executar** fica desabilitado.

- Ninguém na porta: **Portas disponíveis na última verificação** e o estado **Parado**.
- Alguém na porta: o estado vira **Porta ocupada**. Cada linha mostra endereço, porta, nome do programa e PID. **Encerrar processo** trata só aquela linha. O botão principal passa a **Encerrar e iniciar**.
- A consulta falha: **Verificação indisponível**, com o motivo no cartão.
- **Verificar novamente** repete a consulta.

| Porta ocupada no tema claro | Porta ocupada no tema escuro |
|---|---|
| ![Porta ocupada no tema claro](../../assets/captures/light/18-occupied-port.png) | ![Porta ocupada no tema escuro](../../assets/captures/dark/18-occupied-port.png) |

## Encerrar

⚠️ Os dois caminhos pedem confirmação, porque o processo pode ser de outro programa e encerrá-lo à força pode perder dados.

| Encerrar e iniciar no tema claro | Encerrar e iniciar no tema escuro |
|---|---|
| ![Encerrar e iniciar no tema claro](../../assets/captures/light/19-start-stop-modal.png) | ![Encerrar e iniciar no tema escuro](../../assets/captures/dark/19-start-stop-modal.png) |

| Encerrar processo no tema claro | Encerrar processo no tema escuro |
|---|---|
| ![Encerrar processo no tema claro](../../assets/captures/light/20-stop-process-modal.png) | ![Encerrar processo no tema escuro](../../assets/captures/dark/20-stop-process-modal.png) |

**Encerrar e iniciar** lista os processos, encerra os que ainda coincidem com a confirmação e só então começa a sequência. **Encerrar processo** só encerra aquela linha e não inicia o botão.

Antes de encerrar, o Ignition confere de novo se aquele PID ainda é o mesmo processo e se ele ainda escuta a porta. Se o processo mudou, a ação é recusada e a verificação precisa ser atualizada. Processo protegido ou inacessível não é encerrado. Uma porta que outro programa ocupe no instante seguinte continua bloqueando a execução.

Durante uma execução, o encerramento individual da porta não aparece. Use **Parar** para o fluxo do próprio Ignition.

[Índice do manual](README.md)
