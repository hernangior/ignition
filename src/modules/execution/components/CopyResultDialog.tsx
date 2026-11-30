import { useEffect, useRef } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useTranslation } from "../../../shared/i18n";

type Props = {
  result: { success: boolean; message: string };
  close: () => void;
};

export function CopyResultDialog({ result, close }: Props) {
  const t = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const Icon = result.success ? CircleCheck : CircleAlert;

  useEffect(() => {
    if (dialog.current && !dialog.current.open) {
      dialog.current.showModal();
      closeButton.current?.focus();
    }
  }, []);

  return <dialog ref={dialog} className="modal stop-dialog" role="alertdialog" aria-modal="true" aria-labelledby="copy-result-title" aria-describedby="copy-result-description" onCancel={(event) => { event.preventDefault(); close(); }}>
    <div className="modal-header">
      <div className="heading-content"><div className="heading-icon"><Icon size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">{t("execution.output")}</div><h2 id="copy-result-title">{result.success ? t("execution.copied") : t("execution.copyError")}</h2></div></div>
      <button type="button" className="icon-button" aria-label={t("app.close")} onClick={close}><X size={19} aria-hidden="true" /></button>
    </div>
    <p id="copy-result-description" className="confirmation-description">{result.message}</p>
    <div className="modal-actions"><button ref={closeButton} type="button" className="secondary" onClick={close}><X size={16} aria-hidden="true" /> {t("app.close")}</button></div>
  </dialog>;
}
