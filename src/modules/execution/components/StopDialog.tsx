import { useEffect, useRef } from "react";
import { Square, X } from "lucide-react";
import { isActive, type Execution } from "../domain/execution";
import { useTranslation } from "../../../shared/i18n";

type Props = { stopExecution: Execution; setStopId: (id: string | null) => void; stop: (execution: Execution) => Promise<void> };

export function StopDialog({ stopExecution, setStopId, stop }: Props) {
  const t = useTranslation();
  const stopDialog = useRef<HTMLDialogElement>(null);
  const cancelStopButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (stopDialog.current && !stopDialog.current.open) {
      stopDialog.current.showModal();
      cancelStopButton.current?.focus();
    }
  }, []);
  return <dialog ref={stopDialog} className="modal stop-dialog" role="alertdialog" aria-modal="true" aria-labelledby="stop-title" aria-describedby="stop-description" onCancel={() => setStopId(null)} onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); setStopId(null); } }}>
        <div className="modal-header"><div className="heading-content"><div className="heading-icon"><Square size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">{t("execution.eyebrow")}</div><h2 id="stop-title">{t("execution.stopTitle")}</h2></div></div><button className="icon-button" aria-label={t("app.close")} onClick={() => setStopId(null)}><X size={19} /></button></div>
        <p id="stop-description">{t("execution.stopDescription", { name: stopExecution.name })}</p>
        {!isActive(stopExecution) && <div className="form-note">{t("execution.alreadyFinished")}</div>}
        <div className="modal-actions"><button ref={cancelStopButton} type="button" className="secondary" onClick={() => setStopId(null)}><X size={16} aria-hidden="true" /> {t("app.cancel")}</button><button type="button" className="danger" disabled={stopExecution.status !== "running" && stopExecution.status !== "background"} onClick={() => void stop(stopExecution)}><Square size={16} aria-hidden="true" /> {t("execution.stopButton")}</button></div>
      </dialog>;
}
