import type { Dispatch, FormEvent, SetStateAction } from "react";
import { FolderOpen, Save, X } from "lucide-react";
import { IconPicker } from "../../../shared/components/IconPicker";
import type { WorkspaceForm } from "../domain/workspace";

type Props = {
  form: WorkspaceForm;
  setForm: Dispatch<SetStateAction<WorkspaceForm | null>>;
  busy: boolean;
  error: string;
  setError: (message: string) => void;
  save: (event: FormEvent) => Promise<void>;
};

export function WorkspaceEditor({ form, setForm, busy, error, setError, save }: Props) {
  return <div className="modal-backdrop"><div className="modal" role="dialog" aria-modal="true" aria-labelledby="workspace-title">
    <div className="modal-header"><div className="heading-content"><div className="heading-icon"><FolderOpen size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">WORKSPACE</div><h2 id="workspace-title">{form.id ? "Editar workspace" : "Novo workspace"}</h2></div></div><button type="button" className="icon-button" aria-label="Fechar" disabled={busy} onClick={() => setForm(null)}><X size={19} /></button></div>
    <p>Organize suas automações e botões em um espaço próprio.</p>
    <form onSubmit={(event) => void save(event)}>
      <label>Nome do workspace<input required autoFocus maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
      <label>Descrição <span>opcional</span><textarea rows={3} maxLength={500} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
      <div className="field-title">Ícone</div>
      <IconPicker icon={form.icon} onChange={(icon) => setForm((current) => current ? { ...current, icon } : current)} onError={setError} />
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="modal-actions"><button type="button" className="secondary" disabled={busy} onClick={() => setForm(null)}><X size={16} aria-hidden="true" /> Cancelar</button><button type="submit" className="primary" disabled={busy}><Save size={16} aria-hidden="true" /> Salvar workspace</button></div>
    </form>
  </div></div>;
}
