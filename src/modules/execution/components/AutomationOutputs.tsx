import { useCallback, useSyncExternalStore } from "react";
import { Copy, Eraser, Terminal, X } from "lucide-react";
import type { Automation } from "../../catalog/domain/models";
import { canCloseOutput, type Execution } from "../domain/execution";
import type { LogStore } from "../domain/logStore";
import { RunLog } from "./RunLog";
import { useTranslation } from "../../../shared/i18n";

type Props = {
  automation: Automation;
  executions: Execution[];
  store: LogStore;
  copyLog: (execution: Execution, automationId: number) => Promise<void>;
  clearOutput: (execution: Execution, automationId: number) => void;
  closeOutput: (execution: Execution, automationId: number) => void;
};

export function AutomationOutputs({ automation, executions, store, copyLog, clearOutput, closeOutput }: Props) {
  const t = useTranslation();
  const subscribe = useCallback((listener: () => void) => store.subscribeAutomation(automation.id, listener), [automation.id, store]);
  const getSnapshot = useCallback(() => store.getAutomationRuns(automation.id), [automation.id, store]);
  const runIds = useSyncExternalStore(subscribe, getSnapshot);
  const related = executions.filter((execution) => runIds.includes(execution.id));

  if (!related.length) return null;

  return <section className="automation-outputs" aria-label={t("execution.outputFor", { name: automation.name })}>
    {related.map((execution) => <div className="automation-output" key={execution.id}>
      <div className="automation-output-heading">
        <Terminal size={15} aria-hidden="true" /><span>{t("execution.outputLabel")}</span><strong>{execution.name}</strong><span>#{execution.id.slice(0, 8)}</span>
        <div className="automation-output-actions">
          <button type="button" className="icon-button" aria-label={`${t("execution.copy")} ${automation.name} — ${execution.name} #${execution.id.slice(0, 8)}`} title={t("execution.copy")} onClick={() => void copyLog(execution, automation.id)}><Copy size={15} aria-hidden="true" /></button>
          <button type="button" className="icon-button" aria-label={`${t("execution.clear")} ${automation.name} — ${execution.name} #${execution.id.slice(0, 8)}`} title={t("execution.clear")} onClick={() => clearOutput(execution, automation.id)}><Eraser size={15} aria-hidden="true" /></button>
          <button type="button" className="icon-button" aria-label={`${canCloseOutput(execution, automation.id) ? t("execution.close") : t("execution.closeRunning")} ${automation.name} — ${execution.name} #${execution.id.slice(0, 8)}`} title={canCloseOutput(execution, automation.id) ? t("execution.close") : t("execution.closeRunning")} disabled={!canCloseOutput(execution, automation.id)} onClick={() => closeOutput(execution, automation.id)}><X size={15} aria-hidden="true" /></button>
        </div>
      </div>
      <RunLog id={execution.id} name={`${automation.name} — ${execution.name} #${execution.id.slice(0, 8)}`} active={Object.values(execution.activeSteps).includes(automation.id)} store={store} automationId={automation.id} />
    </div>)}
  </section>;
}
