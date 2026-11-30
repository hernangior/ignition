import { useEffect, useRef } from "react";
import { X, type LucideIcon } from "lucide-react";
import { useTranslation } from "../i18n";

export type Confirmation = {
  eyebrow: string;
  title: string;
  description: string;
  confirmLabel: string;
  icon: LucideIcon;
  danger?: boolean;
};

type Props = {
  confirmation: Confirmation;
  respond: (confirmed: boolean) => void;
};

export function ConfirmDialog({ confirmation, respond }: Props) {
  const t = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const Icon = confirmation.icon;

  useEffect(() => {
    if (dialog.current && !dialog.current.open) {
      dialog.current.showModal();
      cancelButton.current?.focus();
    }
  }, []);

  return (
    <dialog ref={dialog} className="modal stop-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-description" onCancel={(event) => { event.preventDefault(); respond(false); }}>
      <div className="modal-header">
        <div className="heading-content">
          <div className="heading-icon"><Icon size={24} aria-hidden="true" /></div>
          <div><div className="eyebrow muted">{confirmation.eyebrow}</div><h2 id="confirm-title">{confirmation.title}</h2></div>
        </div>
        <button type="button" className="icon-button" aria-label={t("confirm.close")} onClick={() => respond(false)}><X size={19} /></button>
      </div>
      <p id="confirm-description" className="confirmation-description">{confirmation.description}</p>
      <div className="modal-actions">
        <button ref={cancelButton} type="button" className="secondary" onClick={() => respond(false)}><X size={16} aria-hidden="true" /> {t("confirm.defaultCancel")}</button>
        <button type="button" className={confirmation.danger ? "danger" : "primary"} onClick={() => respond(true)}><Icon size={16} aria-hidden="true" /> {confirmation.confirmLabel}</button>
      </div>
    </dialog>
  );
}
