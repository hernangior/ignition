import { memo, useCallback, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { LogStore } from "../domain/logStore";
import { useTranslation } from "../../../shared/i18n";

function HighlightedLine({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s<>]+|\bINFO\b:?)/g).map((part, index) =>
    part.startsWith("http://") || part.startsWith("https://")
      ? <span className="log-url" key={index}>{part}</span>
      : /^INFO:?$/.test(part) ? <span className="log-info" key={index}>{part}</span> : part);
}

export const RunLog = memo(function RunLog({ id, name, active, store, automationId }: { id: string; name: string; active: boolean; store: LogStore; automationId?: number }) {
  const t = useTranslation();
  const subscribe = useCallback((listener: () => void) => store.subscribe(id, listener), [id, store]);
  const getSnapshot = useCallback(() => store.get(id), [id, store]);
  const logs = useSyncExternalStore(subscribe, getSnapshot);
  const visibleLogs = automationId === undefined ? logs : logs.filter((line) => line.automationId === automationId);
  const terminal = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  useLayoutEffect(() => {
    const node = terminal.current;
    if (node && atBottom.current) node.scrollTop = node.scrollHeight;
  }, [logs]);
  return <div ref={terminal} className="terminal-output" role="log" aria-label={t("execution.outputFor", { name })} tabIndex={0} onScroll={(event) => {
    const node = event.currentTarget;
    atBottom.current = node.scrollHeight - node.clientHeight - node.scrollTop < 8;
  }}>
    {visibleLogs.length ? visibleLogs.map((line, index) => <div key={index} className={line.kind}><HighlightedLine text={line.message || "\u00a0"} /></div>) : <div className="placeholder">{t("execution.noOutput")}</div>}
    {active && <span className="terminal-cursor" aria-hidden="true" />}
  </div>;
});
