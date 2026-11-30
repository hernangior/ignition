import { useState } from "react";
import { ArrowLeft, FolderOpen, Search } from "lucide-react";
import { ItemIcon } from "../../../shared/components/ItemIcon";
import type { Workspace } from "../domain/workspace";
import { useTranslation } from "../../../shared/i18n";

type Props = {
  workspaces: Workspace[];
  activeId: number | null;
  busy: boolean;
  select: (id: number) => Promise<boolean>;
  back: () => void;
};

export function WorkspaceList({ workspaces, activeId, busy, select, back }: Props) {
  const t = useTranslation();
  const [query, setQuery] = useState("");
  const filtered = workspaces.filter((workspace) => workspace.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <section className="workspace-page" aria-labelledby="workspace-list-title">
    <div className="section-heading"><div className="heading-content"><div className="heading-icon"><FolderOpen size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">WORKSPACES</div><h1 id="workspace-list-title">{t("workspace.choose")}</h1><p>{t("workspace.description")}</p></div></div><button type="button" className="secondary" disabled={busy} onClick={back}><ArrowLeft size={16} aria-hidden="true" /> {t("workspace.back")}</button></div>
    <label className="workspace-search">{t("workspace.search")} <span><Search size={16} aria-hidden="true" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("workspace.searchPlaceholder")} /></span></label>
    <div className="workspace-options">
      {filtered.map((workspace) => <button key={workspace.id} type="button" className={`workspace-option${workspace.id === activeId ? " selected" : ""}`} disabled={busy} onClick={() => void select(workspace.id)}>
        <span className="workspace-option-icon"><ItemIcon icon={workspace.icon} /></span><span className="workspace-option-text"><strong>{workspace.name}</strong>{workspace.description && <small>{workspace.description}</small>}</span>{workspace.id === activeId && <span className="workspace-current">{t("app.current")}</span>}
      </button>)}
      {!filtered.length && <p>{t("workspace.none")}</p>}
    </div>
  </section>;
}
