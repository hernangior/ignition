import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import { setLocale, useLocale, useTranslation, type Locale } from "../../../shared/i18n";

const languages: { locale: Locale; labelKey: string }[] = [
  { locale: "en-US", labelKey: "app.languageEnglish" },
  { locale: "pt-BR", labelKey: "app.languagePortuguese" },
];

function LanguageFlag({ locale }: { locale: Locale }) {
  if (locale === "pt-BR") {
    return <svg className="language-flag" viewBox="0 0 32 20" aria-hidden="true">
      <rect width="32" height="20" fill="#009b3a" />
      <path d="M16 2 29 10 16 18 3 10Z" fill="#ffdf00" />
      <circle cx="16" cy="10" r="4.3" fill="#002776" />
      <path d="M12 9c2-1 5-.5 8 1.5" fill="none" stroke="#fff" strokeWidth="1" />
    </svg>;
  }
  return <svg className="language-flag" viewBox="0 0 32 20" aria-hidden="true">
    <rect width="32" height="20" fill="#fff" />
    {[0, 3, 6, 9, 12, 15, 18].map((y) => <rect key={y} y={y} width="32" height="1.55" fill="#b22234" />)}
    <rect width="13" height="10.5" fill="#3c3b6e" />
    {[0, 1, 2, 3].map((row) => [0, 1, 2, 3, 4].map((column) =>
      <circle key={`${row}-${column}`} cx={1.4 + column * 2.45} cy={1.35 + row * 2.45} r=".35" fill="#fff" />))}
  </svg>;
}

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslation();
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState<Locale>(locale);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = languages[locale === "pt-BR" ? 1 : 0];

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    window.addEventListener("pointerdown", dismiss);
    return () => window.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function show() {
    setHighlighted(locale);
    setOpen(true);
  }

  function choose(next: Locale) {
    setLocale(next);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    } else if (event.key === "Tab") {
      setOpen(false);
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      if (!open) {
        show();
        return;
      }
      const current = languages.findIndex((language) => language.locale === highlighted);
      const index = event.key === "Home" ? 0
        : event.key === "End" ? languages.length - 1
        : Math.max(0, Math.min(languages.length - 1, current + (event.key === "ArrowDown" ? 1 : -1)));
      setHighlighted(languages[index].locale);
    } else if ((event.key === "Enter" || event.key === " ") && open) {
      event.preventDefault();
      choose(highlighted);
    }
  }

  return <div ref={root} className="workspace-switcher language-switcher" onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button type="button" className="workspace-breadcrumb language-trigger" role="combobox"
      aria-label={`${t("app.language")}: ${t(selected.labelKey)}`} aria-haspopup="listbox"
      aria-expanded={open} aria-controls={open ? listId : undefined}
      aria-activedescendant={open ? `${listId}-${highlighted}` : undefined}
      onClick={() => open ? setOpen(false) : show()} onKeyDown={onKeyDown}>
      <LanguageFlag locale={locale} /><span title={t(selected.labelKey)}>{t(selected.labelKey)}</span><ChevronDown size={15} aria-hidden="true" />
    </button>
    {open && <div className="workspace-menu language-menu">
      <div className="workspace-menu-label">{t("app.language")}</div>
      <div id={listId} className="workspace-menu-options" role="listbox" aria-label={t("app.language")}>
        {languages.map((language) => <div key={language.locale} id={`${listId}-${language.locale}`} role="option"
          aria-selected={language.locale === locale}
          className={`workspace-menu-option${language.locale === highlighted ? " highlighted" : ""}${language.locale === locale ? " selected" : ""}`}
          onMouseMove={() => setHighlighted(language.locale)} onMouseDown={(event) => event.preventDefault()}
          onClick={() => choose(language.locale)}>
          <LanguageFlag locale={language.locale} /><span className="workspace-menu-name">{t(language.labelKey)}</span>
          {language.locale === locale && <Check size={16} aria-hidden="true" />}
        </div>)}
      </div>
    </div>}
  </div>;
}
