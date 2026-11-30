# 04 · Dados e segurança

[English](../../en/technical/04-data-and-security.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/technical/04-data-and-security.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

<img src="../../assets/readme/sections/data.svg" alt="Armazenamento local SQLite e informações de backup" width="100%">

## O que fica no banco

O arquivo nasce sozinho em:

```text
%APPDATA%\com.ignition.desktop\ignition.db
```

Ele guarda workspaces, a seleção atual, automações, comandos, diretórios, portas, botões, a ordem e o modo das etapas, as contagens de execução e os ícones. Imagem personalizada entra no próprio banco.

Não há `.env` nem servidor de configuração.

## Backup

Feche o Ignition e copie `ignition.db`. Para restaurar, feche de novo, coloque a cópia no mesmo caminho e reabra. Faça uma cópia antes de substituir o arquivo. O banco pode conter comandos e caminhos de quem usa o aplicativo. Ele não deve ir para o Git.

Na primeira abertura de um banco antigo, automações legadas viram botões de uma etapa. Na chegada dos workspaces, o que já existia permanece no **Workspace principal**.

## O que não fica no banco

- As linhas de saída e o estado da execução vivem só na memória. O banco guarda o total de execuções iniciadas.
- Trocar de workspace não para os processos. Volte ao espaço de origem para ver a saída ou parar.
- Cada execução mostra no máximo as 500 linhas mais recentes. Limpar a saída de uma automação não mexe nas outras.
- Fechar o aplicativo apaga as saídas da tela e mantém o cadastro.
- A troca manual de tema vale só na sessão. Na próxima abertura, o tema volta a seguir o Windows.

## Segurança

<img src="../../assets/readme/sections/security.svg" alt="Aviso: os comandos executam com as permissões do usuário local" width="100%">

⚠️ Uma automação executa PowerShell de verdade. Cadastre só comandos compreendidos e confiáveis.

- Os processos herdam a conta que abriu o Ignition. O aplicativo não eleva privilégio e não isola o comando num sandbox.
- Comando e parâmetros ficam em texto simples no banco local. Não coloque senha, token nem chave privada no comando.
- Revise script copiado de fora antes de salvar ou executar.
- O modo aguardar não é interativo e não abre terminal. A saída aparece no painel e não é gravada para sempre.
- O modo em segundo plano também não abre janela. Ao fechar o Ignition, o Windows encerra os processos que ainda estiverem no grupo daquela execução.
- **Parar** mata à força os processos daquela execução. Não substitui o encerramento normal de um serviço que precisa concluir tarefa.
- A verificação de porta olha todos os endereços locais. Encerrar pode atingir outro programa. O Ignition confere de novo a identidade do processo e a porta antes de encerrar. Processo protegido ou inacessível não é encerrado. Outro programa ainda pode ocupar a porta depois da última checagem.
- A captura acompanha filhos que herdam a saída padrão e a de erros. Janela própria, redirecionamento para arquivo ou processo que já existia ficam de fora. Para acompanhar um servidor, execute-o direto, por exemplo `npm run dev`, sem `Start-Process`.
- Fluxos diferentes podem usar os mesmos arquivos, serviços ou portas ao mesmo tempo.
- O banco não sincroniza com outra máquina.

[Índice técnico](README.md)
