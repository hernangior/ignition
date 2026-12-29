import { Boxes, ChevronsDownUp, ChevronsUpDown, ListOrdered, Pencil, Play, Plus, RefreshCw, Rocket, Square, Terminal, Trash2 } from "lucide-react";
import type { Automation, Workflow } from "../domain/models";
import { PANEL_COMPACT_KEY } from "../domain/compactView";
import { useCompactSelection } from "../hooks/useCompactSelection";
import { isActive, type Execution } from "../../execution/domain/execution";
import type { PortConflict } from "../../ports/domain/portCleanup";
import { ItemIcon } from "../../../shared/components/ItemIcon";
import type { Confirmation } from "../../../shared/components/ConfirmDialog";
import { useTranslation } from "../../../shared/i18n";

type Props = {
  automations: Automation[];
  workflows: Workflow[];
  sortedWorkflows: Workflow[];
  executions: Execution[];
  portConflicts: PortConflict[] | null;
  portError: string;
  stoppingPort: boolean;
  openWorkflow: (workflow?: Workflow) => void;
  openAction: (automation?: Automation) => void;
  remove: (kind: "automation" | "workflow", item: Automation | Workflow) => Promise<void>;
  stopPort: (owner: { workflowId?: number; automationId?: number }, conflict: PortConflict) => Promise<void>;
  refreshPorts: () => void;
  setStopId: (id: string | null) => void;
  run: (workflow: Workflow) => Promise<void>;
  startWithPortCleanup: (owner: { workflowId?: number; automationId?: number }, ports: number[], run: () => Promise<void>) => Promise<void>;
  showOutput: () => void;
  confirm: (details: Confirmation) => Promise<boolean>;
};

export function WorkflowSection({ automations, workflows, sortedWorkflows, executions, portConflicts, portError, stoppingPort, openWorkflow, openAction, remove, stopPort, refreshPorts, setStopId, run, startWithPortCleanup, showOutput, confirm }: Props) {
  const t = useTranslation();
  const { selection, togglePanel } = useCompactSelection(PANEL_COMPACT_KEY);
  const panelCompact = selection.panel;
  return (
    <section className="section" aria-labelledby="buttons-title">
      <div className="section-heading">
        <div className="heading-content">
          <div className="heading-icon">
            <Boxes size={24} aria-hidden="true" />
          </div>
          <div>
            <div className="eyebrow muted">{t("button.panel")}</div>
            <h2 id="buttons-title">{t("button.title")} <span>{workflows.length}</span></h2>
            <p>{t("button.emptyDescription")}</p>
          </div>
        </div>
        <div className="section-actions">
          {workflows.length > 0 && (
            <button type="button" className="secondary heading-collapse" aria-pressed={panelCompact} onClick={togglePanel}>
              {panelCompact ? <ChevronsUpDown size={16} aria-hidden="true" /> : <ChevronsDownUp size={16} aria-hidden="true" />}
              {panelCompact ? t("button.expandAll") : t("button.minimizeAll")}
            </button>
          )}
          <button type="button" className="secondary heading-output" onClick={showOutput}>
            <Terminal size={16} aria-hidden="true" /> {t("button.viewOutput")}
          </button>
        </div>
      </div>

      {workflows.length === 0 && (
        <div className="empty">
          <div className="empty-icon">
            <Rocket size={24} />
          </div>
          <h3>{t("button.emptyTitle")}</h3>
          <p>{t("button.emptyDescription")}</p>
          <button type="button" className="secondary" onClick={() => openWorkflow()}>
            <Plus size={16} /> {t("button.create")}
          </button>
        </div>
      )}

      {workflows.length > 0 && (
        <div className={`cards${panelCompact ? " is-compact" : ""}`}>
          {sortedWorkflows.map((workflow) => {
            const execution = executions.find((item) => item.workflowId === workflow.id && isActive(item));
            const running = Boolean(execution);
            const workflowAutomations = automations.filter((item) =>
              workflow.steps.some((step) => step.automation_id === item.id)
            );
            const workflowPorts = [...new Set(workflowAutomations.flatMap((item) => item.ports))];
            const conflicts = (portConflicts ?? []).filter((item) => workflowPorts.includes(item.port));

            const status = running
              ? t("button.running")
              : conflicts.length
                ? t("button.occupied")
                : workflowPorts.length > 0 && portError
                  ? t("button.checkUnavailable")
                  : workflowPorts.length > 0 && portConflicts === null
                    ? t("button.checking")
                    : t("button.stopped");

            return (
              <article
                className={`card workflow-card${running ? " is-running" : ""}`}
                key={workflow.id}
              >
                <header className="card-top">
                  <div className="workflow-icon">
                    <ItemIcon icon={workflow.icon} />
                  </div>
                  <div className="card-info">
                    <h3 title={workflow.name}>{workflow.name}</h3>
                  </div>
                  <div className="card-actions">
                    <button
                      type="button"
                      aria-label={`${t("button.edit")} ${workflow.name}`}
                        title={t("button.edit")}
                      onClick={() => openWorkflow(workflow)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="delete-icon"
                      aria-label={`${t("button.delete")} ${workflow.name}`}
                      title={t("button.delete")}
                      disabled={running}
                      onClick={() => void remove("workflow", workflow)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </header>

                <div className="card-meta">
                  <p
                    className="card-description"
                    title={`${workflow.steps.length} ${workflow.steps.length === 1 ? t("button.linkedOne") : t("button.linkedMany")}`}
                  >
                    <ListOrdered size={16} aria-hidden="true" />
                    <span>
                      {workflow.steps.length}{" "}
                      {workflow.steps.length === 1
                        ? t("button.linkedOne")
                        : t("button.linkedMany")}
                    </span>
                  </p>
                </div>

                <section className="port-status" aria-label={t("button.portDiagnosis")}>
                  <div className="port-status-content">
                    {workflowPorts.length > 0 ? (
                      <>
                        <strong>{t("button.portList")} {workflowPorts.join(", ")}</strong>
                        {portError ? (
                          <p role="alert">{t("button.checkFailed")} {portError}</p>
                        ) : portConflicts === null ? (
                          <p>{t("button.checkingPorts")}</p>
                        ) : conflicts.length === 0 ? (
                          <p>{t("button.available")}</p>
                        ) : (
                          conflicts.map((conflict) => (
                            <div
                              className="port-conflict"
                              key={`${conflict.port}-${conflict.pid}`}
                            >
                              <span>
                                {conflict.addresses.join(", ")}:{conflict.port} — {conflict.name}
                                (PID {conflict.pid})
                              </span>
                              {!running && (
                                <button
                                  type="button"
                                  className="stop-button workflow-action-button"
                                  disabled={!conflict.started || stoppingPort}
                                  title={
                                    !conflict.started
                                      ? t("button.inaccessible")
                                      : t("button.stopPort")
                                  }
                                  onClick={() => void stopPort({ workflowId: workflow.id }, conflict)}
                                >
                                  <Square size={13} /> {t("button.stopProcess")}
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </>
                    ) : (
                      <>
                        <strong>{t("button.noPorts")}</strong>
                        <p>{t("button.noPortsDescription")}</p>
                        <details>
                          <summary>{t("button.configurePorts")}</summary>
                          {workflowAutomations.map((automation) => (
                            <button
                              key={automation.id}
                              type="button"
                              className="port-refresh configure-port"
                              onClick={() => openAction(automation)}
                            >
                              {automation.name}
                            </button>
                          ))}
                        </details>
                      </>
                    )}
                  </div>
                  {workflowPorts.length > 0 && (
                    <button
                      type="button"
                      className="port-refresh workflow-secondary-button"
                      onClick={() => refreshPorts()}
                    >
                      <RefreshCw size={13} aria-hidden="true" /> {t("button.checkAgain")}
                    </button>
                  )}
                </section>

                <footer className="card-footer">
                  <span
                    className={`status-chip workflow-status${running ? " running" : conflicts.length ? " conflict" : ""}`}
                    title={status}
                    aria-label={status}
                  >
                    <span className={running ? "running-dot" : "status-dot"} />
                    <span>{status}</span>
                  </span>
                  {execution ? (
                    <button
                      type="button"
                      className="stop-button workflow-action-button"
                      disabled={execution.status === "starting" || execution.status === "stopping"}
                      onClick={() => setStopId(execution.id)}
                    >
                      <Square size={13} fill="currentColor" /> {t("button.stop")}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="primary small workflow-action-button"
                      disabled={
                        stoppingPort || (workflowPorts.length > 0 && portConflicts === null)
                      }
                      onClick={async () => {
                        if (workflowPorts.length && conflicts.length)
                          void startWithPortCleanup({ workflowId: workflow.id }, workflowPorts, () => run(workflow));
                        else if (
                          workflowPorts.length ||
                          await confirm({ eyebrow: t("app.port"), title: t("button.noPortsConfirmTitle"), description: t("button.noPortsConfirmDescription"), confirmLabel: t("button.execute"), icon: Play })
                        )
                          void run(workflow);
                      }}
                    >
                      <Play size={13} fill="currentColor" />
                      <span>{conflicts.length ? t("button.stopAndStart") : t("button.execute")}</span>
                    </button>
                  )}
                </footer>
              </article>
            );
          })}
          <button type="button" className="new-card" onClick={() => openWorkflow()}>
            <span>
              <Plus size={20} />
            </span>
            {t("layout.newActionButton")}
          </button>
        </div>
      )}
    </section>
  );
}
