export type Automation = { id: number; name: string; command: string; directory: string; run_count: number; ports: number[] };
export type Step = { automation_id: number; mode: "wait" | "terminal" };
export type Workflow = { id: number; name: string; icon: string; run_count: number; steps: Step[] };

function compareUsage(a: Automation | Workflow, b: Automation | Workflow): number {
  return b.run_count - a.run_count || a.name.localeCompare(b.name, "pt-BR") || a.id - b.id;
}

export function sortWorkflows(workflows: Workflow[], activeIds: Set<number>): Workflow[] {
  return [...workflows].sort((a, b) =>
    Number(activeIds.has(b.id)) - Number(activeIds.has(a.id)) || compareUsage(a, b));
}

export function groupAutomations(automations: Automation[], workflows: Workflow[], activeIds: Set<number>) {
  const sorted = [...automations].sort(compareUsage);
  const linkedIds = new Set(workflows.flatMap((workflow) => workflow.steps.map((step) => step.automation_id)));
  const byId = new Map(sorted.map((automation) => [automation.id, automation]));
  const groups = workflows.map((workflow) => {
    const ids = [...new Set(workflow.steps.map((step) => step.automation_id))];
    const items = ids.map((id) => byId.get(id)).filter((automation): automation is Automation => automation !== undefined)
      .sort((a, b) => Number(activeIds.has(b.id)) - Number(activeIds.has(a.id)) || compareUsage(a, b));
    return {
      workflow,
      automations: items,
      active: items.some((automation) => activeIds.has(automation.id)),
    };
  }).filter((group) => group.automations.length > 0)
    .sort((a, b) => Number(b.active) - Number(a.active));
  const unlinked = sorted.filter((automation) => !linkedIds.has(automation.id))
    .sort((a, b) => Number(activeIds.has(b.id)) - Number(activeIds.has(a.id)) || compareUsage(a, b));
  return { groups, unlinked };
}
