type OutputKind = "stdout" | "stderr" | "background" | "finished" | "failed" | "stopped";
type StepKind = "step_started" | "step_finished";
export type RunEvent = { run_id: string } & (
  | { [K in OutputKind]: { kind: K; message: string; automation_id?: number; step_index?: number } }[OutputKind]
  | { [K in StepKind]: { kind: K; automation_id: number; step_index: number; run_count?: number } }[StepKind]
);

export type Execution = {
  id: string;
  workflowId: number | null;
  automationId: number | null;
  workspaceId: number;
  name: string;
  status: "starting" | "running" | "background" | "stopping" | "finished" | "failed" | "stopped";
  activeSteps: Record<number, number>;
};

export function isActive(execution: Execution) {
  return ["starting", "running", "background", "stopping"].includes(execution.status);
}

export function canCloseOutput(execution: Execution, automationId: number) {
  if (execution.status === "starting") return false;
  return !Object.values(execution.activeSteps).includes(automationId);
}

export function applyRunEvent(execution: Execution, event: RunEvent): Execution {
  if (execution.id !== event.run_id) return execution;
  if (event.kind === "step_started" || event.kind === "step_finished") {
    if (!isActive(execution)) return execution;
    const activeSteps = { ...execution.activeSteps };
    if (event.kind === "step_started") activeSteps[event.step_index] = event.automation_id;
    else delete activeSteps[event.step_index];
    return { ...execution, activeSteps };
  }
  const finished = event.kind === "finished" || event.kind === "failed" || event.kind === "stopped";
  return {
    ...execution,
    status: event.kind === "finished" || event.kind === "failed" || event.kind === "stopped"
      ? event.kind : event.kind === "background" && execution.status !== "stopping" ? "background" : execution.status,
    activeSteps: finished ? {} : execution.activeSteps,
  };
}
