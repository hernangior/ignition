import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { Automation, Step, Workflow } from "../../modules/catalog/domain/models";
import type { PortConflict } from "../../modules/ports/domain/portCleanup";
import type { RunEvent } from "../../modules/execution/domain/execution";
import type { Workspace, WorkspaceForm } from "../../modules/workspace/domain/workspace";
import { translateBackendError } from "../i18nCore.ts";

async function invokeLocalized<T>(command: string, args?: Record<string, unknown>) {
  try {
    return await invoke<T>(command, args);
  } catch (reason) {
    throw new Error(translateBackendError(String(reason)));
  }
}

type AutomationInput = { id: number | null; name: string; command: string; directory: string; ports: number[]; icon: string; workspace_id: number };
type WorkflowInput = { id: number | null; name: string; icon: string; steps: Step[]; workspace_id: number };

export const tauriApi = {
  listWorkspaces: () => invokeLocalized<Workspace[]>("list_workspaces"),
  activeWorkspace: () => invokeLocalized<number>("active_workspace"),
  selectWorkspace: (id: number) => invokeLocalized<void>("select_workspace", { id }),
  saveWorkspace: (input: WorkspaceForm) => invokeLocalized<number>("save_workspace", { input }),
  listAutomations: () => invokeLocalized<Automation[]>("list_automations"),
  listWorkflows: () => invokeLocalized<Workflow[]>("list_workflows"),
  saveAutomation: (input: AutomationInput) => invokeLocalized<void>("save_automation", { input }),
  saveWorkflow: (input: WorkflowInput) => invokeLocalized<void>("save_workflow", { input }),
  deleteAutomation: (id: number) => invokeLocalized<void>("delete_automation", { id }),
  deleteWorkflow: (id: number) => invokeLocalized<void>("delete_workflow", { id }),
  runWorkflow: (id: number, runId: string) => invokeLocalized<number>("run_workflow", { id, runId }),
  runAutomation: (id: number, runId: string) => invokeLocalized<void>("run_automation", { id, runId }),
  stopWorkflow: (runId: string) => invokeLocalized<void>("stop_workflow", { runId }),
  checkPorts: (ports: number[]) => invokeLocalized<PortConflict[]>("check_ports", { ports }),
  stopPortProcess: (owner: { workflowId?: number; automationId?: number }, conflict: PortConflict) =>
    invokeLocalized<void>("stop_port_process", { workflowId: owner.workflowId ?? null, automationId: owner.automationId ?? null, port: conflict.port, pid: conflict.pid, started: conflict.started }),
  copyOutput: (text: string) => invokeLocalized<void>("copy_output", { text }),
  listenOutput: (callback: (event: RunEvent) => void) =>
    listen<RunEvent>("automation-output", ({ payload }) => callback(payload)),
};
