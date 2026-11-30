import { useState, type FormEvent } from "react";
import type { Automation, Step, Workflow } from "../domain/models";
import { parsePorts, type ActionForm, type WorkflowForm } from "../domain/forms";
import { tauriApi } from "../../../shared/infrastructure/tauriApi";
import { translate } from "../../../shared/i18n";

export function useEditors(refresh: () => Promise<void>, setError: (message: string) => void, workspaceId: number) {
  const [actionForm, setActionForm] = useState<ActionForm | null>(null);
  const [workflowForm, setWorkflowForm] = useState<WorkflowForm | null>(null);
  const [busy, setBusy] = useState(false);

  function openAction(automation?: Automation) {
    setError("");
    setActionForm(automation ? { ...automation, ports: automation.ports.join(", ") } : { id: null, name: "", command: "", directory: "", ports: "", icon: "terminal", workspace_id: workspaceId });
  }

  function openWorkflow(workflow?: Workflow) {
    setError("");
    setWorkflowForm(workflow
      ? { ...workflow, steps: workflow.steps.map((step) => ({ ...step })) }
      : { id: null, name: "", icon: "rocket", steps: [], workspace_id: workspaceId });
  }

  async function saveAction(event: FormEvent) {
    event.preventDefault();
    if (!actionForm) return;
    let ports: number[];
    try { ports = parsePorts(actionForm.ports); }
    catch (reason) { setError(reason instanceof Error ? reason.message : String(reason)); return; }
    setBusy(true); setError("");
    try {
      await tauriApi.saveAutomation({ ...actionForm, ports });
      await refresh();
      setActionForm(null);
    } catch (reason) {
      setError(`${translate("error.save")} ${String(reason)}`);
    } finally { setBusy(false); }
  }

  async function saveWorkflow(event: FormEvent) {
    event.preventDefault();
    if (!workflowForm) return;
    if (!workflowForm.steps.length) { setError(translate("error.addAutomation")); return; }
    setBusy(true); setError("");
    try {
      await tauriApi.saveWorkflow(workflowForm);
      await refresh();
      setWorkflowForm(null);
    } catch (reason) {
      setError(`${translate("error.save")} ${String(reason)}`);
    } finally { setBusy(false); }
  }

  function setStep(index: number, patch: Partial<Step>) {
    if (!workflowForm) return;
    setWorkflowForm({ ...workflowForm, steps: workflowForm.steps.map((step, i) => i === index ? { ...step, ...patch } : step) });
  }

  function moveStep(index: number, delta: number) {
    if (!workflowForm) return;
    const steps = [...workflowForm.steps];
    const other = index + delta;
    if (other < 0 || other >= steps.length) return;
    [steps[index], steps[other]] = [steps[other], steps[index]];
    setWorkflowForm({ ...workflowForm, steps });
  }

  return { actionForm, setActionForm, workflowForm, setWorkflowForm, busy, openAction, openWorkflow, saveAction, saveWorkflow, setStep, moveStep };
}
