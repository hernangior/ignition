use std::{
    collections::HashMap,
    io::{BufRead, BufReader, Read},
    process::{Child, Command, Stdio},
    sync::{Arc, Mutex},
    thread,
    time::Duration,
};

mod database;
mod ports;
mod process_group;
mod workspaces;
use database::{
    initialize_database, list_from_db, list_workflows_from_db, save_to_db, save_workflow_to_db,
};
use process_group::ProcessGroup;

use rusqlite::Connection;
use serde::{Deserialize, Serialize};
use tauri::{Emitter, Manager, State};

struct AppState {
    db: Mutex<Connection>,
    running: Mutex<Running>,
}

struct ActiveRun {
    workflow_id: Option<i64>,
    automation_ids: Vec<i64>,
    group: Arc<Mutex<ProcessGroup>>,
}

#[derive(Default)]
struct Running {
    runs: HashMap<String, ActiveRun>,
    reserved_ports: HashMap<String, Vec<u16>>,
}

impl Running {
    fn start(
        &mut self,
        run_id: &str,
        workflow_id: Option<i64>,
        automation_ids: &[i64],
    ) -> Result<Arc<Mutex<ProcessGroup>>, String> {
        if run_id.is_empty()
            || run_id.len() > 64
            || !run_id
                .bytes()
                .all(|byte| byte.is_ascii_alphanumeric() || byte == b'-')
            || self.runs.contains_key(run_id)
        {
            return Err("Identificador de execução inválido ou já em uso.".into());
        }
        if let Some(id) = workflow_id {
            if self.contains_workflow(id) {
                return Err("Este botão já está em execução.".into());
            }
        }
        if automation_ids.iter().any(|id| self.contains_automation(*id)) {
            return Err(if workflow_id.is_some() {
                "Uma automação deste botão já está em execução.".into()
            } else {
                "Esta automação já está em execução.".into()
            });
        }
        let group =
            Arc::new(Mutex::new(ProcessGroup::new(run_id).map_err(|e| {
                format!("Não foi possível criar o grupo de processos: {e}")
            })?));
        self.runs.insert(
            run_id.into(),
            ActiveRun {
                workflow_id,
                automation_ids: automation_ids.to_vec(),
                group: group.clone(),
            },
        );
        Ok(group)
    }

    fn finish(&mut self, run_id: &str) {
        self.runs.remove(run_id);
        self.reserved_ports.remove(run_id);
    }

    fn contains_workflow(&self, workflow_id: i64) -> bool {
        self.runs
            .values()
            .any(|run| run.workflow_id == Some(workflow_id))
    }

    fn contains_automation(&self, automation_id: i64) -> bool {
        self.runs
            .values()
            .any(|run| run.automation_ids.contains(&automation_id))
    }
}

#[derive(Clone, Serialize)]
struct Automation {
    id: i64,
    name: String,
    command: String,
    directory: String,
    run_count: i64,
    ports: Vec<u16>,
    workspace_id: i64,
    icon: String,
}

#[derive(Deserialize)]
struct AutomationInput {
    id: Option<i64>,
    name: String,
    command: String,
    directory: String,
    ports: Vec<u16>,
    workspace_id: i64,
    icon: String,
}

#[derive(Clone, Serialize, Deserialize)]
struct Step {
    automation_id: i64,
    mode: String,
}

#[derive(Serialize)]
struct Workflow {
    id: i64,
    name: String,
    icon: String,
    run_count: i64,
    steps: Vec<Step>,
    workspace_id: i64,
}

#[derive(Deserialize)]
struct WorkflowInput {
    id: Option<i64>,
    name: String,
    icon: String,
    steps: Vec<Step>,
    workspace_id: i64,
}

#[derive(Clone, Serialize)]
struct RunEvent {
    run_id: String,
    kind: &'static str,
    message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    automation_id: Option<i64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    step_index: Option<usize>,
    #[serde(skip_serializing_if = "Option::is_none")]
    run_count: Option<i64>,
}

#[tauri::command]
fn list_automations(state: State<'_, AppState>) -> Result<Vec<Automation>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    list_from_db(&db)
}

#[tauri::command]
fn save_automation(state: State<'_, AppState>, input: AutomationInput) -> Result<(), String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    save_to_db(&db, input)
}

#[tauri::command]
fn delete_automation(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    let running = state.running.lock().map_err(|e| e.to_string())?;
    if running.contains_automation(id) {
        return Err("Esta automação está em execução.".into());
    }
    drop(running);
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let uses: i64 = db
        .query_row(
            "SELECT COUNT(*) FROM workflow_steps WHERE automation_id = ?1",
            [id],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;
    if uses > 0 {
        return Err(
            "Esta automação está vinculada a um botão. Remova-a dos botões antes de excluir."
                .into(),
        );
    }
    if db
        .execute("DELETE FROM automations WHERE id = ?1", [id])
        .map_err(|e| e.to_string())?
        == 0
    {
        return Err("Automação não encontrada.".into());
    }
    Ok(())
}

#[tauri::command]
fn list_workflows(state: State<'_, AppState>) -> Result<Vec<Workflow>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    list_workflows_from_db(&db)
}

#[tauri::command]
fn save_workflow(state: State<'_, AppState>, input: WorkflowInput) -> Result<(), String> {
    let mut db = state.db.lock().map_err(|e| e.to_string())?;
    save_workflow_to_db(&mut db, input)
}

#[tauri::command]
fn delete_workflow(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    let running = state.running.lock().map_err(|e| e.to_string())?;
    if running.contains_workflow(id) {
        return Err("O botão está em execução.".into());
    }
    let db = state.db.lock().map_err(|e| e.to_string())?;
    if db
        .execute("DELETE FROM workflows WHERE id = ?1", [id])
        .map_err(|e| e.to_string())?
        == 0
    {
        return Err("Botão não encontrado.".into());
    }
    Ok(())
}

fn emit(app: &tauri::AppHandle, run_id: &str, kind: &'static str, message: String) {
    if let Err(error) = app.emit(
        "automation-output",
        RunEvent {
            run_id: run_id.into(),
            kind,
            message,
            automation_id: None,
            step_index: None,
            run_count: None,
        },
    ) {
        eprintln!("Não foi possível enviar a saída: {error}");
    }
}

fn emit_step_output(
    app: &tauri::AppHandle,
    run_id: &str,
    kind: &'static str,
    message: String,
    automation_id: i64,
    step_index: usize,
) {
    if let Err(error) = app.emit(
        "automation-output",
        RunEvent {
            run_id: run_id.into(),
            kind,
            message,
            automation_id: Some(automation_id),
            step_index: Some(step_index),
            run_count: None,
        },
    ) {
        eprintln!("Não foi possível enviar a saída: {error}");
    }
}

fn emit_step(
    app: &tauri::AppHandle,
    run_id: &str,
    kind: &'static str,
    automation_id: i64,
    step_index: usize,
    run_count: Option<i64>,
) {
    if let Err(error) = app.emit(
        "automation-output",
        RunEvent {
            run_id: run_id.into(),
            kind,
            message: String::new(),
            automation_id: Some(automation_id),
            step_index: Some(step_index),
            run_count,
        },
    ) {
        eprintln!("Não foi possível enviar o estado da automação: {error}");
    }
}

fn read_output<R: Read>(reader: R, output: impl Fn(String)) -> Result<(), String> {
    let mut reader = BufReader::new(reader);
    let mut line = Vec::new();
    loop {
        line.clear();
        match reader.read_until(b'\n', &mut line) {
            Ok(0) => return Ok(()),
            Ok(_) => output(
                String::from_utf8_lossy(&line)
                    .trim_end_matches(['\r', '\n'])
                    .to_string(),
            ),
            Err(error) => return Err(format!("Erro ao ler a saída: {error}")),
        }
    }
}

fn create_process(command: &str, directory: &str) -> Command {
    let mut process = Command::new("powershell.exe");
    let script =
        format!("[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false); {command}");
    process
        .args(["-NoProfile", "-NonInteractive", "-Command", &script])
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        process.creation_flags(0x08000000);
    }
    if !directory.is_empty() {
        process.current_dir(directory);
    }
    process
}

type StepMonitor = thread::JoinHandle<Result<(), String>>;

fn count_automation(db: &Connection, id: i64) -> rusqlite::Result<i64> {
    db.query_row(
        "UPDATE automations SET run_count = run_count + 1 WHERE id = ?1 RETURNING run_count",
        [id],
        |row| row.get(0),
    )
}

fn join_step(monitor: StepMonitor) -> Result<(), String> {
    monitor.join().map_err(|_| "Erro ao acompanhar a etapa.")?
}

fn capture_step(
    mut child: Child,
    name: String,
    mode: &str,
    output: impl Fn(&'static str, String) + Send + Sync + 'static,
) -> Result<Option<StepMonitor>, String> {
    let stdout = child.stdout.take().ok_or("Saída padrão indisponível.")?;
    let stderr = child.stderr.take().ok_or("Saída de erros indisponível.")?;
    let background = mode == "terminal";
    let monitor = thread::spawn(move || {
        let output = Arc::new(output);
        let stdout_output = output.clone();
        let stderr_output = output.clone();
        let stdout =
            thread::spawn(move || read_output(stdout, |line| stdout_output("stdout", line)));
        let stderr =
            thread::spawn(move || read_output(stderr, |line| stderr_output("stderr", line)));
        let status = child
            .wait()
            .map_err(|e| format!("Erro ao aguardar a etapa: {e}"));
        let stdout = stdout
            .join()
            .map_err(|_| "Erro ao acompanhar a saída.".to_string());
        let stderr = stderr
            .join()
            .map_err(|_| "Erro ao acompanhar os erros.".to_string());
        let result = (|| {
            stdout??;
            stderr??;
            let status = status?;
            if !status.success() {
                return Err(format!(
                    "'{name}' terminou com código {}.",
                    status
                        .code()
                        .map(|code| code.to_string())
                        .unwrap_or_else(|| "desconhecido".into())
                ));
            }
            Ok(())
        })();
        if background {
            if let Err(error) = &result {
                output("stderr", error.clone());
            }
        }
        result
    });
    if background {
        Ok(Some(monitor))
    } else {
        join_step(monitor).map_err(|error| format!("{error} Fluxo interrompido."))?;
        Ok(None)
    }
}

fn run_step(
    app: &tauri::AppHandle,
    run_id: &str,
    automation: &Automation,
    mode: &str,
    step_index: usize,
    group: &Mutex<ProcessGroup>,
    monitors: &mut Vec<StepMonitor>,
) -> Result<(), String> {
    emit_step_output(app, run_id, "stdout", format!("▶ {}", automation.name), automation.id, step_index);
    let (child, step_job) = group
        .lock()
        .map_err(|e| e.to_string())?
        .spawn(&automation.command, &automation.directory)
        .map_err(|e| format!("Não foi possível iniciar '{}': {e}", automation.name))?;
    let count = app
        .state::<AppState>()
        .db
        .lock()
        .map_err(|error| error.to_string())
        .and_then(|db| count_automation(&db, automation.id).map_err(|error| error.to_string()));
    let count = match count {
        Ok(count) => Some(count),
        Err(error) => {
            emit_step_output(
                app,
                run_id,
                "stderr",
                format!("Não foi possível registrar o uso de '{}': {error}", automation.name),
                automation.id,
                step_index,
            );
            None
        }
    };
    emit_step(app, run_id, "step_started", automation.id, step_index, count);
    let step_app = app.clone();
    let step_run_id = run_id.to_owned();
    let automation_id = automation.id;
    thread::spawn(move || {
        loop {
            match step_job.active() {
                Ok(true) => thread::sleep(Duration::from_millis(300)),
                Ok(false) => break,
                Err(error) => {
                    emit_step_output(
                        &step_app,
                        &step_run_id,
                        "stderr",
                        format!("Não foi possível acompanhar a automação: {error}"),
                        automation_id,
                        step_index,
                    );
                    break;
                }
            }
        }
        emit_step(
            &step_app,
            &step_run_id,
            "step_finished",
            automation_id,
            step_index,
            None,
        );
    });
    let output_app = app.clone();
    let output_run_id = run_id.to_owned();
    let name = automation.name.clone();
    if let Some(monitor) = capture_step(child, name.clone(), mode, move |kind, line| {
        emit_step_output(&output_app, &output_run_id, kind, format!("[{name}] {line}"), automation_id, step_index);
    })? {
        monitors.push(monitor);
        emit_step_output(
            app,
            run_id,
            "stdout",
            "Execução em segundo plano iniciada; saída neste painel. Seguindo para a próxima etapa.".into(),
            automation.id,
            step_index,
        );
    }
    Ok(())
}

fn run_sequence<F>(steps: &[(Automation, String)], mut execute: F) -> Result<(), String>
where
    F: FnMut(&Automation, &str, usize) -> Result<(), String>,
{
    for (index, (automation, mode)) in steps.iter().enumerate() {
        execute(automation, mode, index)?;
    }
    Ok(())
}

fn ensure_ports_available(running: &Running, ports: &[u16]) -> Result<(), String> {
    if let Some(port) = ports.iter().find(|port| {
        running
            .reserved_ports
            .values()
            .any(|reserved| reserved.contains(port))
    }) {
        return Err(format!(
            "A porta {port} está reservada por outra execução do Ignition."
        ));
    }
    let occupied = ports::conflicts(ports)?;
    if !occupied.is_empty() {
        let details = occupied
            .iter()
            .map(|item| format!("{} ({}; PID {})", item.port, item.name, item.pid))
            .collect::<Vec<_>>()
            .join(", ");
        return Err(format!(
            "Porta TCP em uso: {details}. Encerre o processo antes de executar."
        ));
    }
    Ok(())
}

fn spawn_sequence(
    app: tauri::AppHandle,
    run_id: String,
    steps: Vec<(Automation, String)>,
    group: Arc<Mutex<ProcessGroup>>,
) {
    thread::spawn(move || {
        let mut monitors = Vec::new();
        let mut failed_step = None;
        let result = run_sequence(&steps, |automation, mode, step_index| {
            let result = run_step(
                &app,
                &run_id,
                automation,
                mode,
                step_index,
                &group,
                &mut monitors,
            );
            if result.is_err() {
                failed_step = Some((automation.id, step_index));
            }
            result
        });
        if let Err(error) = &result {
            match group.lock() {
                Ok(group) if !group.stopped() => {
                    if let Some((automation_id, step_index)) = failed_step {
                        emit_step_output(&app, &run_id, "stderr", error.clone(), automation_id, step_index);
                    } else {
                        emit(&app, &run_id, "stderr", error.clone());
                    }
                }
                Ok(_) => {}
                Err(lock_error) => emit(
                    &app,
                    &run_id,
                    "stderr",
                    format!("{error} (erro ao acessar execução: {lock_error})"),
                ),
            }
        }
        let mut announced = false;
        let mut final_result = loop {
            let state = match group.lock() {
                Ok(group) => group
                    .active()
                    .map(|active| (active, group.stopped()))
                    .map_err(|e| format!("Não foi possível acompanhar os processos: {e}")),
                Err(error) => Err(format!("Não foi possível acessar a execução: {error}")),
            };
            match state {
                Ok((false, true)) => break ("stopped", "Execução interrompida.".into()),
                Ok((false, false)) => {
                    break match result {
                        Ok(()) => ("finished", "Sequência concluída.".into()),
                        Err(error) => ("failed", error),
                    };
                }
                Ok((true, _)) => {
                    if !announced {
                        emit(
                            &app,
                            &run_id,
                            "background",
                            "Sequência encerrada; aguardando processos iniciados.".into(),
                        );
                        announced = true;
                    }
                    thread::sleep(Duration::from_millis(300));
                }
                Err(error) => break ("failed", error),
            }
        };
        for monitor in monitors {
            if let Err(error) = join_step(monitor) {
                if final_result.0 != "stopped" {
                    final_result = ("failed", error);
                }
            }
        }
        match app.state::<AppState>().running.lock() {
            Ok(mut running) => running.finish(&run_id),
            Err(error) => eprintln!("Erro ao atualizar estado da execução: {error}"),
        }
        emit(&app, &run_id, final_result.0, final_result.1);
    });
}

fn start_counted_run(
    running: &mut Running,
    db: &Connection,
    run_id: &str,
    workflow_id: i64,
    automation_ids: &[i64],
) -> Result<(Arc<Mutex<ProcessGroup>>, i64), String> {
    let group = running.start(run_id, Some(workflow_id), automation_ids)?;
    let count = db
        .query_row(
            "UPDATE workflows SET run_count = run_count + 1 WHERE id = ?1 RETURNING run_count",
            [workflow_id],
            |row| row.get(0),
        )
        .map_err(|error| format!("Não foi possível registrar a execução: {error}"));
    match count {
        Ok(count) => Ok((group, count)),
        Err(error) => {
            running.finish(run_id);
            Err(error)
        }
    }
}

#[tauri::command]
async fn run_workflow(
    app: tauri::AppHandle,
    state: State<'_, AppState>,
    id: i64,
    run_id: String,
) -> Result<i64, String> {
    let mut running = state.running.lock().map_err(|e| e.to_string())?;
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let workflows = list_workflows_from_db(&db)?;
    let workflow = workflows
        .into_iter()
        .find(|workflow| workflow.id == id)
        .ok_or("Botão não encontrado.")?;
    if workflow.steps.is_empty() {
        return Err("O botão não possui automações.".into());
    }
    let actions = list_from_db(&db)?;
    let steps = workflow
        .steps
        .into_iter()
        .map(|step| {
            let action = actions
                .iter()
                .find(|action| action.id == step.automation_id)
                .cloned()
                .ok_or("Automação vinculada não encontrada.")?;
            Ok((action, step.mode))
        })
        .collect::<Result<Vec<_>, String>>()?;
    let ports: Vec<u16> = steps.iter().flat_map(|(action, _)| action.ports.iter().copied()).collect();
    ensure_ports_available(&running, &ports)?;
    let automation_ids: Vec<i64> = steps.iter().map(|(action, _)| action.id).collect();
    let (group, run_count) = start_counted_run(&mut running, &db, &run_id, id, &automation_ids)?;
    running.reserved_ports.insert(run_id.clone(), ports);
    drop(db);
    drop(running);
    spawn_sequence(app, run_id, steps, group);
    Ok(run_count)
}

#[tauri::command]
async fn run_automation(
    app: tauri::AppHandle,
    state: State<'_, AppState>,
    id: i64,
    run_id: String,
) -> Result<(), String> {
    let mut running = state.running.lock().map_err(|e| e.to_string())?;
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let automation = list_from_db(&db)?
        .into_iter()
        .find(|item| item.id == id)
        .ok_or("Automação não encontrada.")?;
    ensure_ports_available(&running, &automation.ports)?;
    let group = running.start(&run_id, None, &[automation.id])?;
    running
        .reserved_ports
        .insert(run_id.clone(), automation.ports.clone());
    drop(db);
    drop(running);
    spawn_sequence(app, run_id, vec![(automation, "wait".into())], group);
    Ok(())
}

#[tauri::command]
fn stop_workflow(state: State<'_, AppState>, run_id: String) -> Result<(), String> {
    let running = state.running.lock().map_err(|e| e.to_string())?;
    let group = &running
        .runs
        .get(&run_id)
        .ok_or("Execução não encontrada ou já finalizada.")?
        .group;
    let result = group
        .lock()
        .map_err(|e| e.to_string())?
        .stop()
        .map_err(|e| format!("Não foi possível interromper a execução: {e}"));
    result
}

#[tauri::command]
async fn check_ports(ports: Vec<u16>) -> Result<Vec<ports::PortConflict>, String> {
    if ports.contains(&0) {
        return Err("Porta TCP inválida.".into());
    }
    ports::conflicts(&ports)
}

#[tauri::command]
async fn stop_port_process(state: State<'_, AppState>, workflow_id: Option<i64>, automation_id: Option<i64>, port: u16, pid: u32, started: String) -> Result<(), String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    if let Some(automation_id) = automation_id {
        let automation = list_from_db(&db)?.into_iter().find(|item| item.id == automation_id)
            .ok_or("Automação não encontrada.")?;
        if !automation.ports.contains(&port) {
            return Err("A porta não está configurada nesta automação.".into());
        }
    } else {
        let workflow_id = workflow_id.ok_or("Botão não encontrado.")?;
        let workflow = list_workflows_from_db(&db)?.into_iter().find(|item| item.id == workflow_id)
            .ok_or("Botão não encontrado.")?;
        let actions = list_from_db(&db)?;
        if !workflow.steps.iter().any(|step| actions.iter().any(|action| action.id == step.automation_id && action.ports.contains(&port))) {
            return Err("A porta não está configurada neste botão.".into());
        }
    }
    drop(db);
    ports::terminate(port, pid, &started)
}

#[tauri::command]
async fn copy_output(text: String) -> Result<(), String> {
    ports::copy_text(&text)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let directory = app.path().app_data_dir()?;
            std::fs::create_dir_all(&directory)?;
            let mut db = Connection::open(directory.join("ignition.db"))?;
            initialize_database(&mut db)?;
            app.manage(AppState {
                db: Mutex::new(db),
                running: Mutex::new(Running::default()),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            list_automations,
            save_automation,
            delete_automation,
            list_workflows,
            save_workflow,
            delete_workflow,
            run_workflow,
            run_automation,
            stop_workflow,
            check_ports,
            stop_port_process,
            copy_output
            , workspaces::list_workspaces
            , workspaces::save_workspace
            , workspaces::active_workspace
            , workspaces::select_workspace
        ])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Ignition");
}

#[cfg(test)]
mod tests {
    use super::*;
    fn action(name: &str) -> AutomationInput {
        AutomationInput {
            id: None,
            name: name.into(),
            command: "echo ok".into(),
            directory: "".into(),
            ports: Vec::new(),
            workspace_id: 1,
            icon: "terminal".into(),
        }
    }
    fn workflow(id: Option<i64>, steps: Vec<Step>) -> WorkflowInput {
        WorkflowInput {
            id,
            name: "Projeto".into(),
            icon: "code".into(),
            steps,
            workspace_id: 1,
        }
    }
    fn step(id: i64, mode: &str) -> Step {
        Step {
            automation_id: id,
            mode: mode.into(),
        }
    }

    #[test]
    fn saves_order_modes_reuse_and_rolls_back_invalid_edits() {
        let mut db = Connection::open_in_memory().unwrap();
        initialize_database(&mut db).unwrap();
        save_to_db(&db, action("A")).unwrap();
        save_to_db(&db, action("B")).unwrap();
        let ids: Vec<_> = list_from_db(&db).unwrap().iter().map(|a| a.id).collect();
        save_workflow_to_db(
            &mut db,
            workflow(
                None,
                vec![
                    step(ids[1], "terminal"),
                    step(ids[0], "wait"),
                    step(ids[1], "wait"),
                ],
            ),
        )
        .unwrap();
        save_workflow_to_db(&mut db, workflow(None, vec![step(ids[1], "wait")])).unwrap();
        let workflows = list_workflows_from_db(&db).unwrap();
        assert_eq!(
            workflows[0]
                .steps
                .iter()
                .map(|s| s.automation_id)
                .collect::<Vec<_>>(),
            vec![ids[1], ids[0], ids[1]]
        );
        assert_eq!(workflows[0].steps[0].mode, "terminal");
        assert!(
            save_workflow_to_db(
                &mut db,
                workflow(Some(workflows[0].id), vec![step(999, "wait")])
            )
            .is_err()
        );
        assert_eq!(list_workflows_from_db(&db).unwrap()[0].steps.len(), 3);
        assert!(
            db.execute("DELETE FROM automations WHERE id = ?1", [ids[1]])
                .is_err()
        );
    }

    #[test]
    fn stores_and_validates_ports() {
        let mut db = Connection::open_in_memory().unwrap();
        initialize_database(&mut db).unwrap();
        let mut input = action("Servidor");
        input.ports = vec![8787, 3000, 8787];
        save_to_db(&db, input).unwrap();
        assert_eq!(list_from_db(&db).unwrap()[0].ports, vec![3000, 8787]);
        let mut invalid = action("Inválida");
        invalid.ports = vec![0];
        assert!(save_to_db(&db, invalid).is_err());
        assert_eq!(list_from_db(&db).unwrap().len(), 1);
    }

    #[test]
    fn migrates_existing_automations_once() {
        let mut db = Connection::open_in_memory().unwrap();
        db.execute_batch("CREATE TABLE automations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, command TEXT NOT NULL, directory TEXT NOT NULL); INSERT INTO automations VALUES (7, 'Antiga', 'echo ok', '');").unwrap();
        initialize_database(&mut db).unwrap();
        initialize_database(&mut db).unwrap();
        let workflows = list_workflows_from_db(&db).unwrap();
        assert_eq!(workflows.len(), 1);
        assert_eq!(workflows[0].steps[0].automation_id, 7);
        assert_eq!(workflows[0].run_count, 0);
        assert_eq!(workflows[0].workspace_id, 1);
        let automation = list_from_db(&db).unwrap().remove(0);
        assert_eq!(automation.workspace_id, 1);
        assert_eq!(automation.icon, "terminal");
    }

    #[test]
    fn prevents_cross_workspace_edits_and_steps() {
        let mut db = Connection::open_in_memory().unwrap();
        initialize_database(&mut db).unwrap();
        db.execute("INSERT INTO workspaces (id, name, icon) VALUES (2, 'Outro', 'folder')", []).unwrap();
        save_to_db(&db, action("Original")).unwrap();
        save_workflow_to_db(&mut db, workflow(None, vec![step(1, "wait")])).unwrap();
        let mut other = action("Outra");
        other.workspace_id = 2;
        other.icon = "data:image/png;base64,abc".into();
        save_to_db(&db, other).unwrap();
        let mut invalid = workflow(Some(1), vec![step(2, "wait")]);
        assert!(save_workflow_to_db(&mut db, invalid).is_err());
        assert_eq!(list_workflows_from_db(&db).unwrap()[0].steps[0].automation_id, 1);
        invalid = workflow(Some(1), vec![step(2, "wait")]);
        invalid.workspace_id = 2;
        assert!(save_workflow_to_db(&mut db, invalid).is_err());
        let mut wrong_edit = action("Alterada");
        wrong_edit.id = Some(1);
        wrong_edit.workspace_id = 2;
        assert!(save_to_db(&db, wrong_edit).is_err());
        assert_eq!(list_from_db(&db).unwrap().iter().find(|a| a.id == 1).unwrap().name, "Original");
        assert_eq!(list_from_db(&db).unwrap().iter().find(|a| a.id == 2).unwrap().icon, "data:image/png;base64,abc");
    }

    #[test]
    fn migrates_workflows_and_counts_accepted_runs() {
        let mut db = Connection::open_in_memory().unwrap();
        db.execute_batch(
            "CREATE TABLE automations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, command TEXT NOT NULL, directory TEXT NOT NULL);
             CREATE TABLE workflows (id INTEGER PRIMARY KEY, name TEXT NOT NULL, icon TEXT NOT NULL);
             CREATE TABLE workflow_steps (workflow_id INTEGER NOT NULL REFERENCES workflows(id), position INTEGER NOT NULL, automation_id INTEGER NOT NULL REFERENCES automations(id), mode TEXT NOT NULL, PRIMARY KEY (workflow_id, position));
             INSERT INTO automations VALUES (7, 'Antiga', 'echo ok', '');
             INSERT INTO workflows VALUES (3, 'Botão', 'code');
             INSERT INTO workflow_steps VALUES (3, 0, 7, 'wait');
             PRAGMA user_version = 1;",
        ).unwrap();
        initialize_database(&mut db).unwrap();
        initialize_database(&mut db).unwrap();
        let workflow = list_workflows_from_db(&db).unwrap().remove(0);
        assert_eq!(workflow.steps[0].automation_id, 7);
        assert_eq!(workflow.run_count, 0);
        assert_eq!(list_from_db(&db).unwrap()[0].run_count, 0);
        assert_eq!(count_automation(&db, 7).unwrap(), 1);
        assert_eq!(count_automation(&db, 7).unwrap(), 2);
        assert_eq!(list_from_db(&db).unwrap()[0].run_count, 2);
        let mut running = Running::default();
        assert_eq!(
            start_counted_run(&mut running, &db, "first", 3, &[7]).unwrap().1,
            1
        );
        assert!(start_counted_run(&mut running, &db, "second", 3, &[7]).is_err());
        running.finish("first");
        assert_eq!(
            start_counted_run(&mut running, &db, "second", 3, &[7]).unwrap().1,
            2
        );
        assert_eq!(list_workflows_from_db(&db).unwrap()[0].run_count, 2);
        assert!(start_counted_run(&mut running, &db, "missing", 999, &[]).is_err());
        assert!(!running.runs.contains_key("missing"));
    }

    #[test]
    fn migrates_automation_counts_without_resetting_workflow_counts() {
        let mut db = Connection::open_in_memory().unwrap();
        initialize_database(&mut db).unwrap();
        save_to_db(&db, action("A")).unwrap();
        save_workflow_to_db(&mut db, workflow(None, vec![step(1, "wait")])).unwrap();
        db.execute_batch(
            "UPDATE workflows SET run_count = 5;
             ALTER TABLE automations DROP COLUMN run_count;
             ALTER TABLE automations DROP COLUMN ports;
             ALTER TABLE automations DROP COLUMN workspace_id;
             ALTER TABLE automations DROP COLUMN icon;
             ALTER TABLE workflows DROP COLUMN workspace_id;
             DROP TABLE app_settings;
             DROP TABLE workspaces;
             PRAGMA user_version = 2;",
        ).unwrap();
        initialize_database(&mut db).unwrap();
        assert_eq!(list_workflows_from_db(&db).unwrap()[0].run_count, 5);
        assert_eq!(list_from_db(&db).unwrap()[0].run_count, 0);
    }

    #[test]
    fn sequence_runs_in_order_and_stops_at_failure() {
        let make = |name: &str| Automation {
            id: 1,
            name: name.into(),
            command: String::new(),
            directory: String::new(),
            run_count: 0,
            ports: Vec::new(),
            workspace_id: 1,
            icon: "terminal".into(),
        };
        let steps = vec![
            (make("one"), "wait".into()),
            (make("two"), "terminal".into()),
            (make("three"), "wait".into()),
        ];
        let mut visited = Vec::new();
        let result = run_sequence(&steps, |action, mode, _| {
            visited.push((action.name.clone(), mode.to_string()));
            if action.name == "two" {
                Err("falhou".into())
            } else {
                Ok(())
            }
        });
        assert_eq!(result.unwrap_err(), "falhou");
        assert_eq!(
            visited,
            vec![
                ("one".into(), "wait".into()),
                ("two".into(), "terminal".into())
            ]
        );
    }

    #[test]
    fn tracks_parallel_runs_independently() {
        let mut running = Running::default();
        running.start("first", Some(1), &[]).unwrap();
        running.start("second", Some(2), &[]).unwrap();
        assert!(running.start("third", Some(1), &[]).is_err());
        assert!(running.start("first", Some(2), &[]).is_err());
        assert!(running.start("", Some(3), &[]).is_err());
        running.finish("first");
        assert!(!running.contains_workflow(1));
        assert!(running.contains_workflow(2));
        running.start("third", Some(1), &[]).unwrap();
        assert!(running.contains_workflow(1));
        running.finish("third");
        assert!(running.contains_workflow(2));
        running.finish("second");
        assert!(!running.contains_workflow(2));
    }

    #[test]
    fn direct_automation_run_blocks_only_that_automation() {
        let mut running = Running::default();
        running.start("solo", None, &[7]).unwrap();
        assert!(running.start("button", Some(2), &[7]).is_err());
        assert!(running.start("other", None, &[8]).is_ok());
        assert!(!running.contains_workflow(2));
        running.finish("solo");
        assert!(running.start("button", Some(2), &[7]).is_ok());
    }

    #[cfg(windows)]
    #[test]
    fn powershell_wait_mode_captures_output_and_failure() {
        let dir = std::env::temp_dir();
        let output = create_process(
            "Write-Output 'Olá Ignition'; (Get-Location).Path",
            dir.to_str().unwrap(),
        )
        .output()
        .unwrap();
        assert!(output.status.success());
        let stdout = String::from_utf8(output.stdout).unwrap();
        assert!(stdout.contains("Olá Ignition"));
        assert!(stdout.contains(dir.to_str().unwrap().trim_end_matches('\\')));
        assert_eq!(
            create_process("exit 7", "")
                .output()
                .unwrap()
                .status
                .code(),
            Some(7)
        );
    }
}
