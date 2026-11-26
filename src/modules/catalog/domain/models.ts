export type Automation = { id: number; name: string; command: string; directory: string; run_count: number; ports: number[]; workspace_id: number; icon: string };
export type Step = { automation_id: number; mode: "wait" | "terminal" };
export type Workflow = { id: number; name: string; icon: string; run_count: number; steps: Step[]; workspace_id: number };
