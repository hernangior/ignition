export type LogLine = { kind: "stdout" | "stderr" | "background" | "finished" | "failed" | "stopped"; message: string };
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
