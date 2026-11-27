import { useEffect, useRef } from "react";
import { Square, X } from "lucide-react";
import { isActive, type Execution } from "../domain/execution";

type Props = { stopExecution: Execution; setStopId: (id: string | null) => void; stop: (execution: Execution) => Promise<void> };

export function StopDialog({ stopExecution, setStopId, stop }: Props) {
  const stopDialog = useRef<HTMLDialogElement>(null);
  const cancelStopButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (stopDialog.current && !stopDialog.current.open) {
      stopDialog.current.showModal();
      cancelStopButton.current?.focus();
    }
  }, []);
  return <dialog ref={stopDialog} className="modal stop-dialog" role="alertdialog" aria-modal="true" aria-labelledby="stop-title" aria-describedby="stop-description" onCancel={() => setStopId(null)} onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); setStopId(null); } }}>
        <div className="modal-header"><div className="heading-content"><div className="heading-icon"><Square size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">EXECUÇÃO</div><h2 id="stop-title">Parar execução?</h2></div></div><button className="icon-button" aria-label="Fechar" onClick={() => setStopId(null)}><X size={19} /></button></div>
        <p id="stop-description">Os processos iniciados por <strong>{stopExecution.name}</strong> serão encerrados à força. Dados não salvos podem ser perdidos.</p>
        {!isActive(stopExecution) && <div className="form-note">Esta execução já foi finalizada.</div>}
        <div className="modal-actions"><button ref={cancelStopButton} type="button" className="secondary" onClick={() => setStopId(null)}><X size={16} aria-hidden="true" /> Cancelar</button><button type="button" className="danger" disabled={stopExecution.status !== "running" && stopExecution.status !== "background"} onClick={() => void stop(stopExecution)}><Square size={16} aria-hidden="true" /> Parar execução</button></div>
      </dialog>;
}
