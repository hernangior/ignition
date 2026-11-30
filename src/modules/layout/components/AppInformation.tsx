import { Info, X } from "lucide-react";
import { useTranslation } from "../../../shared/i18n";

function formatBuildDate(value: string) {
  const locale = document.documentElement.lang === "pt-BR" ? "pt-BR" : "en-US";
  return new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

export function AppInformationFields() {
  const t = useTranslation();
  return <dl className="app-info-list">
    <div><dt>{t("info.version")}</dt><dd>{__APP_VERSION__}</dd></div>
    <div><dt>{t("info.interfaceBuild")}</dt><dd>{__BUILD_DATE__ ? <time dateTime={__BUILD_DATE__}>{formatBuildDate(__BUILD_DATE__)}</time> : t("info.development")}</dd></div>
    <div title={document.documentElement.lang === "pt-BR" ? "Data de modificação mais recente dos arquivos fonte no momento do build ou início do servidor de desenvolvimento." : "Most recent source-file modification date at build or development server startup."}><dt>{t("info.lastSource")}</dt><dd>{__LAST_SOURCE_CHANGE__ ? <time dateTime={__LAST_SOURCE_CHANGE__}>{formatBuildDate(__LAST_SOURCE_CHANGE__)}</time> : t("info.unavailable")}</dd></div>
    <div title={document.documentElement.lang === "pt-BR" ? "Data do último commit que alterou código; alterações não commitadas não estão incluídas." : "Date of the latest commit that changed code; uncommitted changes are excluded."}><dt>{t("info.lastCommit")}</dt><dd>{__LAST_CODE_COMMIT__ ? <time dateTime={__LAST_CODE_COMMIT__}>{formatBuildDate(__LAST_CODE_COMMIT__)}</time> : t("info.unavailable")}</dd></div>
  </dl>;
}

export function AppInformationDialog({ close }: { close: () => void }) {
  const t = useTranslation();
  return <div className="modal-backdrop"><div className="modal app-info-modal" role="dialog" aria-modal="true" aria-labelledby="app-info-title">
    <div className="modal-header"><div className="heading-content"><div className="heading-icon"><Info size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">IGNITION</div><h2 id="app-info-title">{t("layout.appInformation")}</h2></div></div><button type="button" className="icon-button" aria-label={t("app.close")} autoFocus onClick={close}><X size={19} /></button></div>
    <AppInformationFields />
  </div></div>;
}
