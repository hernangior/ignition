import { ChevronRight, Copy, Square, Terminal, X } from "lucide-react";
import type { Automation } from "../../catalog/domain/models";
import { isActive, type Execution } from "../domain/execution";
import { RunLog } from "./RunLog";
import type { LogStore } from "../domain/logStore";
import type { Ref } from "react";

type Props = {
  executions: Execution[];
  automations: Automation[];
  activeCount: number;
  copiedId: string | null;
  logStore: LogStore;
  setStopId: (id: string | null) => void;
  copyLog: (execution: Execution) => Promise<void>;
  removeExecution: (id: string) => void;
  sectionRef: Ref<HTMLElement>;
};

export function ExecutionSection({ executions, automations, activeCount, copiedId, logStore, setStopId, copyLog, removeExecution, sectionRef }: Props) {
  return <section ref={sectionRef} className="activity" aria-labelledby="output-title">
            <div className="activity-heading"><div><Terminal size={17} /><h2 id="output-title">Saídas das execuções</h2></div><span className="activity-state" aria-live="polite">{activeCount > 0 ? <><span className="running-dot" /> {activeCount} EM EXECUÇÃO</> : "NENHUMA EXECUÇÃO ATIVA"}</span></div>
            {executions.length === 0 && <div className="output-empty"><div className="terminal-output"><div className="placeholder">A saída dos comandos aparecerá aqui. Use Executar em um dos botões acima.</div></div></div>}
            {executions.map((execution) => {
              const names = Object.values(execution.activeSteps).map((id) => automations.find((item) => item.id === id)?.name).filter((name): name is string => Boolean(name));
              return <div className="execution" key={execution.id}>
                <div className="execution-heading"><strong>{execution.name}</strong><span className={execution.status === "failed" ? "execution-error" : ""}>#{execution.id.slice(0, 8)} · {{ starting: "Iniciando", running: "Em execução", background: "Processos ativos", stopping: "Parando", finished: "Concluída", failed: "Falhou", stopped: "Interrompida" }[execution.status]}</span>
                  {copiedId === execution.id && <span role="status">Saída copiada</span>}<button type="button" className="icon-button copy-output" aria-label={`Copiar saída de ${execution.name}`} title="Copiar saída" onClick={() => void copyLog(execution)}><Copy size={15} /></button>
                  {isActive(execution) ? <button type="button" className="stop-button" disabled={execution.status === "starting" || execution.status === "stopping"} onClick={() => setStopId(execution.id)}><Square size={13} fill="currentColor" /> Parar</button> :
                    <button type="button" className="icon-button" aria-label={`Remover saída de ${execution.name}`} title="Remover saída" onClick={() => { removeExecution(execution.id); }}><X size={15} /></button>}
                </div>
                <details open><summary><ChevronRight size={14} /> {names.length ? names.join(" · ") : "Saída da execução"}</summary><RunLog id={execution.id} name={execution.name} active={isActive(execution)} store={logStore} /></details>
              </div>;
            })}
          </section>;
}
