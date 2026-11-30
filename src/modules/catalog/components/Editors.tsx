import type { Dispatch, FormEvent, SetStateAction } from "react";
import { ArrowDown, ArrowUp, Boxes, Pencil, Save, Terminal, X } from "lucide-react";
import type { Automation, Step } from "../domain/models";
import type { ActionForm, WorkflowForm } from "../domain/forms";
import { IconPicker } from "../../../shared/components/IconPicker";
import { useTranslation } from "../../../shared/i18n";

type ActionEditorProps = {
  actionForm: ActionForm;
  setActionForm: Dispatch<SetStateAction<ActionForm | null>>;
  busy: boolean;
  error: string;
  saveAction: (event: FormEvent) => Promise<void>;
  setError: (message: string) => void;
  close: () => void;
};

export function ActionEditor({ actionForm, setActionForm, busy, error, saveAction, setError, close }: ActionEditorProps) {
  const t = useTranslation();
  return <div className="modal-backdrop"><div className="modal" role="dialog" aria-modal="true" aria-labelledby="action-title">
        <div className="modal-header"><div className="heading-content"><div className="heading-icon"><Terminal size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">{t("automation.library")}</div><h2 id="action-title">{actionForm.id ? t("automation.edit") : t("automation.new")}</h2></div></div><button className="icon-button" aria-label={t("app.close")} disabled={busy} onClick={close}><X size={19} /></button></div>
        <p>{t("automation.description")}</p>
        <form onSubmit={(event) => void saveAction(event)}>
          <label>{t("automation.name")}<input required autoFocus maxLength={100} value={actionForm.name} onChange={(event) => setActionForm({ ...actionForm, name: event.target.value })} placeholder={t("automation.namePlaceholder")} /></label>
          <div className="field-title">{t("automation.icon")}</div>
          <IconPicker icon={actionForm.icon} onChange={(icon) => setActionForm((current) => current ? { ...current, icon } : current)} onError={setError} />
          <label>{t("automation.command")}<textarea required rows={3} value={actionForm.command} onChange={(event) => setActionForm({ ...actionForm, command: event.target.value })} placeholder={t("automation.commandPlaceholder")} /></label>
          <label>{t("automation.directory")} <span>{t("automation.directoryOptional")}</span><input value={actionForm.directory} onChange={(event) => setActionForm({ ...actionForm, directory: event.target.value })} placeholder={"Example: C:\\projects\\my-system"} /></label>
          <label>{t("automation.ports")} <span>{t("automation.portsOptional")}</span><input value={actionForm.ports} onChange={(event) => setActionForm({ ...actionForm, ports: event.target.value })} placeholder="Example: 8787, 3000" inputMode="text" /></label>
          <p className="field-hint">{t("automation.portsHint")}</p>
          <div className="form-note">{t("automation.safety")}</div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="modal-actions"><button type="button" className="secondary" disabled={busy} onClick={close}><X size={16} aria-hidden="true" /> {t("app.cancel")}</button><button type="submit" className="primary" disabled={busy}><Save size={16} aria-hidden="true" /> {t("automation.save")}</button></div>
        </form>
      </div></div>;
}

type WorkflowEditorProps = {
  workflowForm: WorkflowForm;
  setWorkflowForm: Dispatch<SetStateAction<WorkflowForm | null>>;
  automations: Automation[];
  busy: boolean;
  error: string;
  saveWorkflow: (event: FormEvent) => Promise<void>;
  setError: (message: string) => void;
  setStep: (index: number, patch: Partial<Step>) => void;
  moveStep: (index: number, delta: number) => void;
  openAction: (automation: Automation) => void;
};

export function WorkflowEditor({ workflowForm, setWorkflowForm, automations, busy, error, saveWorkflow, setError, setStep, moveStep, openAction }: WorkflowEditorProps) {
  const t = useTranslation();
  return <div className="modal-backdrop"><div className="modal workflow-modal" role="dialog" aria-modal="true" aria-labelledby="workflow-title">
        <div className="modal-header"><div className="heading-content"><div className="heading-icon"><Boxes size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">{t("layout.actionButtons")}</div><h2 id="workflow-title">{workflowForm.id ? t("workflow.editTitle") : t("workflow.newTitle")}</h2></div></div><button className="icon-button" aria-label={t("app.close")} disabled={busy} onClick={() => setWorkflowForm(null)}><X size={19} /></button></div>
        <p>{t("workflow.description")}</p>
        <form onSubmit={(event) => void saveWorkflow(event)}>
          <label>{t("workflow.name")}<input required autoFocus maxLength={100} value={workflowForm.name} onChange={(event) => setWorkflowForm({ ...workflowForm, name: event.target.value })} placeholder={t("workflow.namePlaceholder")} /></label>
          <div className="field-title">{t("workflow.icon")}</div>
          <IconPicker icon={workflowForm.icon} onChange={(icon) => setWorkflowForm((current) => current ? { ...current, icon } : current)} onError={setError} />
          <div className="field-title">{t("workflow.sequence")}</div>
          <p className="field-hint">{t("workflow.sequenceHint")}</p>
          <div className="step-list">{workflowForm.steps.map((step, index) => {
            const automation = automations.find((item) => item.id === step.automation_id);
            return <div className="step" key={index}>
            <span className="step-number">{index + 1}</span><div className="step-content"><strong>{automation?.name ?? t("workflow.notFound")}</strong>
              <select aria-label={`${t("workflow.stepMode")} ${index + 1}`} value={step.mode} onChange={(event) => setStep(index, { mode: event.target.value === "terminal" ? "terminal" : "wait" })}>
                <option value="wait">{t("workflow.wait")}</option><option value="terminal">{t("workflow.terminal")}</option>
              </select></div>
            <div className="card-actions"><button type="button" aria-label={`${t("workflow.editStep")} ${index + 1}`} title={t("automation.edit")} disabled={!automation || busy} onClick={() => { if (automation) openAction(automation); }}><Pencil size={15} /></button><button type="button" aria-label={`${t("workflow.moveUp")} ${index + 1}`} disabled={index === 0} onClick={() => moveStep(index, -1)}><ArrowUp size={15} /></button><button type="button" aria-label={`${t("workflow.moveDown")} ${index + 1}`} disabled={index === workflowForm.steps.length - 1} onClick={() => moveStep(index, 1)}><ArrowDown size={15} /></button><button type="button" aria-label={`${t("workflow.removeStep")} ${index + 1}`} onClick={() => setWorkflowForm({ ...workflowForm, steps: workflowForm.steps.filter((_, i) => i !== index) })}><X size={15} /></button></div>
          </div>; })}</div>
          <label>{t("workflow.addAutomation")}<select value="" onChange={(event) => {
            const id = Number(event.target.value);
            if (id) setWorkflowForm({ ...workflowForm, steps: [...workflowForm.steps, { automation_id: id, mode: "wait" }] });
          }}><option value="">{automations.length ? t("workflow.selectAutomation") : t("workflow.registerFirst")}</option>{automations.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
          <div className="form-note">{t("workflow.failureHint")}</div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="modal-actions"><button type="button" className="secondary" disabled={busy} onClick={() => setWorkflowForm(null)}><X size={16} aria-hidden="true" /> {t("app.cancel")}</button><button type="submit" className="primary" disabled={busy}><Save size={16} aria-hidden="true" /> {t("workflow.save")}</button></div>
        </form>
      </div></div>;
}
