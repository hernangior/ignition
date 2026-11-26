import type { ChangeEvent, Dispatch, FormEvent, SetStateAction } from "react";
import { ArrowDown, ArrowUp, Boxes, Save, Terminal, X } from "lucide-react";
import type { Automation, Step } from "./ordering";
import { icons, WorkflowIcon } from "./WorkflowIcon";

export type ActionForm = { id: number | null; name: string; command: string; directory: string; ports: string };
export type WorkflowForm = { id: number | null; name: string; icon: string; steps: Step[] };

type ActionEditorProps = {
  actionForm: ActionForm;
  setActionForm: Dispatch<SetStateAction<ActionForm | null>>;
  busy: boolean;
  error: string;
  saveAction: (event: FormEvent) => Promise<void>;
};

export function ActionEditor({ actionForm, setActionForm, busy, error, saveAction }: ActionEditorProps) {
  return <div className="modal-backdrop"><div className="modal" role="dialog" aria-modal="true" aria-labelledby="action-title">
        <div className="modal-header"><div className="heading-content"><div className="heading-icon"><Terminal size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">BIBLIOTECA</div><h2 id="action-title">{actionForm.id ? "Editar automação" : "Nova automação"}</h2></div></div><button className="icon-button" aria-label="Fechar" disabled={busy} onClick={() => setActionForm(null)}><X size={19} /></button></div>
        <p>Crie uma etapa reutilizável com um comando PowerShell.</p>
        <form onSubmit={(event) => void saveAction(event)}>
          <label>Nome<input required autoFocus maxLength={100} value={actionForm.name} onChange={(event) => setActionForm({ ...actionForm, name: event.target.value })} placeholder="Ex.: Abrir projeto no VS Code" /></label>
          <label>Comando PowerShell<textarea required rows={3} value={actionForm.command} onChange={(event) => setActionForm({ ...actionForm, command: event.target.value })} placeholder="Ex.: code ." /></label>
          <label>Diretório de trabalho <span>opcional</span><input value={actionForm.directory} onChange={(event) => setActionForm({ ...actionForm, directory: event.target.value })} placeholder={"Ex.: C:\\projetos\\meu-sistema"} /></label>
          <label>Portas TCP <span>opcional, separadas por vírgula</span><input value={actionForm.ports} onChange={(event) => setActionForm({ ...actionForm, ports: event.target.value })} placeholder="Ex.: 8787, 3000" inputMode="text" /></label>
          <p className="field-hint">Informe as portas usadas pelo servidor para verificar conflitos antes de executar.</p>
          <div className="form-note">Execute apenas comandos de sua confiança. Alterações nesta automação afetam todos os botões que a utilizam.</div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="modal-actions"><button type="button" className="secondary" disabled={busy} onClick={() => setActionForm(null)}><X size={16} aria-hidden="true" /> Cancelar</button><button type="submit" className="primary" disabled={busy}><Save size={16} aria-hidden="true" /> Salvar automação</button></div>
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
  chooseImage: (event: ChangeEvent<HTMLInputElement>) => void;
  setStep: (index: number, patch: Partial<Step>) => void;
  moveStep: (index: number, delta: number) => void;
};

export function WorkflowEditor({ workflowForm, setWorkflowForm, automations, busy, error, saveWorkflow, chooseImage, setStep, moveStep }: WorkflowEditorProps) {
  return <div className="modal-backdrop"><div className="modal workflow-modal" role="dialog" aria-modal="true" aria-labelledby="workflow-title">
        <div className="modal-header"><div className="heading-content"><div className="heading-icon"><Boxes size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">BOTÃO DE AÇÃO</div><h2 id="workflow-title">{workflowForm.id ? "Editar botão" : "Novo botão de ação"}</h2></div></div><button className="icon-button" aria-label="Fechar" disabled={busy} onClick={() => setWorkflowForm(null)}><X size={19} /></button></div>
        <p>Escolha um ícone e monte a sequência na ordem desejada.</p>
        <form onSubmit={(event) => void saveWorkflow(event)}>
          <label>Nome do botão<input required autoFocus maxLength={100} value={workflowForm.name} onChange={(event) => setWorkflowForm({ ...workflowForm, name: event.target.value })} placeholder="Ex.: Iniciar meu projeto" /></label>
          <div className="field-title">Ícone</div>
          <div className="icon-picker">{icons.map(({ name, label, Icon }) => <button key={name} type="button" aria-label={label} title={label} aria-pressed={workflowForm.icon === name} className={workflowForm.icon === name ? "picked" : ""} onClick={() => setWorkflowForm({ ...workflowForm, icon: name })}><Icon size={19} /></button>)}
            {workflowForm.icon.startsWith("data:") && <div className="chosen-image"><WorkflowIcon icon={workflowForm.icon} /></div>}
            <label className="upload-button">Usar imagem<input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseImage} /></label>
          </div>
          <div className="field-title">Sequência de automações</div>
          <p className="field-hint">Etapas em ordem. Em segundo plano, o fluxo continua sem aguardar e a saída permanece neste painel, sem abrir outra janela.</p>
          <div className="step-list">{workflowForm.steps.map((step, index) => <div className="step" key={index}>
            <span className="step-number">{index + 1}</span><div className="step-content"><strong>{automations.find((item) => item.id === step.automation_id)?.name ?? "Automação não encontrada"}</strong>
              <select aria-label={`Modo da etapa ${index + 1}`} value={step.mode} onChange={(event) => setStep(index, { mode: event.target.value === "terminal" ? "terminal" : "wait" })}>
                <option value="wait">Aguardar conclusão</option><option value="terminal">Executar em segundo plano e continuar</option>
              </select></div>
            <div className="card-actions"><button type="button" aria-label={`Subir etapa ${index + 1}`} disabled={index === 0} onClick={() => moveStep(index, -1)}><ArrowUp size={15} /></button><button type="button" aria-label={`Descer etapa ${index + 1}`} disabled={index === workflowForm.steps.length - 1} onClick={() => moveStep(index, 1)}><ArrowDown size={15} /></button><button type="button" aria-label={`Remover etapa ${index + 1}`} onClick={() => setWorkflowForm({ ...workflowForm, steps: workflowForm.steps.filter((_, i) => i !== index) })}><X size={15} /></button></div>
          </div>)}</div>
          <label>Adicionar automação<select value="" onChange={(event) => {
            const id = Number(event.target.value);
            if (id) setWorkflowForm({ ...workflowForm, steps: [...workflowForm.steps, { automation_id: id, mode: "wait" }] });
          }}><option value="">{automations.length ? "Selecione uma automação..." : "Cadastre uma automação primeiro"}</option>{automations.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
          <div className="form-note">Uma etapa que aguarda e falha interrompe a sequência. Terminais abertos continuam independentes.</div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="modal-actions"><button type="button" className="secondary" disabled={busy} onClick={() => setWorkflowForm(null)}><X size={16} aria-hidden="true" /> Cancelar</button><button type="submit" className="primary" disabled={busy}><Save size={16} aria-hidden="true" /> Salvar botão</button></div>
        </form>
      </div></div>;
}
