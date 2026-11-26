use rusqlite::{Connection, params};

use super::{Automation, AutomationInput, Step, Workflow, WorkflowInput};

pub(super) fn initialize_database(db: &mut Connection) -> rusqlite::Result<()> {
    db.execute_batch("PRAGMA foreign_keys = ON;")?;
    let version: i64 = db.pragma_query_value(None, "user_version", |row| row.get(0))?;
    if version == 0 {
        let tx = db.transaction()?;
        tx.execute_batch(
            "CREATE TABLE IF NOT EXISTS automations (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                command TEXT NOT NULL,
                directory TEXT NOT NULL DEFAULT ''
            );
            CREATE TABLE workflows (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                icon TEXT NOT NULL
            );
            CREATE TABLE workflow_steps (
                workflow_id INTEGER NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
                position INTEGER NOT NULL,
                automation_id INTEGER NOT NULL REFERENCES automations(id) ON DELETE RESTRICT,
                mode TEXT NOT NULL CHECK (mode IN ('wait', 'terminal')),
                PRIMARY KEY (workflow_id, position)
            );
            INSERT INTO workflows (id, name, icon)
                SELECT id, name, 'terminal' FROM automations;
            INSERT INTO workflow_steps (workflow_id, position, automation_id, mode)
                SELECT id, 0, id, 'wait' FROM automations;
            PRAGMA user_version = 1;",
        )?;
        tx.commit()?;
    }
    if version <= 1 {
        let tx = db.transaction()?;
        tx.execute_batch(
            "ALTER TABLE workflows ADD COLUMN run_count INTEGER NOT NULL DEFAULT 0;
             PRAGMA user_version = 2;",
        )?;
        tx.commit()?;
    }
    if version <= 2 {
        let tx = db.transaction()?;
        tx.execute_batch(
            "ALTER TABLE automations ADD COLUMN run_count INTEGER NOT NULL DEFAULT 0;
             PRAGMA user_version = 3;",
        )?;
        tx.commit()?;
    }
    if version <= 3 {
        let tx = db.transaction()?;
        tx.execute_batch(
            "ALTER TABLE automations ADD COLUMN ports TEXT NOT NULL DEFAULT '[]';
             PRAGMA user_version = 4;",
        )?;
        tx.commit()?;
    }
    if version <= 4 {
        let tx = db.transaction()?;
        tx.execute_batch(
            "CREATE TABLE workspaces (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                icon TEXT NOT NULL,
                description TEXT NOT NULL DEFAULT ''
            );
            INSERT INTO workspaces (id, name, icon) VALUES (1, 'Workspace principal', 'folder');
            ALTER TABLE automations ADD COLUMN workspace_id INTEGER REFERENCES workspaces(id);
            UPDATE automations SET workspace_id = 1;
            ALTER TABLE automations ADD COLUMN icon TEXT NOT NULL DEFAULT 'terminal';
            ALTER TABLE workflows ADD COLUMN workspace_id INTEGER REFERENCES workspaces(id);
            UPDATE workflows SET workspace_id = 1;
            CREATE TABLE app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
            INSERT INTO app_settings (key, value) VALUES ('active_workspace', '1');
            PRAGMA user_version = 5;",
        )?;
        tx.commit()?;
    }
    Ok(())
}

pub(super) fn list_from_db(db: &Connection) -> Result<Vec<Automation>, String> {
    let mut statement = db
        .prepare(
            "SELECT id, name, command, directory, run_count, ports, workspace_id, icon FROM automations ORDER BY name COLLATE NOCASE",
        )
        .map_err(|e| e.to_string())?;
    let rows = statement
        .query_map([], |row| {
            Ok(Automation {
                id: row.get(0)?,
                name: row.get(1)?,
                command: row.get(2)?,
                directory: row.get(3)?,
                run_count: row.get(4)?,
                workspace_id: row.get(6)?,
                icon: row.get(7)?,
                ports: serde_json::from_str::<Vec<u16>>(&row.get::<_, String>(5)?).map_err(
                    |e| {
                        rusqlite::Error::FromSqlConversionFailure(
                            5,
                            rusqlite::types::Type::Text,
                            Box::new(e),
                        )
                    },
                )?,
            })
        })
        .map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())
}

pub(super) fn save_to_db(db: &Connection, input: AutomationInput) -> Result<(), String> {
    let name = input.name.trim();
    let command = input.command.trim();
    let directory = input.directory.trim();
    if name.is_empty() || command.is_empty() {
        return Err("Informe um nome e um comando.".into());
    }
    validate_icon(&input.icon)?;
    if input.ports.contains(&0) {
        return Err("As portas devem estar entre 1 e 65535.".into());
    }
    let mut ports = input.ports.clone();
    ports.sort_unstable();
    ports.dedup();
    let ports = serde_json::to_string(&ports).map_err(|e| e.to_string())?;
    if !directory.is_empty() && !std::path::Path::new(directory).is_dir() {
        return Err("O diretório de trabalho não existe ou não é uma pasta.".into());
    }
    if let Some(id) = input.id {
        let changed = db
            .execute(
                "UPDATE automations SET name = ?1, command = ?2, directory = ?3, ports = ?4, icon = ?5 WHERE id = ?6 AND workspace_id = ?7",
                params![name, command, directory, ports, input.icon, id, input.workspace_id],
            )
            .map_err(|e| e.to_string())?;
        if changed == 0 {
            return Err("Automação não encontrada.".into());
        }
    } else {
        db.execute(
            "INSERT INTO automations (name, command, directory, ports, workspace_id, icon) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            params![name, command, directory, ports, input.workspace_id, input.icon],
        )
        .map_err(|e| e.to_string())?;
    }
    Ok(())
}

pub(super) fn list_workflows_from_db(db: &Connection) -> Result<Vec<Workflow>, String> {
    let mut statement = db
        .prepare("SELECT id, name, icon, run_count, workspace_id FROM workflows ORDER BY name COLLATE NOCASE")
        .map_err(|e| e.to_string())?;
    let workflows = statement
        .query_map([], |row| {
            Ok(Workflow {
                id: row.get(0)?,
                name: row.get(1)?,
                icon: row.get(2)?,
                run_count: row.get(3)?,
                workspace_id: row.get(4)?,
                steps: Vec::new(),
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    let mut step_statement = db.prepare(
        "SELECT automation_id, mode FROM workflow_steps WHERE workflow_id = ?1 ORDER BY position",
    ).map_err(|e| e.to_string())?;
    workflows
        .into_iter()
        .map(|mut workflow| {
            workflow.steps = step_statement
                .query_map([workflow.id], |row| {
                    Ok(Step {
                        automation_id: row.get(0)?,
                        mode: row.get(1)?,
                    })
                })
                .map_err(|e| e.to_string())?
                .collect::<Result<Vec<_>, _>>()
                .map_err(|e| e.to_string())?;
            Ok(workflow)
        })
        .collect()
}

pub(super) fn validate_icon(icon: &str) -> Result<(), String> {
    let presets = [
        "rocket", "code", "terminal", "folder", "database", "globe", "zap",
    ];
    let custom = [
        "data:image/png;base64,",
        "data:image/jpeg;base64,",
        "data:image/webp;base64,",
    ]
    .iter()
    .any(|prefix| icon.starts_with(prefix));
    if (!presets.contains(&icon) && !custom) || icon.len() > 700_000 {
        return Err("Ícone inválido ou muito grande.".into());
    }
    Ok(())
}

pub(super) fn save_workflow_to_db(db: &mut Connection, input: WorkflowInput) -> Result<(), String> {
    let name = input.name.trim();
    if name.is_empty() || input.steps.is_empty() {
        return Err("Informe um nome e adicione pelo menos uma automação.".into());
    }
    validate_icon(&input.icon)?;
    if input
        .steps
        .iter()
        .any(|step| step.mode != "wait" && step.mode != "terminal")
    {
        return Err("Modo de execução inválido.".into());
    }
    let tx = db.transaction().map_err(|e| e.to_string())?;
    let id = if let Some(id) = input.id {
        let changed = tx
            .execute(
                "UPDATE workflows SET name = ?1, icon = ?2 WHERE id = ?3 AND workspace_id = ?4",
                params![name, input.icon, id, input.workspace_id],
            )
            .map_err(|e| e.to_string())?;
        if changed == 0 {
            return Err("Botão não encontrado.".into());
        }
        tx.execute("DELETE FROM workflow_steps WHERE workflow_id = ?1", [id])
            .map_err(|e| e.to_string())?;
        id
    } else {
        tx.execute(
            "INSERT INTO workflows (name, icon, workspace_id) VALUES (?1, ?2, ?3)",
            params![name, input.icon, input.workspace_id],
        )
        .map_err(|e| e.to_string())?;
        tx.last_insert_rowid()
    };
    for (position, step) in input.steps.iter().enumerate() {
        let belongs: bool = tx.query_row(
            "SELECT EXISTS(SELECT 1 FROM automations WHERE id = ?1 AND workspace_id = ?2)",
            params![step.automation_id, input.workspace_id],
            |row| row.get(0),
        ).map_err(|e| e.to_string())?;
        if !belongs {
            return Err("A automação não pertence a este workspace.".into());
        }
        tx.execute(
            "INSERT INTO workflow_steps (workflow_id, position, automation_id, mode) VALUES (?1, ?2, ?3, ?4)",
            params![id, position as i64, step.automation_id, step.mode],
        ).map_err(|e| format!("Não foi possível vincular a automação: {e}"))?;
    }
    tx.commit().map_err(|e| e.to_string())
}
