import { useEffect, useRef, useState, type FormEvent } from "react";
import { tauriApi } from "../../../shared/infrastructure/tauriApi";
import type { Workspace, WorkspaceForm } from "../domain/workspace";
import { translate } from "../../../shared/i18n";

export function useWorkspaces(setError: (message: string) => void) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [form, setForm] = useState<WorkspaceForm | null>(null);
  const [busy, setBusy] = useState(true);
  const locked = useRef(true);

  useEffect(() => {
    let disposed = false;
    async function initialize() {
      try {
        const [items, selected] = await Promise.all([tauriApi.listWorkspaces(), tauriApi.activeWorkspace()]);
        if (!items.some((item) => item.id === selected)) throw new Error(translate("error.selectedWorkspaceNotFound"));
        if (!disposed) { setWorkspaces(items); setActiveId(selected); }
      } catch (reason) {
        if (!disposed) setError(`${translate("error.loadWorkspaces")} ${String(reason)}`);
      } finally {
        if (!disposed) { locked.current = false; setBusy(false); }
      }
    }
    void initialize();
    return () => { disposed = true; };
  }, [setError]);

  async function select(id: number) {
    if (id === activeId) return true;
    if (locked.current) return false;
    locked.current = true;
    setBusy(true); setError("");
    try {
      await tauriApi.selectWorkspace(id);
      setActiveId(id);
      return true;
    } catch (reason) { setError(`${translate("error.openWorkspace")} ${String(reason)}`); return false; }
    finally { locked.current = false; setBusy(false); }
  }

  function open(workspace?: Workspace) {
    setError("");
    setForm(workspace ? { ...workspace } : { id: null, name: "", icon: "folder", description: "" });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form || locked.current) return false;
    locked.current = true;
    setBusy(true); setError("");
    try {
      const id = await tauriApi.saveWorkspace(form);
      const items = await tauriApi.listWorkspaces();
      if (!form.id) await tauriApi.selectWorkspace(id);
      setWorkspaces(items);
      if (!form.id) setActiveId(id);
      setForm(null);
      return true;
    } catch (reason) { setError(`${translate("error.saveWorkspace")} ${String(reason)}`); return false; }
    finally { locked.current = false; setBusy(false); }
  }

  return { workspaces, activeId, active: workspaces.find((item) => item.id === activeId), form, setForm, busy, select, open, save };
}
