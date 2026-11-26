import { Info, X } from "lucide-react";

function formatBuildDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

export function AppInformationFields() {
  return <dl className="app-info-list">
    <div><dt>Versão</dt><dd>{__APP_VERSION__}</dd></div>
    <div><dt>Build da interface</dt><dd>{__BUILD_DATE__ ? <time dateTime={__BUILD_DATE__}>{formatBuildDate(__BUILD_DATE__)}</time> : "Desenvolvimento"}</dd></div>
    <div title="Data de modificação mais recente dos arquivos fonte no momento do build ou início do servidor de desenvolvimento."><dt>Última alteração nos fontes</dt><dd>{__LAST_SOURCE_CHANGE__ ? <time dateTime={__LAST_SOURCE_CHANGE__}>{formatBuildDate(__LAST_SOURCE_CHANGE__)}</time> : "Indisponível"}</dd></div>
    <div title="Data do último commit que alterou código; alterações não commitadas não estão incluídas."><dt>Último commit de código</dt><dd>{__LAST_CODE_COMMIT__ ? <time dateTime={__LAST_CODE_COMMIT__}>{formatBuildDate(__LAST_CODE_COMMIT__)}</time> : "Indisponível"}</dd></div>
  </dl>;
}

export function AppInformationDialog({ close }: { close: () => void }) {
  return <div className="modal-backdrop"><div className="modal app-info-modal" role="dialog" aria-modal="true" aria-labelledby="app-info-title">
    <div className="modal-header"><div className="heading-content"><div className="heading-icon"><Info size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">IGNITION</div><h2 id="app-info-title">Informações do aplicativo</h2></div></div><button type="button" className="icon-button" aria-label="Fechar" autoFocus onClick={close}><X size={19} /></button></div>
    <AppInformationFields />
  </div></div>;
}
