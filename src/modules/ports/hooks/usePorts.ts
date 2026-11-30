import { useCallback, useEffect, useState } from "react";
import { Square } from "lucide-react";
import type { Automation } from "../../catalog/domain/models";
import { preparePortCleanup, type PortConflict } from "../domain/portCleanup";
import { tauriApi } from "../../../shared/infrastructure/tauriApi";
import type { Confirmation } from "../../../shared/components/ConfirmDialog";
import { translate } from "../../../shared/i18n";

export function usePorts(automations: Automation[], setError: (message: string) => void, confirm: (details: Confirmation) => Promise<boolean>) {
  const [portConflicts, setPortConflicts] = useState<PortConflict[] | null>(null);
  const [portError, setPortError] = useState("");
  const [portRefresh, setPortRefresh] = useState(0);
  const [stoppingPort, setStoppingPort] = useState(false);
  const portKey = [...new Set(automations.flatMap((item) => item.ports))].sort((a, b) => a - b).join(",");
  const refreshPorts = useCallback(() => setPortRefresh((value) => value + 1), []);

  useEffect(() => {
    let disposed = false;
    let checking = false;
    setPortConflicts(null);
    setPortError("");
    async function check() {
      if (checking) return;
      checking = true;
      try {
        const ports = portKey ? portKey.split(",").map(Number) : [];
        const result = ports.length ? await tauriApi.checkPorts(ports) : [];
        if (!disposed) { setPortConflicts(result); setPortError(""); }
      } catch (reason) {
        if (!disposed) { setPortConflicts(null); setPortError(String(reason)); }
      } finally { checking = false; }
    }
    void check();
    const timer = window.setInterval(() => void check(), 10000);
    return () => { disposed = true; window.clearInterval(timer); };
  }, [portKey, portRefresh]);

  async function startWithPortCleanup(owner: { workflowId?: number; automationId?: number }, workflowPorts: number[], run: () => Promise<void>) {
    setStoppingPort(true);
    setError("");
    try {
      const ready = await preparePortCleanup(
        async () => {
          const current = await tauriApi.checkPorts(workflowPorts);
          setPortConflicts((previous) => [...(previous ?? []).filter((item) => !workflowPorts.includes(item.port)), ...current]);
          return current;
        },
        (item) => tauriApi.stopPortProcess(owner, item),
        (current) => {
          const description = current.map((item) => `${item.addresses.join(", ")}:${item.port} — ${item.name} (PID ${item.pid})`).join("\n");
          return confirm({ eyebrow: translate("app.port"), title: translate("ports.stopAndStartTitle"), description: translate("ports.stopAndStartDescription", { description }), confirmLabel: translate("ports.stopAndStartLabel"), icon: Square, danger: true });
        },
      );
      if (ready) await run();
    } catch (reason) {
      setError(`${translate("error.prepareExecution")} ${String(reason)}`);
    } finally {
      setStoppingPort(false);
      refreshPorts();
    }
  }

  async function stopPort(owner: { workflowId?: number; automationId?: number }, conflict: PortConflict) {
    if (!conflict.started) return;
    if (!await confirm({ eyebrow: translate("app.port"), title: translate("ports.stopProcessTitle"), description: translate("ports.stopProcessDescription", { port: conflict.port, addresses: conflict.addresses.join(", "), name: conflict.name, pid: conflict.pid }), confirmLabel: translate("ports.stopProcessLabel"), icon: Square, danger: true })) return;
    setStoppingPort(true);
    setError("");
    try {
      await tauriApi.stopPortProcess(owner, conflict);
    } catch (reason) {
      setError(`${translate("error.stopProcess")} ${String(reason)}`);
    } finally {
      setStoppingPort(false);
      refreshPorts();
    }
  }

  return { portConflicts, portError, stoppingPort, refreshPorts, startWithPortCleanup, stopPort };
}
