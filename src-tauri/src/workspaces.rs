use rusqlite::{Connection, params};
use serde::{Deserialize, Serialize};
use tauri::State;

use crate::{AppState, database::validate_icon};

#[derive(Serialize)]
pub(crate) struct Workspace {
    id: i64,
    name: String,
    icon: String,
    description: String,
}

#[derive(Deserialize)]
pub(crate) struct WorkspaceInput {
    id: Option<i64>,
    name: String,
    icon: String,
    description: String,
}

fn list(db: &Connection) -> Result<Vec<Workspace>, String> {
    let mut statement = db.prepare("SELECT id, name, icon, description FROM workspaces ORDER BY name COLLATE NOCASE, id").map_err(|e| e.to_string())?;
    let rows = statement.query_map([], |row| Ok(Workspace {
        id: row.get(0)?, name: row.get(1)?, icon: row.get(2)?, description: row.get(3)?,
    })).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub(crate) fn list_workspaces(state: State<'_, AppState>) -> Result<Vec<Workspace>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    list(&db)
}

#[tauri::command]
pub(crate) fn save_workspace(state: State<'_, AppState>, input: WorkspaceInput) -> Result<i64, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    save(&db, input)
}

fn save(db: &Connection, input: WorkspaceInput) -> Result<i64, String> {
    let name = input.name.trim();
    if name.is_empty() || name.chars().count() > 100 {
        return Err("Informe um nome com até 100 caracteres.".into());
    }
    validate_icon(&input.icon)?;
    if input.description.chars().count() > 500 {
        return Err("A descrição deve ter no máximo 500 caracteres.".into());
    }
    if let Some(id) = input.id {
        if db.execute("UPDATE workspaces SET name = ?1, icon = ?2, description = ?3 WHERE id = ?4", params![name, input.icon, input.description.trim(), id]).map_err(|e| e.to_string())? == 0 {
            return Err("Workspace não encontrado.".into());
        }
        Ok(id)
    } else {
        db.execute("INSERT INTO workspaces (name, icon, description) VALUES (?1, ?2, ?3)", params![name, input.icon, input.description.trim()]).map_err(|e| e.to_string())?;
        Ok(db.last_insert_rowid())
    }
}

#[tauri::command]
pub(crate) fn active_workspace(state: State<'_, AppState>) -> Result<i64, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    active(&db)
}

fn active(db: &Connection) -> Result<i64, String> {
    db.query_row(
        "SELECT w.id FROM workspaces w JOIN app_settings s ON s.key = 'active_workspace' AND CAST(s.value AS INTEGER) = w.id",
        [], |row| row.get(0),
    ).map_err(|e| format!("Não foi possível carregar o workspace selecionado: {e}"))
}

#[tauri::command]
pub(crate) fn select_workspace(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    select(&db, id)
}

fn select(db: &Connection, id: i64) -> Result<(), String> {
    let changed = db.execute(
        "UPDATE app_settings SET value = ?1 WHERE key = 'active_workspace' AND EXISTS (SELECT 1 FROM workspaces WHERE id = ?1)",
        [id],
    ).map_err(|e| e.to_string())?;
    if changed == 0 { return Err("Workspace não encontrado.".into()); }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::database::initialize_database;

    #[test]
    fn saves_edits_and_persists_selection() {
        let mut db = Connection::open_in_memory().unwrap();
        initialize_database(&mut db).unwrap();
        let id = save(&db, WorkspaceInput { id: None, name: " Projeto ".into(), icon: "code".into(), description: " Descrição ".into() }).unwrap();
        select(&db, id).unwrap();
        initialize_database(&mut db).unwrap();
        assert_eq!(active(&db).unwrap(), id);
        save(&db, WorkspaceInput { id: Some(id), name: "Novo nome".into(), icon: "folder".into(), description: "Atualizada".into() }).unwrap();
        let items = list(&db).unwrap();
        let item = items.iter().find(|item| item.id == id).unwrap();
        assert_eq!((&item.name, &item.icon, &item.description), (&"Novo nome".to_string(), &"folder".to_string(), &"Atualizada".to_string()));
        assert!(select(&db, 999).is_err());
        assert_eq!(active(&db).unwrap(), id);
        assert!(save(&db, WorkspaceInput { id: None, name: " ".into(), icon: "folder".into(), description: "".into() }).is_err());
    }
}
