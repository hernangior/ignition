import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import type { Automation, Workflow } from "../../catalog/domain/models";
import { applyRunEvent, canCloseOutput, isActive, type Execution } from "../domain/execution";
import { LogStore } from "../domain/logStore";
import { tauriApi } from "../../../shared/infrastructure/tauriApi";
import { translate } from "../../../shared/i18n";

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
  const [copyResult, setCopyResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    let disposed = false;
    let unlisten: (() => void) | undefined;
    async function initialize() {
      try {
        const stop = await tauriApi.listenOutput((payload) => {
          if (!knownRuns.current.has(payload.run_id)) return;
          if (payload.kind !== "step_started" && payload.kind !== "step_finished") {
            if (payload.automation_id !== undefined) {
              logStore.append(payload.run_id, { kind: payload.kind, message: payload.message, automationId: payload.automation_id });
            } else if (payload.kind === "stderr") {
              setError(`${translate("error.executionError")} ${payload.message}`);
            }
            if (payload.kind === "stdout" || payload.kind === "stderr") return;
            if (payload.kind === "failed") setError(`${translate("error.executionFailed")} ${payload.message}`);
            if (payload.kind === "finished" || payload.kind === "failed" || payload.kind === "stopped") {
              knownRuns.current.delete(payload.run_id);
              if (!logStore.hasAutomationOutputs(payload.run_id)) {
                logStore.remove(payload.run_id);
                setExecutions((previous) => previous.filter((execution) => execution.id !== payload.run_id));
                return;
              }
            }
          }
          if ((payload.kind === "step_started" || payload.kind === "step_finished") && payload.run_count !== undefined) {
            const count = payload.run_count;
            setAutomations((previous) => previous.map((item) => item.id === payload.automation_id ? { ...item, run_count: Math.max(item.run_count, count) } : item));
          }
          setExecutions((previous) => previous.map((execution) => applyRunEvent(execution, payload)));
        });
        if (disposed) { stop(); return; }
        unlisten = stop;
        await refresh(() => disposed);
      } catch (reason) {
        if (!disposed) setError(`${translate("error.executionStartPanel")} ${String(reason)}`);
      }
    }
    void initialize();
    return () => { disposed = true; unlisten?.(); };
  }, [logStore, refresh, setAutomations, setError]);

  async function run(workflow: Workflow) {
    const id = crypto.randomUUID();
    knownRuns.current.add(id);
    setError("");
    setExecutions((previous) => [{ id, workflowId: workflow.id, automationId: null, workspaceId: workflow.workspace_id, name: workflow.name, status: "starting", activeSteps: {} }, ...previous]);
    try {
      const count = await tauriApi.runWorkflow(workflow.id, id);
      setWorkflows((previous) => previous.map((item) => item.id === workflow.id ? { ...item, run_count: Math.max(item.run_count, count) } : item));
      setExecutions((previous) => previous.map((execution) => execution.id === id && execution.status === "starting" ? { ...execution, status: "running" } : execution));
    } catch (reason) {
      setError(`${translate("error.executionRun")} "${workflow.name}": ${String(reason)}`);
      knownRuns.current.delete(id);
      logStore.remove(id);
      setExecutions((previous) => previous.filter((execution) => execution.id !== id));
      refreshPorts();
    }
  }

  async function runAutomation(automation: Automation) {
    const id = crypto.randomUUID();
    knownRuns.current.add(id);
    setError("");
    setExecutions((previous) => [{ id, workflowId: null, automationId: automation.id, workspaceId: automation.workspace_id, name: automation.name, status: "starting", activeSteps: {} }, ...previous]);
    try {
      await tauriApi.runAutomation(automation.id, id);
      setExecutions((previous) => previous.map((execution) => execution.id === id && execution.status === "starting" ? { ...execution, status: "running" } : execution));
    } catch (reason) {
      setError(`${translate("error.executionRun")} "${automation.name}": ${String(reason)}`);
      knownRuns.current.delete(id);
      logStore.remove(id);
      setExecutions((previous) => previous.filter((execution) => execution.id !== id));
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
      setError(`${translate("error.executionStop")} "${execution.name}": ${String(reason)}`);
      setExecutions((previous) => previous.map((item) => item.id === execution.id && item.status === "stopping" ? { ...item, status: execution.status } : item));
    }
  }

  async function copyLog(execution: Execution, automationId: number) {
    try {
      const lines = logStore.get(execution.id).filter((line) => line.automationId === automationId);
      await tauriApi.copyOutput(lines.map((line) => line.message).join("\n"));
      setCopyResult({ success: true, message: translate("error.outputCopied") });
    } catch (reason) {
      setCopyResult({ success: false, message: `${translate("error.outputCopy")} ${String(reason)}` });
    }
  }

  function clearOutput(execution: Execution, automationId: number) {
    logStore.clearAutomation(execution.id, automationId);
  }

  function closeOutput(execution: Execution, automationId: number) {
    if (!canCloseOutput(execution, automationId)) return;
    logStore.dismissAutomation(execution.id, automationId);
    if (!isActive(execution) && !logStore.hasAutomationOutputs(execution.id)) {
      logStore.remove(execution.id);
      setExecutions((previous) => previous.filter((item) => item.id !== execution.id));
    }
  }

  return {
    executions, logStore, stopId, setStopId, copyResult, setCopyResult, run, runAutomation, stop, copyLog, clearOutput, closeOutput,
    stopExecution: executions.find((execution) => execution.id === stopId),
    activeCount: executions.filter(isActive).length,
  };
}
