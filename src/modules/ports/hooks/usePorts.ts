import { useCallback, useEffect, useState } from "react";
import { Square } from "lucide-react";
import type { Automation, Workflow } from "../../catalog/domain/models";
import { preparePortCleanup, type PortConflict } from "../domain/portCleanup";
import { tauriApi } from "../../../shared/infrastructure/tauriApi";
import type { Confirmation } from "../../../shared/components/ConfirmDialog";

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

  async function startWithPortCleanup(workflow: Workflow, workflowPorts: number[], run: (workflow: Workflow) => Promise<void>) {
    setStoppingPort(true);
    setError("");
    try {
      const ready = await preparePortCleanup(
        async () => {
          const current = await tauriApi.checkPorts(workflowPorts);
          setPortConflicts((previous) => [...(previous ?? []).filter((item) => !workflowPorts.includes(item.port)), ...current]);
          return current;
        },
        (item) => tauriApi.stopPortProcess(workflow.id, item),
        (current) => {
          const description = current.map((item) => `${item.addresses.join(", ")}:${item.port} — ${item.name} (PID ${item.pid})`).join("\n");
          return confirm({ eyebrow: "PORTAS", title: "Encerrar processos e iniciar?", description: `Os processos abaixo estão usando portas configuradas neste botão:\n\n${description}\n\nEles podem pertencer a outros programas. Encerrá-los à força pode causar perda de dados.`, confirmLabel: "Encerrar e iniciar", icon: Square, danger: true });
        },
      );
      if (ready) await run(workflow);
    } catch (reason) {
      setError(`Não foi possível preparar a execução: ${String(reason)}`);
    } finally {
      setStoppingPort(false);
      refreshPorts();
    }
  }

  async function stopPort(workflow: Workflow, conflict: PortConflict) {
    if (!conflict.started) return;
    if (!await confirm({ eyebrow: "PORTAS", title: "Encerrar processo?", description: `A porta TCP ${conflict.port} (${conflict.addresses.join(", ")}) está em uso por ${conflict.name} (PID ${conflict.pid}).\n\nEsse processo pode pertencer a outro programa. Encerrá-lo à força pode causar perda de dados.`, confirmLabel: "Encerrar processo", icon: Square, danger: true })) return;
    setStoppingPort(true);
    setError("");
    try {
      await tauriApi.stopPortProcess(workflow.id, conflict);
    } catch (reason) {
      setError(`Não foi possível encerrar o processo: ${String(reason)}`);
    } finally {
      setStoppingPort(false);
      refreshPorts();
    }
  }

  return { portConflicts, portError, stoppingPort, refreshPorts, startWithPortCleanup, stopPort };
}
