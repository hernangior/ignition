import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, FolderOpen } from "lucide-react";
import { ItemIcon } from "../../../shared/components/ItemIcon";
import type { Workspace } from "../../workspace/domain/workspace";
import { useLocale, useTranslation } from "../../../shared/i18n";

type Props = {
  workspaces: Workspace[];
  activeId: number | null;
  select: (id: number) => Promise<boolean>;
  busy: boolean;
};

export function WorkspaceSwitcher({ workspaces, activeId, select, busy }: Props) {
  const t = useTranslation();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const options = useRef<HTMLDivElement>(null);
  const search = useRef("");
  const searchTime = useRef(0);
  const listId = useId();
  const active = workspaces.find((workspace) => workspace.id === activeId);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    window.addEventListener("pointerdown", dismiss);
    return () => window.removeEventListener("pointerdown", dismiss);
  }, [open]);

  useEffect(() => {
    if (busy) setOpen(false);
  }, [busy]);

  useEffect(() => {
    if (open && highlighted !== null) {
      options.current?.querySelector<HTMLElement>(`[data-workspace-id="${highlighted}"]`)?.scrollIntoView({ block: "nearest" });
    }
  }, [open, highlighted]);

  function show() {
    setHighlighted(activeId ?? workspaces[0]?.id ?? null);
    setOpen(true);
  }

  function choose(id: number) {
    setOpen(false);
    void select(id);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      return;
    }
    if (event.key === "Tab") {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Home" || event.key === "End") {
      event.preventDefault();
      if (!workspaces.length) return;
      if (!open) {
        show();
        return;
      }
      const current = workspaces.findIndex((workspace) => workspace.id === highlighted);
      const index = event.key === "Home" ? 0
        : event.key === "End" ? workspaces.length - 1
        : Math.max(0, Math.min(workspaces.length - 1, current + (event.key === "ArrowDown" ? 1 : -1)));
      setHighlighted(workspaces[index].id);
      return;
    }
    if ((event.key === "Enter" || event.key === " ") && open) {
      event.preventDefault();
      if (highlighted !== null) choose(highlighted);
      return;
    }
    if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const now = Date.now();
      search.current = now - searchTime.current < 700 ? search.current + event.key : event.key;
      searchTime.current = now;
      const match = workspaces.find((workspace) => workspace.name.toLocaleLowerCase(locale).startsWith(search.current.toLocaleLowerCase(locale)));
      if (match) setHighlighted(match.id);
      if (!open) setOpen(true);
    }
  }

  return <div ref={root} className="workspace-switcher" onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button type="button" className="workspace-breadcrumb" role="combobox" aria-label={`${t("layout.selectWorkspace")}: ${active?.name ?? t("app.loading")}`} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined} aria-activedescendant={open && highlighted !== null ? `${listId}-${highlighted}` : undefined} disabled={busy || activeId === null} onClick={() => open ? setOpen(false) : show()} onKeyDown={onKeyDown}>
      <FolderOpen size={16} aria-hidden="true" /><span title={active?.name}>{active?.name ?? t("layout.loading")}</span><ChevronDown size={15} aria-hidden="true" />
    </button>
    {open && <div className="workspace-menu">
      <div className="workspace-menu-label">WORKSPACES</div>
      <div ref={options} id={listId} className="workspace-menu-options" role="listbox" aria-label="Workspaces">
        {workspaces.map((workspace) => <div key={workspace.id} id={`${listId}-${workspace.id}`} data-workspace-id={workspace.id} role="option" aria-selected={workspace.id === activeId} className={`workspace-menu-option${workspace.id === highlighted ? " highlighted" : ""}${workspace.id === activeId ? " selected" : ""}`} onMouseMove={() => setHighlighted(workspace.id)} onMouseDown={(event) => event.preventDefault()} onClick={() => choose(workspace.id)}>
          <span className="workspace-icon"><ItemIcon icon={workspace.icon} /></span><span className="workspace-menu-name" title={workspace.name}>{workspace.name}</span>{workspace.id === activeId && <Check size={16} aria-hidden="true" />}
        </div>)}
      </div>
    </div>}
  </div>;
}
