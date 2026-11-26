import type { Step } from "./models";

export type ActionForm = { id: number | null; name: string; command: string; directory: string; ports: string; icon: string; workspace_id: number };
export type WorkflowForm = { id: number | null; name: string; icon: string; steps: Step[]; workspace_id: number };

export function parsePorts(value: string): number[] {
  const parts = value.trim() ? value.split(",").map((part) => part.trim()) : [];
  if (parts.some((part) => !/^\d+$/.test(part) || Number(part) < 1 || Number(part) > 65535)) {
    throw new Error("Informe portas TCP entre 1 e 65535, separadas por vírgula.");
  }
  return parts.map(Number);
}
