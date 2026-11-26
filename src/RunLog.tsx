import { memo, useCallback, useLayoutEffect, useRef, useSyncExternalStore } from "react";

type LogLine = { kind: "stdout" | "stderr" | "background" | "finished" | "failed" | "stopped"; message: string };
const emptyLogs: LogLine[] = [];

export class LogStore {
  private logs = new Map<string, LogLine[]>();
  private listeners = new Map<string, Set<() => void>>();

  get(id: string) { return this.logs.get(id) ?? emptyLogs; }
  subscribe(id: string, listener: () => void) {
    const listeners = this.listeners.get(id) ?? new Set<() => void>();
    listeners.add(listener);
    this.listeners.set(id, listeners);
    return () => {
      listeners.delete(listener);
      if (!listeners.size) this.listeners.delete(id);
    };
  }
  append(id: string, line: LogLine) {
    this.logs.set(id, [...this.get(id).slice(-499), line]);
    this.listeners.get(id)?.forEach((listener) => listener());
  }
  remove(id: string) { this.logs.delete(id); }
}

function HighlightedLine({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s<>]+|\bINFO\b:?)/g).map((part, index) =>
    part.startsWith("http://") || part.startsWith("https://")
      ? <span className="log-url" key={index}>{part}</span>
      : /^INFO:?$/.test(part) ? <span className="log-info" key={index}>{part}</span> : part);
}

export const RunLog = memo(function RunLog({ id, name, active, store }: { id: string; name: string; active: boolean; store: LogStore }) {
  const subscribe = useCallback((listener: () => void) => store.subscribe(id, listener), [id, store]);
  const getSnapshot = useCallback(() => store.get(id), [id, store]);
  const logs = useSyncExternalStore(subscribe, getSnapshot);
  const terminal = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  useLayoutEffect(() => {
    const node = terminal.current;
    if (node && atBottom.current) node.scrollTop = node.scrollHeight;
  }, [logs]);
  return <div ref={terminal} className="terminal-output" role="log" aria-label={`Saída de ${name}`} tabIndex={0} onScroll={(event) => {
    const node = event.currentTarget;
    atBottom.current = node.scrollHeight - node.clientHeight - node.scrollTop < 8;
  }}>
    {logs.length ? logs.map((line, index) => <div key={index} className={line.kind}><HighlightedLine text={line.message || "\u00a0"} /></div>) : <div className="placeholder">Iniciando execução...</div>}
    {active && <span className="terminal-cursor" aria-hidden="true" />}
  </div>;
});
