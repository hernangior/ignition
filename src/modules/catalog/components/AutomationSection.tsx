import { ChevronDown, ChevronUp, ChevronsDownUp, ChevronsUpDown, Folder, Link2, Pencil, Play, Plus, Square, Terminal, Trash2 } from "lucide-react";
import type { ReactNode, Ref } from "react";
import type { Automation, Workflow } from "../domain/models";
import { LIBRARY_COMPACT_KEY, UNLINKED_GROUP_KEY, workflowGroupKey } from "../domain/compactView";
import { groupAutomations } from "../domain/ordering";
import { useCompactSelection } from "../hooks/useCompactSelection";
import { ItemIcon } from "../../../shared/components/ItemIcon";
import { AutomationOutputs } from "../../execution/components/AutomationOutputs";
import { isActive, type Execution } from "../../execution/domain/execution";
import type { LogStore } from "../../execution/domain/logStore";
import type { PortConflict } from "../../ports/domain/portCleanup";
import type { Confirmation } from "../../../shared/components/ConfirmDialog";
import { useTranslation } from "../../../shared/i18n";

type Props = {
  automations: Automation[];
  sortedWorkflows: Workflow[];
  activeAutomationIds: Set<number>;
  executions: Execution[];
  logStore: LogStore;
  copyLog: (execution: Execution, automationId: number) => Promise<void>;
  clearOutput: (execution: Execution, automationId: number) => void;
  closeOutput: (execution: Execution, automationId: number) => void;
  sectionRef: Ref<HTMLElement>;
  openAction: (automation?: Automation) => void;
  remove: (kind: "automation" | "workflow", item: Automation | Workflow) => Promise<void>;
  portConflicts: PortConflict[] | null;
  stoppingPort: boolean;
  setStopId: (id: string | null) => void;
  runAutomation: (automation: Automation) => Promise<void>;
  startWithPortCleanup: (owner: { workflowId?: number; automationId?: number }, ports: number[], run: () => Promise<void>) => Promise<void>;
  confirm: (details: Confirmation) => Promise<boolean>;
};

function AutomationGroup({ groupKey, title, icon, active, compact, onToggle, children }: {
  groupKey: string;
  title: string;
  icon?: string;
  active: boolean;
  compact: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const t = useTranslation();
  const listId = `automation-group-${groupKey.replace(/:/g, "-")}`;
  const label = compact ? t("automation.expandGroup") : t("automation.minimizeGroup");
  return (
    <div className={`automation-group${active ? " is-running" : ""}${compact ? " is-compact" : ""}`}>
      <div className="automation-group-heading">
        <div className="automation-group-identity">
          {icon && <div className="workflow-icon" aria-hidden="true"><ItemIcon icon={icon} /></div>}
          <h3>{title}</h3>
        </div>
        <div className="automation-status">
          {active && <span className="running-badge"><span className="running-dot" /> {t("automation.running")}</span>}
        </div>
        <button
          type="button"
          className="icon-button"
          aria-expanded={!compact}
          aria-controls={listId}
          title={label}
          aria-label={`${label} ${title}`}
          onClick={onToggle}
        >
          {compact ? <ChevronDown size={15} aria-hidden="true" /> : <ChevronUp size={15} aria-hidden="true" />}
        </button>
      </div>
      <ul id={listId} className="automation-list" hidden={compact}>{children}</ul>
    </div>
  );
}

export function AutomationSection({ automations, sortedWorkflows, activeAutomationIds, executions, logStore, copyLog, clearOutput, closeOutput, sectionRef, openAction, remove, portConflicts, stoppingPort, setStopId, runAutomation, startWithPortCleanup, confirm }: Props) {
  const t = useTranslation();
  const { selection, toggleGroup, toggleAutomation, toggleLibrary } = useCompactSelection(LIBRARY_COMPACT_KEY);
  const libraryCompact = selection.library;
  const groupedAutomations = groupAutomations(automations, sortedWorkflows, activeAutomationIds);
  const unlinkedActive = groupedAutomations.unlinked.some((automation) => activeAutomationIds.has(automation.id));

  function automationRow(automation: Automation) {
    const running = activeAutomationIds.has(automation.id);
    const compact = libraryCompact || selection.automations.includes(automation.id);
    const direct = executions.find((execution) => execution.automationId === automation.id && execution.workflowId === null && isActive(execution));
    const conflicts = (portConflicts ?? []).filter((item) => automation.ports.includes(item.port));
    const checking = automation.ports.length > 0 && portConflicts === null;
    const linked = sortedWorkflows.filter((workflow) => workflow.steps.some((step) => step.automation_id === automation.id));
    const compactLabel = compact ? t("automation.expand") : t("automation.minimize");
    return (
      <li className={`automation-row${running ? " is-running" : ""}${compact ? " is-compact" : ""}`} key={automation.id}>
        <div className="automation-identity">
          <div className="card-icon automation-icon"><ItemIcon icon={automation.icon} /></div>
          <div className="automation-info">
            <div className="automation-title">
              <strong>{automation.name}</strong>
            </div>
          </div>
        </div>
        <div className="automation-status">
          {running && <span className="running-badge"><span className="running-dot" /> {t("automation.running")}</span>}
        </div>
        <div className="automation-controls">
          {direct ? (
            <button type="button" className="stop-button automation-run" disabled={direct.status === "starting" || direct.status === "stopping"} aria-label={`${t("button.stop")} ${automation.name}`} onClick={() => setStopId(direct.id)}>
              <Square size={13} fill="currentColor" aria-hidden="true" /> {t("button.stop")}
            </button>
          ) : (
            <button
              type="button"
              className="primary small automation-run"
              disabled={running || stoppingPort || checking}
              title={running ? t("automation.alreadyRunning") : conflicts.length ? t("button.stopAndStart") : t("button.execute")}
              aria-label={`${conflicts.length ? t("button.stopAndStart") : t("button.execute")} ${automation.name}`}
              onClick={async () => {
                if (automation.ports.length && conflicts.length) void startWithPortCleanup({ automationId: automation.id }, automation.ports, () => runAutomation(automation));
                else if (automation.ports.length || await confirm({ eyebrow: t("app.port"), title: t("button.noPortsConfirmTitle"), description: t("button.noPortsConfirmDescription"), confirmLabel: t("button.execute"), icon: Play })) void runAutomation(automation);
              }}
            >
              <Play size={13} fill="currentColor" aria-hidden="true" /> {conflicts.length ? t("button.stopAndStart") : t("button.execute")}
            </button>
          )}
          <div className="card-actions">
            <button type="button" className="automation-toggle" aria-expanded={!compact} title={compactLabel} aria-label={`${compactLabel} ${automation.name}`} onClick={() => { if (libraryCompact) toggleLibrary(); else toggleAutomation(automation.id); }}>
              <ChevronDown size={15} aria-hidden="true" />
            </button>
            <button type="button" title={t("automation.editLabel")} aria-label={`${t("automation.edit")} ${automation.name}`} onClick={() => openAction(automation)}><Pencil size={15} /></button>
            <button type="button" className="delete-icon" title={t("automation.deleteLabel")} aria-label={`${t("automation.deleteLabel")} ${automation.name}`} onClick={() => void remove("automation", automation)}><Trash2 size={15} /></button>
          </div>
        </div>
        <div className="automation-details">
          <code>{automation.command}</code>
          <div className="automation-meta">
            <small><Folder size={13} /> {automation.directory || t("automation.defaultDirectory")}</small>
            {linked.map((workflow) => <span className="link-chip" key={workflow.id}><Link2 size={12} /> {workflow.name}</span>)}
          </div>
        </div>
        <AutomationOutputs automation={automation} executions={executions} store={logStore} copyLog={copyLog} clearOutput={clearOutput} closeOutput={closeOutput} />
      </li>
    );
  }

  function unlinkedGroup() {
    return (
      <AutomationGroup
        groupKey={UNLINKED_GROUP_KEY}
        title={t("automation.unlinked")}
        active={unlinkedActive}
        compact={selection.groups.includes(UNLINKED_GROUP_KEY)}
        onToggle={() => toggleGroup(UNLINKED_GROUP_KEY)}
      >
        {groupedAutomations.unlinked.map(automationRow)}
      </AutomationGroup>
    );
  }

  return (
    <section ref={sectionRef} className="section" aria-labelledby="automations-title">
      <div className="section-heading split-heading">
        <div className="heading-content">
          <div className="heading-icon"><Terminal size={24} aria-hidden="true" /></div>
          <div>
            <div className="eyebrow muted">{t("automation.library")}</div>
            <h2 id="automations-title">{t("automation.libraryTitle")} <span>{automations.length}</span></h2>
            <p>{t("automation.libraryDescription")}</p>
          </div>
        </div>
        <div className="section-actions">
          {automations.length > 0 && (
            <button type="button" className="secondary heading-collapse" aria-pressed={libraryCompact} onClick={toggleLibrary}>
              {libraryCompact ? <ChevronsUpDown size={16} aria-hidden="true" /> : <ChevronsDownUp size={16} aria-hidden="true" />}
              {libraryCompact ? t("automation.expandAll") : t("automation.minimizeAll")}
            </button>
          )}
          <button type="button" className="primary" onClick={() => openAction()}><Plus size={16} aria-hidden="true" /> {t("automation.newButton")}</button>
        </div>
      </div>
      {automations.length === 0 ? <div className="library-empty">{t("automation.none")}</div> : (
        <div className={`automation-groups${libraryCompact ? " is-compact" : ""}`}>
          {unlinkedActive && unlinkedGroup()}
          {groupedAutomations.groups.map(({ workflow, automations: items, active }) => (
            <AutomationGroup
              key={workflow.id}
              groupKey={workflowGroupKey(workflow.id)}
              title={workflow.name}
              icon={workflow.icon}
              active={active}
              compact={selection.groups.includes(workflowGroupKey(workflow.id))}
              onToggle={() => toggleGroup(workflowGroupKey(workflow.id))}
            >
              {items.map(automationRow)}
            </AutomationGroup>
          ))}
          {!unlinkedActive && groupedAutomations.unlinked.length > 0 && unlinkedGroup()}
        </div>
      )}
    </section>
  );
}
