# Backend

[English](../../en/patterns/backend.md) | **Português (Brasil)**

> Referência em inglês: `docs/en/patterns/backend.md` (último commit anterior à reorganização: `4203e9b`). Em caso de divergência, a versão em inglês prevalece; a equivalência integral do conteúdo ainda precisa ser revisada.

O backend é a crate Rust em `src-tauri`. A interface só enxerga o que estiver em `tauri::generate_handler!` dentro de `src-tauri/src/lib.rs`.

## BE-01 · Comando

Um comando é uma função com `#[tauri::command]` que recebe `State<AppState>` quando precisa do banco ou das execuções. Ela devolve `Result<T, String>`. A string de erro é a frase que a interface mostra, em português, dizendo o que aconteceu e o que fazer quando isso ajuda.

O nome da função em snake_case é o nome usado em `tauriApi.ts`. Registre os dois no mesmo cambio. Não exponha caminho interno, SQL nem detalhe de Win32 cru; converta para a frase da interface e, se o detalhe técnico ajudar, acrescente no fim.

Capacidade da janela continua em `src-tauri/capabilities/default.json`. Comando de automação não pede permissão de shell do plugin Tauri: o processo é criado pelo próprio backend.

## BE-02 · Banco

O arquivo é `%APPDATA%\com.ignition.desktop\ignition.db`. Ele não entra no Git.

- Consulta e gravação usam parâmetro (`?1` ou `params!`). Não concatene texto do usuário no SQL.
- `initialize_database` aplica cada versão uma vez, dentro de transação, e grava `PRAGMA user_version`.
- A migração seguinte usa `if version <= N` e precisa ser idempotente em relação aos dados: rodar de novo não zera contador nem duplica workspace.
- Ícone passa por `validate_icon`: preset conhecido ou imagem `data:image/png|jpeg|webp;base64,` até 700 KB no banco. A interface limita o arquivo a 500 KB antes de enviar.
- Diretório vazio é permitido. Diretório preenchido precisa existir e ser pasta.
- Nome e comando vazios são rejeitados. Workspace: nome até 100 caracteres, descrição até 500.
- Etapa de um botão só referencia automação do mesmo workspace. Modo só pode ser `wait` ou `terminal`.
- Apagar automação vinculada a um botão falha. Apagar botão em execução falha.

Teste de migração cria o esquema antigo em memória, chama `initialize_database` duas vezes e confere que o dado sobreviveu.

## BE-03 · Processo

Comando cadastrado pelo usuário só inicia por `ProcessGroup::spawn`. O grupo usa job object do Windows, mata os processos ao fechar o aplicativo e isola uma execução da outra. `create_process` monta o PowerShell; o diretório vai em `current_dir`, não interpolado no script.

`run_id` tem no máximo 64 caracteres e só letras, dígitos e hífen. O mesmo botão não entra duas vezes em `Running`.

Modo `wait` segura a sequência até o sucesso. Modo `terminal` segue para a próxima etapa e continua capturando a saída. Falha no modo espera interrompe a sequência. Parar chama `ProcessGroup::stop` daquela execução apenas.

⚠️ Não há sandbox. O processo herda a conta que abriu o Ignition. Não eleve privilégio.

## BE-04 · Porta

`ports::conflicts` lista quem escuta as portas cadastradas. `ports::terminate` só é chamado para porta configurada numa automação daquele botão. Antes de encerrar, confere de novo:

- o PID não é 0–4 nem o próprio Ignition
- o instante de início do processo ainda é o que a interface mostrou
- o processo ainda escuta aquela porta

Se qualquer conferência falhar, a função devolve erro e não chama `TerminateProcess`.
