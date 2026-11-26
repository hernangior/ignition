import { useEffect, useState } from "react";
import { Activity, Boxes, ChevronRight, FolderOpen, Info, LayoutDashboard, List, Monitor, Moon, Pencil, Plus, Sun, Terminal } from "lucide-react";
import ignitionIcon from "../../../../src-tauri/icons/128x128.png";
import { ItemIcon } from "../../../shared/components/ItemIcon";
import type { Workspace } from "../../workspace/domain/workspace";
import { AppInformationFields } from "./AppInformation";

const appInfoExpandedQuery = "(min-width: 901px) and (min-height: 500px)";

type WorkspaceNavigationProps = {
  workspaces: Workspace[];
  activeId: number | null;
  select: (id: number) => Promise<boolean>;
  busy: boolean;
};

type SidebarProps = WorkspaceNavigationProps & { open: () => void; showAll: () => void; viewingAll: boolean; openInfo: () => void };

export function Sidebar({ workspaces, activeId, select, busy, open, showAll, viewingAll, openInfo }: SidebarProps) {
  const [keepInfoOpen, setKeepInfoOpen] = useState(() => window.matchMedia(appInfoExpandedQuery).matches);
  const [compact, setCompact] = useState(() => window.matchMedia("(max-width: 900px)").matches);
  useEffect(() => {
    const media = window.matchMedia(appInfoExpandedQuery);
    const compactMedia = window.matchMedia("(max-width: 900px)");
    const update = () => setKeepInfoOpen(media.matches);
    const updateCompact = () => setCompact(compactMedia.matches);
    update();
    updateCompact();
    media.addEventListener("change", update);
    compactMedia.addEventListener("change", updateCompact);
    return () => { media.removeEventListener("change", update); compactMedia.removeEventListener("change", updateCompact); };
  }, []);

  return <aside className="sidebar">
        <div className="brand"><img className="brand-mark" src={ignitionIcon} alt="" /><div className="brand-text"><strong>ignition</strong><span>WORKSPACE CONTROL</span></div></div>
        <div className="workspace-heading"><div className="nav-label">WORKSPACES</div><button type="button" className="icon-button workspace-add" title="Novo workspace" aria-label="Novo workspace" disabled={busy} onClick={() => open()}><Plus size={16} /></button></div>
        <nav className="workspace-list" aria-label="Workspaces">
          {workspaces.map((workspace) => <div className={`workspace-row${workspace.id === activeId ? " active" : ""}`} key={workspace.id}>
            <button type="button" className="workspace-select" title={workspace.name} aria-label={`Abrir workspace ${workspace.name}`} aria-current={!viewingAll && workspace.id === activeId ? "page" : undefined} disabled={busy} onClick={() => void select(workspace.id)}><span className="workspace-icon"><ItemIcon icon={workspace.icon} /></span><span className="nav-text">{workspace.name}</span></button>
          </div>)}
        </nav>
        {workspaces.length > 1 && <button type="button" className="workspace-view-all" title="Ver todos os workspaces" aria-label="Ver todos os workspaces" aria-current={viewingAll ? "page" : undefined} onClick={showAll}><List size={17} /><span className="nav-text">Ver todos</span></button>}
        <div className="sidebar-bottom">
          {compact ? <button type="button" className="app-info-button" aria-label="Informações do aplicativo" title="Informações do aplicativo" aria-haspopup="dialog" onClick={openInfo}><Info size={18} aria-hidden="true" /></button> : <details className="app-info" open={keepInfoOpen}>
            <summary title="Informações do aplicativo" onClick={(event) => { if (keepInfoOpen) event.preventDefault(); }}><Info size={18} aria-hidden="true" /><span>Informações do aplicativo</span></summary>
            <AppInformationFields />
          </details>}
          <div className="environment" title="Ambiente local"><div className="local-icon"><Monitor size={20} aria-hidden="true" /></div><div className="environment-text"><strong>Ambiente local</strong><small>Seu espaço de trabalho</small></div></div>
        </div>
      </aside>;
}

export function Topbar({ theme, toggleTheme, workspaces, activeId, select, busy, showWorkspaces }: WorkspaceNavigationProps & { theme: "light" | "dark"; toggleTheme: () => void; showWorkspaces: boolean }) {
  return <header className="topbar"><nav aria-label="Você está em"><span className="breadcrumb-item"><FolderOpen size={16} aria-hidden="true" /><select className="workspace-breadcrumb" aria-label="Selecionar workspace" value={activeId ?? ""} disabled={busy || activeId === null} onChange={(event) => void select(Number(event.target.value))}>{activeId === null && <option value="">Carregando...</option>}{workspaces.map((workspace) => <option key={workspace.id} value={workspace.id}>{workspace.name}</option>)}</select></span><ChevronRight size={14} aria-hidden="true" /><span className="breadcrumb-item breadcrumb-current"><LayoutDashboard size={16} aria-hidden="true" /><strong>{showWorkspaces ? "Workspaces" : "Painel de ações"}</strong></span></nav><div className="topbar-actions"><div className="local-badge"><span /> LOCAL</div><button type="button" className="icon-button theme-toggle" aria-label="Alternar tema" title={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"} onClick={toggleTheme}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button></div></header>;
}

export function Hero({ openWorkflow, workspace, editWorkspace }: { openWorkflow: () => void; workspace: Workspace; editWorkspace: () => void }) {
  return <section className="hero">
            <div className="hero-row">
              <div className="hero-intro"><div className="heading-icon hero-icon workspace-hero-icon"><ItemIcon icon={workspace.icon} /></div><div><div className="eyebrow"><span /> SEU CENTRO DE CONTROLE</div><div className="workspace-title"><h1>{workspace.name}</h1><button type="button" className="icon-button" aria-label="Editar workspace atual" title="Editar workspace" onClick={editWorkspace}><Pencil size={15} /></button></div><p>{workspace.description || "Um clique para executar as etapas do seu ambiente de trabalho."}</p></div></div>
              <button type="button" className="primary" onClick={() => openWorkflow()}><Plus size={17} /> Novo botão de ação</button>
            </div>
          </section>;
}

export function Overview({ workflowCount, automationCount, activeCount }: { workflowCount: number; automationCount: number; activeCount: number }) {
  return <section className="overview" aria-label="Resumo do workspace">
            <div className="stat-tile"><div className="overview-icon overview-workflows"><Boxes size={28} aria-hidden="true" /></div><div><strong>{workflowCount}</strong><span>Botões de ação</span><p>Combine automações reutilizáveis em sequências.</p></div></div>
            <div className="stat-tile"><div className="overview-icon overview-automations"><Terminal size={28} aria-hidden="true" /></div><div><strong>{automationCount}</strong><span>Automações</span><p>Cadastre uma vez, reutilize em vários botões.</p></div></div>
            <div className="stat-tile"><div className="overview-icon overview-active"><Activity size={28} aria-hidden="true" /></div><div><strong>{activeCount}</strong><span>Em execução</span><p>{activeCount ? "Processos ativos agora." : "Nenhum processo ativo."}</p></div></div>
          </section>;
}
