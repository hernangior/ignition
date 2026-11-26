import { useState } from "react";
import { ArrowLeft, FolderOpen, Search } from "lucide-react";
import { ItemIcon } from "../../../shared/components/ItemIcon";
import type { Workspace } from "../domain/workspace";

type Props = {
  workspaces: Workspace[];
  activeId: number | null;
  busy: boolean;
  select: (id: number) => Promise<boolean>;
  back: () => void;
};

export function WorkspaceList({ workspaces, activeId, busy, select, back }: Props) {
  const [query, setQuery] = useState("");
  const filtered = workspaces.filter((workspace) => workspace.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <section className="workspace-page" aria-labelledby="workspace-list-title">
    <div className="section-heading"><div className="heading-content"><div className="heading-icon"><FolderOpen size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">WORKSPACES</div><h1 id="workspace-list-title">Escolher workspace</h1><p>Encontre e abra um dos seus espaços de trabalho.</p></div></div><button type="button" className="secondary" disabled={busy} onClick={back}><ArrowLeft size={16} aria-hidden="true" /> Voltar ao workspace</button></div>
    <label className="workspace-search">Buscar workspace <span><Search size={16} aria-hidden="true" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar pelo nome" /></span></label>
    <div className="workspace-options">
      {filtered.map((workspace) => <button key={workspace.id} type="button" className={`workspace-option${workspace.id === activeId ? " selected" : ""}`} disabled={busy} onClick={() => void select(workspace.id)}>
        <span className="workspace-option-icon"><ItemIcon icon={workspace.icon} /></span><span className="workspace-option-text"><strong>{workspace.name}</strong>{workspace.description && <small>{workspace.description}</small>}</span>{workspace.id === activeId && <span className="workspace-current">Atual</span>}
      </button>)}
      {!filtered.length && <p>Nenhum workspace encontrado.</p>}
    </div>
  </section>;
}
