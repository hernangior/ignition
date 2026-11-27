import { Boxes, ListOrdered, Pencil, Play, Plus, RefreshCw, Rocket, Square, Terminal, Trash2 } from "lucide-react";
import type { Automation, Workflow } from "../domain/models";
import { isActive, type Execution } from "../../execution/domain/execution";
import type { PortConflict } from "../../ports/domain/portCleanup";
import { ItemIcon } from "../../../shared/components/ItemIcon";
import type { Confirmation } from "../../../shared/components/ConfirmDialog";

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
  stopPort: (workflow: Workflow, conflict: PortConflict) => Promise<void>;
  refreshPorts: () => void;
  setStopId: (id: string | null) => void;
  run: (workflow: Workflow) => Promise<void>;
  startWithPortCleanup: (workflow: Workflow, ports: number[], run: (workflow: Workflow) => Promise<void>) => Promise<void>;
  showOutput: () => void;
  confirm: (details: Confirmation) => Promise<boolean>;
};

export function WorkflowSection({ automations, workflows, sortedWorkflows, executions, portConflicts, portError, stoppingPort, openWorkflow, openAction, remove, stopPort, refreshPorts, setStopId, run, startWithPortCleanup, showOutput, confirm }: Props) {
  return (
    <section className="section" aria-labelledby="buttons-title">
      <div className="section-heading">
        <div className="heading-content">
          <div className="heading-icon">
            <Boxes size={24} aria-hidden="true" />
          </div>
          <div>
            <div className="eyebrow muted">PAINEL</div>
            <h2 id="buttons-title">Seus botões <span>{workflows.length}</span></h2>
            <p>Inicie uma sequência com um clique.</p>
          </div>
        </div>
        <button type="button" className="secondary" onClick={showOutput}>
          <Terminal size={16} aria-hidden="true" /> Ver saídas
        </button>
      </div>

      {workflows.length === 0 && (
        <div className="empty">
          <div className="empty-icon">
            <Rocket size={24} />
          </div>
          <h3>Crie seu primeiro botão</h3>
          <p>Cadastre automações na biblioteca abaixo e reúna quantas quiser em um botão de ação.</p>
          <button type="button" className="secondary" onClick={() => openWorkflow()}>
            <Plus size={16} /> Criar botão
          </button>
        </div>
      )}

      {workflows.length > 0 && (
        <div className="cards">
          {sortedWorkflows.map((workflow) => {
            const execution = executions.find((item) => item.workflowId === workflow.id && isActive(item));
            const running = Boolean(execution);
            const workflowAutomations = automations.filter((item) =>
              workflow.steps.some((step) => step.automation_id === item.id)
            );
            const workflowPorts = [...new Set(workflowAutomations.flatMap((item) => item.ports))];
            const conflicts = (portConflicts ?? []).filter((item) => workflowPorts.includes(item.port));

            const status = running
              ? "Em execução"
              : conflicts.length
                ? "Porta ocupada"
                : workflowPorts.length > 0 && portError
                  ? "Verificação indisponível"
                  : workflowPorts.length > 0 && portConflicts === null
                    ? "Verificando"
                    : "Parado";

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
                      aria-label={`Editar ${workflow.name}`}
                      title="Editar"
                      onClick={() => openWorkflow(workflow)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="delete-icon"
                      aria-label={`Excluir ${workflow.name}`}
                      title="Excluir"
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
                    title={`${workflow.steps.length} ${workflow.steps.length === 1 ? "automação vinculada" : "automações vinculadas"}`}
                  >
                    <ListOrdered size={16} aria-hidden="true" />
                    <span>
                      {workflow.steps.length}{" "}
                      {workflow.steps.length === 1
                        ? "automação vinculada"
                        : "automações vinculadas"}
                    </span>
                  </p>
                </div>

                <section className="port-status" aria-label="Diagnóstico de portas">
                  <div className="port-status-content">
                    {workflowPorts.length > 0 ? (
                      <>
                        <strong>Portas TCP: {workflowPorts.join(", ")}</strong>
                        {portError ? (
                          <p role="alert">Não foi possível verificar: {portError}</p>
                        ) : portConflicts === null ? (
                          <p>Verificando portas...</p>
                        ) : conflicts.length === 0 ? (
                          <p>Portas disponíveis na última verificação.</p>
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
                                      ? "Processo inacessível"
                                      : "Encerrar processo que usa esta porta"
                                  }
                                  onClick={() => void stopPort(workflow, conflict)}
                                >
                                  <Square size={13} /> Encerrar processo
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </>
                    ) : (
                      <>
                        <strong>Portas não configuradas</strong>
                        <p>
                          O Ignition não pode verificar conflitos antes de iniciar. Configure as
                          portas na automação que inicia o servidor.
                        </p>
                        <details>
                          <summary>Configurar portas</summary>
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
                      <RefreshCw size={13} aria-hidden="true" /> Verificar novamente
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
                      <Square size={13} fill="currentColor" /> Parar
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
                          void startWithPortCleanup(workflow, workflowPorts, run);
                        else if (
                          workflowPorts.length ||
                          await confirm({ eyebrow: "PORTAS", title: "Iniciar sem verificar portas?", description: "Este botão não tem portas TCP configuradas. Não é possível verificar se já existe um servidor em execução.", confirmLabel: "Iniciar", icon: Play })
                        )
                          void run(workflow);
                      }}
                    >
                      <Play size={13} fill="currentColor" />
                      <span>{conflicts.length ? "Encerrar e iniciar" : "Executar"}</span>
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
            Novo botão de ação
          </button>
        </div>
      )}
    </section>
  );
}
