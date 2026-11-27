import { Folder, Link2, Pencil, Plus, Terminal, Trash2 } from "lucide-react";
import type { Automation, Workflow } from "../domain/models";
import { groupAutomations } from "../domain/ordering";
import { ItemIcon } from "../../../shared/components/ItemIcon";
import { AutomationOutputs } from "../../execution/components/AutomationOutputs";
import type { Execution } from "../../execution/domain/execution";
import type { LogStore } from "../../execution/domain/logStore";
import type { Ref } from "react";

type Props = {
  automations: Automation[];
  sortedWorkflows: Workflow[];
  activeAutomationIds: Set<number>;
  executions: Execution[];
  logStore: LogStore;
  copyLog: (execution: Execution, automationId: number) => Promise<void>;
  clearOutput: (execution: Execution, automationId: number) => void;
  sectionRef: Ref<HTMLElement>;
  openAction: (automation?: Automation) => void;
  remove: (kind: "automation" | "workflow", item: Automation | Workflow) => Promise<void>;
};

export function AutomationSection({ automations, sortedWorkflows, activeAutomationIds, executions, logStore, copyLog, clearOutput, sectionRef, openAction, remove }: Props) {
  const groupedAutomations = groupAutomations(automations, sortedWorkflows, activeAutomationIds);
  const unlinkedActive = groupedAutomations.unlinked.some((automation) => activeAutomationIds.has(automation.id));
  function automationRow(automation: Automation) {
    const running = activeAutomationIds.has(automation.id);
    const linked = sortedWorkflows.filter((workflow) => workflow.steps.some((step) => step.automation_id === automation.id));
    return <li className={`automation-row${running ? " is-running" : ""}`} key={automation.id}>
      <div className="card-icon automation-icon"><ItemIcon icon={automation.icon} /></div><div className="automation-info"><div className="automation-title"><strong>{automation.name}</strong>{running && <span className="running-badge"><span className="running-dot" /> Em execução</span>}</div><code>{automation.command}</code><small><Folder size={13} /> {automation.directory || "Diretório padrão"}</small></div>
      <div className="automation-meta">{linked.map((workflow) => <span className="link-chip" key={workflow.id}><Link2 size={12} /> {workflow.name}</span>)}</div>
      <div className="card-actions"><button type="button" title="Editar" aria-label={`Editar automação ${automation.name}`} onClick={() => openAction(automation)}><Pencil size={15} /></button><button type="button" className="delete-icon" title="Excluir" aria-label={`Excluir automação ${automation.name}`} onClick={() => void remove("automation", automation)}><Trash2 size={15} /></button></div>
      <AutomationOutputs automation={automation} executions={executions} store={logStore} copyLog={copyLog} clearOutput={clearOutput} />
    </li>;
  }

  function unlinkedGroup() {
    return <div className={`automation-group${unlinkedActive ? " is-running" : ""}`}><h3>Sem botão vinculado {unlinkedActive && <span className="running-badge"><span className="running-dot" /> Em execução</span>}</h3><ul className="automation-list">{groupedAutomations.unlinked.map(automationRow)}</ul></div>;
  }
  return <section ref={sectionRef} className="section" aria-labelledby="automations-title">
            <div className="section-heading split-heading"><div className="heading-content"><div className="heading-icon"><Terminal size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">BIBLIOTECA</div><h2 id="automations-title">Automações <span>{automations.length}</span></h2><p>Cadastre comandos uma vez e reutilize em vários botões.</p></div></div><button type="button" className="secondary" onClick={() => openAction()}><Plus size={16} /> Nova automação</button></div>
            {automations.length === 0 ? <div className="library-empty">Nenhuma automação cadastrada. Comece criando um comando.</div> :
              <div className="automation-groups">
                {unlinkedActive && unlinkedGroup()}
                {groupedAutomations.groups.map(({ workflow, automations: items, active }) => <div className={`automation-group${active ? " is-running" : ""}`} key={workflow.id}><h3>{workflow.name} {active && <span className="running-badge"><span className="running-dot" /> Em execução</span>}</h3><ul className="automation-list">{items.map(automationRow)}</ul></div>)}
                {!unlinkedActive && groupedAutomations.unlinked.length > 0 && unlinkedGroup()}
              </div>}
          </section>;
}
