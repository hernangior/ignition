import { useCallback, useState } from "react";
import type { Automation, Workflow } from "../domain/models";
import { tauriApi } from "../../../shared/infrastructure/tauriApi";

export function useCatalog(setError: (message: string) => void) {
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);

  const refresh = useCallback(async (isDisposed: () => boolean = () => false) => {
    const [actions, buttons] = await Promise.all([tauriApi.listAutomations(), tauriApi.listWorkflows()]);
    if (isDisposed()) return;
    setAutomations((previous) => actions.map((action) => {
      const current = previous.find((item) => item.id === action.id);
      return current ? { ...action, run_count: Math.max(action.run_count, current.run_count) } : action;
    }));
    setWorkflows((previous) => buttons.map((button) => {
      const current = previous.find((item) => item.id === button.id);
      return current ? { ...button, run_count: Math.max(button.run_count, current.run_count) } : button;
    }));
  }, []);

  async function remove(kind: "automation" | "workflow", item: Automation | Workflow) {
    const label = kind === "workflow" ? "botão" : "automação";
    if (!window.confirm(`Excluir ${label} "${item.name}"?`)) return;
    setError("");
    try {
      if (kind === "automation") await tauriApi.deleteAutomation(item.id);
      else await tauriApi.deleteWorkflow(item.id);
      await refresh();
    } catch (reason) { setError(`Não foi possível excluir: ${String(reason)}`); }
  }

  return { automations, workflows, setAutomations, setWorkflows, refresh, remove };
}
