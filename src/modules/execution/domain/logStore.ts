export type LogLine = { kind: "stdout" | "stderr" | "background" | "finished" | "failed" | "stopped"; message: string; automationId?: number };
const emptyLogs: LogLine[] = [];
const emptyRuns: string[] = [];

export class LogStore {
  private logs = new Map<string, LogLine[]>();
  private listeners = new Map<string, Set<() => void>>();
  private automationRuns = new Map<number, string[]>();
  private automationListeners = new Map<number, Set<() => void>>();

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
    if (line.automationId !== undefined) {
      const runs = this.getAutomationRuns(line.automationId);
      if (!runs.includes(id)) {
        this.automationRuns.set(line.automationId, [...runs, id]);
        this.automationListeners.get(line.automationId)?.forEach((listener) => listener());
      }
    }
    this.listeners.get(id)?.forEach((listener) => listener());
  }
  getAutomationRuns(automationId: number) { return this.automationRuns.get(automationId) ?? emptyRuns; }
  hasAutomationOutputs(id: string) {
    return [...this.automationRuns.values()].some((runs) => runs.includes(id));
  }
  subscribeAutomation(automationId: number, listener: () => void) {
    const listeners = this.automationListeners.get(automationId) ?? new Set<() => void>();
    listeners.add(listener);
    this.automationListeners.set(automationId, listeners);
    return () => {
      listeners.delete(listener);
      if (!listeners.size) this.automationListeners.delete(automationId);
    };
  }
  clearAutomation(id: string, automationId: number) {
    this.logs.set(id, this.get(id).filter((line) => line.automationId !== automationId));
    this.listeners.get(id)?.forEach((listener) => listener());
  }
  dismissAutomation(id: string, automationId: number) {
    this.clearAutomation(id, automationId);
    const runs = this.getAutomationRuns(automationId);
    if (!runs.includes(id)) return;
    const remaining = runs.filter((runId) => runId !== id);
    if (remaining.length) this.automationRuns.set(automationId, remaining);
    else this.automationRuns.delete(automationId);
    this.automationListeners.get(automationId)?.forEach((listener) => listener());
  }
  remove(id: string) {
    this.logs.delete(id);
    this.listeners.get(id)?.forEach((listener) => listener());
    for (const [automationId, runs] of this.automationRuns) {
      if (!runs.includes(id)) continue;
      const remaining = runs.filter((runId) => runId !== id);
      if (remaining.length) this.automationRuns.set(automationId, remaining);
      else this.automationRuns.delete(automationId);
      this.automationListeners.get(automationId)?.forEach((listener) => listener());
    }
  }
}
