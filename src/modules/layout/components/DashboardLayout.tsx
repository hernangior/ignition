import { useEffect, useState } from "react";
import { Activity, Boxes, ChevronRight, Info, LayoutDashboard, List, Monitor, Moon, Pencil, Plus, Sun, Terminal } from "lucide-react";
import ignitionIcon from "../../../../src-tauri/icons/128x128.png";
import { ItemIcon } from "../../../shared/components/ItemIcon";
import type { Workspace } from "../../workspace/domain/workspace";
import { AppInformationFields } from "./AppInformation";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";
import { setLocale, useLocale, useTranslation } from "../../../shared/i18n";

const appInfoExpandedQuery = "(min-width: 901px) and (min-height: 500px)";

type WorkspaceNavigationProps = {
  workspaces: Workspace[];
  activeId: number | null;
  select: (id: number) => Promise<boolean>;
  busy: boolean;
};

type SidebarProps = WorkspaceNavigationProps & { open: () => void; showAll: () => void; viewingAll: boolean; openInfo: () => void };

export function Sidebar({ workspaces, activeId, select, busy, open, showAll, viewingAll, openInfo }: SidebarProps) {
  const t = useTranslation();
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
        <div className="workspace-heading"><div className="nav-label">{t("layout.workspaces")}</div><button type="button" className="icon-button workspace-add" title={t("layout.newWorkspace")} aria-label={t("layout.newWorkspace")} disabled={busy} onClick={() => open()}><Plus size={16} /></button></div>
        <nav className="workspace-list" aria-label={t("layout.workspaces")}>
          {workspaces.map((workspace) => <div className={`workspace-row${workspace.id === activeId ? " active" : ""}`} key={workspace.id}>
            <button type="button" className="workspace-select" title={workspace.name} aria-label={t("layout.openWorkspace", { name: workspace.name })} aria-current={!viewingAll && workspace.id === activeId ? "page" : undefined} disabled={busy} onClick={() => void select(workspace.id)}><span className="workspace-icon"><ItemIcon icon={workspace.icon} /></span><span className="nav-text">{workspace.name}</span></button>
          </div>)}
        </nav>
        {workspaces.length > 1 && <button type="button" className="workspace-view-all" title={t("layout.viewAll")} aria-label={t("layout.viewAll")} aria-current={viewingAll ? "page" : undefined} onClick={showAll}><List size={17} /><span className="nav-text">{t("layout.viewAllShort")}</span></button>}
        <div className="sidebar-bottom">
          {compact ? <button type="button" className="app-info-button" aria-label={t("layout.appInformation")} title={t("layout.appInformation")} aria-haspopup="dialog" onClick={openInfo}><Info size={18} aria-hidden="true" /></button> : <details className="app-info" open={keepInfoOpen}>
            <summary title={t("layout.appInformation")} onClick={(event) => { if (keepInfoOpen) event.preventDefault(); }}><Info size={18} aria-hidden="true" /><span>{t("layout.appInformation")}</span></summary>
            <AppInformationFields />
          </details>}
          <div className="environment" title={t("layout.localEnvironment")}><div className="local-icon"><Monitor size={20} aria-hidden="true" /></div><div className="environment-text"><strong>{t("layout.localEnvironment")}</strong><small>{t("layout.workspaceSpace")}</small></div></div>
        </div>
      </aside>;
}

export function Topbar({ theme, toggleTheme, workspaces, activeId, select, busy, showWorkspaces }: WorkspaceNavigationProps & { theme: "light" | "dark"; toggleTheme: () => void; showWorkspaces: boolean }) {
  const t = useTranslation();
  const locale = useLocale();
  return <header className="topbar">
    <nav aria-label={t("layout.youAreIn")}><WorkspaceSwitcher workspaces={workspaces} activeId={activeId} select={select} busy={busy} /><ChevronRight size={14} aria-hidden="true" /><span className="breadcrumb-item breadcrumb-current"><LayoutDashboard size={16} aria-hidden="true" /><strong>{showWorkspaces ? t("layout.workspaces") : t("layout.actionDashboard")}</strong></span></nav>
    <div className="topbar-actions">
      <select className="language-select" aria-label={t("app.language")} value={locale} onChange={(event) => setLocale(event.target.value as "en-US" | "pt-BR")}>
        <option value="en-US">{t("app.languageEnglish")}</option>
        <option value="pt-BR">{t("app.languagePortuguese")}</option>
      </select>
      <div className="local-badge"><span /> {t("app.local")}</div>
      <button type="button" className="icon-button theme-toggle" aria-label={t("layout.toggleTheme")} title={theme === "dark" ? t("layout.lightTheme") : t("layout.darkTheme")} onClick={toggleTheme}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
    </div>
  </header>;
}

export function Hero({ openWorkflow, workspace, editWorkspace }: { openWorkflow: () => void; workspace: Workspace; editWorkspace: () => void }) {
  const t = useTranslation();
  return <section className="hero">
            <div className="hero-row">
              <div className="hero-intro"><div className="heading-icon hero-icon workspace-hero-icon"><ItemIcon icon={workspace.icon} /></div><div><div className="eyebrow"><span /> {t("layout.controlCenter")}</div><div className="workspace-title"><h1>{workspace.name}</h1><button type="button" className="icon-button" aria-label={t("layout.editWorkspace")} title={t("layout.edit")} onClick={editWorkspace}><Pencil size={15} /></button></div><p>{workspace.description || t("layout.defaultDescription")}</p></div></div>
              <button type="button" className="primary" onClick={() => openWorkflow()}><Plus size={17} /> {t("layout.newActionButton")}</button>
            </div>
          </section>;
}

export function Overview({ workflowCount, automationCount, activeCount }: { workflowCount: number; automationCount: number; activeCount: number }) {
  const t = useTranslation();
  return <section className="overview" aria-label={t("layout.workspaceSummary")}>
            <div className="stat-tile"><div className="overview-icon overview-workflows"><Boxes size={28} aria-hidden="true" /></div><div><strong>{workflowCount}</strong><span>{t("layout.actionButtons")}</span><p>{t("layout.actionButtonsDescription")}</p></div></div>
            <div className="stat-tile"><div className="overview-icon overview-automations"><Terminal size={28} aria-hidden="true" /></div><div><strong>{automationCount}</strong><span>{t("layout.automations")}</span><p>{t("layout.automationsDescription")}</p></div></div>
            <div className="stat-tile"><div className="overview-icon overview-active"><Activity size={28} aria-hidden="true" /></div><div><strong>{activeCount}</strong><span>{t("layout.running")}</span><p>{activeCount ? t("layout.runningDescription") : t("layout.noRunning")}</p></div></div>
          </section>;
}
