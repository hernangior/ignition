import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import type { Automation, Workflow } from "../../catalog/domain/models";
import { applyRunEvent, isActive, type Execution } from "../domain/execution";
import { LogStore } from "../domain/logStore";
import { tauriApi } from "../../../shared/infrastructure/tauriApi";

type Options = {
  refresh: (isDisposed?: () => boolean) => Promise<void>;
  refreshPorts: () => void;
  setError: (message: string) => void;
  setAutomations: Dispatch<SetStateAction<Automation[]>>;
  setWorkflows: Dispatch<SetStateAction<Workflow[]>>;
};

export function useExecutions({ refresh, refreshPorts, setError, setAutomations, setWorkflows }: Options) {
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [logStore] = useState(() => new LogStore());
  const knownRuns = useRef(new Set<string>());
  const [stopId, setStopId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let disposed = false;
    let unlisten: (() => void) | undefined;
    async function initialize() {
      try {
        const stop = await tauriApi.listenOutput((payload) => {
          if (!knownRuns.current.has(payload.run_id)) return;
          if (!("automation_id" in payload)) {
            logStore.append(payload.run_id, { kind: payload.kind, message: payload.message });
            if (payload.kind === "stdout" || payload.kind === "stderr") return;
          }
          if ("automation_id" in payload && payload.run_count !== undefined) {
            const count = payload.run_count;
            setAutomations((previous) => previous.map((item) => item.id === payload.automation_id ? { ...item, run_count: Math.max(item.run_count, count) } : item));
          }
          setExecutions((previous) => previous.map((execution) => applyRunEvent(execution, payload)));
        });
        if (disposed) { stop(); return; }
        unlisten = stop;
        await refresh(() => disposed);
      } catch (reason) {
        if (!disposed) setError(`Não foi possível iniciar o painel: ${String(reason)}`);
      }
    }
    void initialize();
    return () => { disposed = true; unlisten?.(); };
  }, [logStore, refresh, setAutomations, setError]);

  async function run(workflow: Workflow) {
    const id = crypto.randomUUID();
    knownRuns.current.add(id);
    setError("");
    setExecutions((previous) => [{ id, workflowId: workflow.id, workspaceId: workflow.workspace_id, name: workflow.name, status: "starting", activeSteps: {} }, ...previous]);
    try {
      const count = await tauriApi.runWorkflow(workflow.id, id);
      setWorkflows((previous) => previous.map((item) => item.id === workflow.id ? { ...item, run_count: Math.max(item.run_count, count) } : item));
      setExecutions((previous) => previous.map((execution) => execution.id === id && execution.status === "starting" ? { ...execution, status: "running" } : execution));
    } catch (reason) {
      logStore.append(id, { kind: "failed", message: `Não foi possível executar: ${String(reason)}` });
      setExecutions((previous) => previous.map((execution) => execution.id === id ? { ...execution, status: "failed" } : execution));
      refreshPorts();
    }
  }

  async function stop(execution: Execution) {
    setStopId(null);
    setError("");
    setExecutions((previous) => previous.map((item) => item.id === execution.id ? { ...item, status: "stopping" } : item));
    try {
      await tauriApi.stopWorkflow(execution.id);
    } catch (reason) {
      setError(`Não foi possível parar "${execution.name}": ${String(reason)}`);
      setExecutions((previous) => previous.map((item) => item.id === execution.id && item.status === "stopping" ? { ...item, status: execution.status } : item));
    }
  }

  async function copyLog(execution: Execution) {
    setError("");
    setCopiedId(null);
    try {
      await tauriApi.copyOutput(logStore.get(execution.id).map((line) => line.message).join("\n"));
      setCopiedId(execution.id);
    } catch (reason) {
      setError(`Não foi possível copiar a saída: ${String(reason)}`);
    }
  }

  function removeExecution(id: string) {
    knownRuns.current.delete(id);
    logStore.remove(id);
    setExecutions((previous) => previous.filter((item) => item.id !== id));
  }

  return {
    executions, logStore, stopId, setStopId, copiedId, run, stop, copyLog, removeExecution,
    stopExecution: executions.find((execution) => execution.id === stopId),
    activeCount: executions.filter(isActive).length,
  };
}
