import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { Automation, Step, Workflow } from "../../modules/catalog/domain/models";
import type { PortConflict } from "../../modules/ports/domain/portCleanup";
import type { RunEvent } from "../../modules/execution/domain/execution";
import type { Workspace, WorkspaceForm } from "../../modules/workspace/domain/workspace";

type AutomationInput = { id: number | null; name: string; command: string; directory: string; ports: number[]; icon: string; workspace_id: number };
type WorkflowInput = { id: number | null; name: string; icon: string; steps: Step[]; workspace_id: number };

export const tauriApi = {
  listWorkspaces: () => invoke<Workspace[]>("list_workspaces"),
  activeWorkspace: () => invoke<number>("active_workspace"),
  selectWorkspace: (id: number) => invoke<void>("select_workspace", { id }),
  saveWorkspace: (input: WorkspaceForm) => invoke<number>("save_workspace", { input }),
  listAutomations: () => invoke<Automation[]>("list_automations"),
  listWorkflows: () => invoke<Workflow[]>("list_workflows"),
  saveAutomation: (input: AutomationInput) => invoke<void>("save_automation", { input }),
  saveWorkflow: (input: WorkflowInput) => invoke<void>("save_workflow", { input }),
  deleteAutomation: (id: number) => invoke<void>("delete_automation", { id }),
  deleteWorkflow: (id: number) => invoke<void>("delete_workflow", { id }),
  runWorkflow: (id: number, runId: string) => invoke<number>("run_workflow", { id, runId }),
  stopWorkflow: (runId: string) => invoke<void>("stop_workflow", { runId }),
  checkPorts: (ports: number[]) => invoke<PortConflict[]>("check_ports", { ports }),
  stopPortProcess: (workflowId: number, conflict: PortConflict) =>
    invoke<void>("stop_port_process", { workflowId, port: conflict.port, pid: conflict.pid, started: conflict.started }),
  copyOutput: (text: string) => invoke<void>("copy_output", { text }),
  listenOutput: (callback: (event: RunEvent) => void) =>
    listen<RunEvent>("automation-output", ({ payload }) => callback(payload)),
};
