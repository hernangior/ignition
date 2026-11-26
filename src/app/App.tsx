import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/jetbrains-mono";
import { ActionEditor, WorkflowEditor } from "../modules/catalog/components/Editors";
import { Sidebar, Topbar, Hero, Overview } from "../modules/layout/components/DashboardLayout";
import { WorkflowSection } from "../modules/catalog/components/WorkflowSection";
import { AutomationSection } from "../modules/catalog/components/AutomationSection";
import { ExecutionSection } from "../modules/execution/components/ExecutionSection";
import { StopDialog } from "../modules/execution/components/StopDialog";
import { isActive } from "../modules/execution/domain/execution";
import { sortWorkflows } from "../modules/catalog/domain/ordering";
import { useCatalog } from "../modules/catalog/hooks/useCatalog";
import { useEditors } from "../modules/catalog/hooks/useEditors";
import { useExecutions } from "../modules/execution/hooks/useExecutions";
import { usePorts } from "../modules/ports/hooks/usePorts";
import { useTheme } from "../modules/layout/hooks/useTheme";
import { useWorkspaces } from "../modules/workspace/hooks/useWorkspaces";
import { WorkspaceEditor } from "../modules/workspace/components/WorkspaceEditor";
import { WorkspaceList } from "../modules/workspace/components/WorkspaceList";
import { AppInformationDialog } from "../modules/layout/components/AppInformation";
import { useModalDismiss } from "../shared/hooks/useModalDismiss";
import "./App.css";

function App() {
  const [error, setError] = useState("");
  const [showWorkspaces, setShowWorkspaces] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const workspace = useWorkspaces(setError);
  const { automations: allAutomations, workflows: allWorkflows, setAutomations, setWorkflows, refresh, remove } = useCatalog(setError);
  const automations = allAutomations.filter((item) => item.workspace_id === workspace.activeId);
  const workflows = allWorkflows.filter((item) => item.workspace_id === workspace.activeId);
  const editors = useEditors(refresh, setError, workspace.activeId ?? 0);
  const ports = usePorts(automations, setError);
  const runs = useExecutions({ refresh, refreshPorts: ports.refreshPorts, setError, setAutomations, setWorkflows });
  const { theme, toggleTheme } = useTheme();
  const executions = runs.executions.filter((item) => item.workspaceId === workspace.activeId);
  const activeCount = executions.filter(isActive).length;
  const activeWorkflowIds = new Set(runs.executions.filter(isActive).map((execution) => execution.workflowId));
  const activeAutomationIds = new Set(runs.executions.filter(isActive).flatMap((execution) => Object.values(execution.activeSteps)));
  const sortedWorkflows = sortWorkflows(workflows, activeWorkflowIds);
  useLayoutEffect(() => { contentRef.current?.scrollTo(0, 0); }, [showWorkspaces, workspace.activeId]);
  const closeModal = showInfo ? () => setShowInfo(false)
    : workspace.form ? () => { if (!workspace.busy) workspace.setForm(null); }
    : editors.workflowForm ? () => { if (!editors.busy) editors.setWorkflowForm(null); }
    : editors.actionForm ? () => { if (!editors.busy) editors.setActionForm(null); }
    : runs.stopId ? () => runs.setStopId(null)
    : null;
  useModalDismiss(closeModal, setError);
  async function selectWorkspace(id: number) {
    const selected = await workspace.select(id);
    if (selected) setShowWorkspaces(false);
    return selected;
  }
  async function saveWorkspace(event: FormEvent) {
    const isNew = workspace.form?.id === null;
    if (await workspace.save(event) && isNew) setShowWorkspaces(false);
  }
  const navigation = { workspaces: workspace.workspaces, activeId: workspace.activeId, select: selectWorkspace, busy: workspace.busy };

  return (
    <div className="app-shell">
      <Sidebar {...navigation} open={workspace.open} viewingAll={showWorkspaces} showAll={() => { setError(""); setShowWorkspaces(true); }} openInfo={() => setShowInfo(true)} />
      <main className="main">
        <Topbar {...navigation} theme={theme} toggleTheme={toggleTheme} showWorkspaces={showWorkspaces} />
        <div className="content" ref={contentRef}>
          {error && !editors.actionForm && !editors.workflowForm && !workspace.form && <div className="alert" role="alert">{error}<button type="button" aria-label="Dispensar erro" onClick={() => setError("")}><X size={16} /></button></div>}
          {showWorkspaces ? <WorkspaceList workspaces={workspace.workspaces} activeId={workspace.activeId} busy={workspace.busy} select={selectWorkspace} back={() => setShowWorkspaces(false)} /> : workspace.active && <>
          <Hero workspace={workspace.active} openWorkflow={editors.openWorkflow} editWorkspace={() => workspace.open(workspace.active)} />
          <Overview workflowCount={workflows.length} automationCount={automations.length} activeCount={activeCount} />
          <WorkflowSection automations={automations} workflows={workflows} sortedWorkflows={sortedWorkflows} executions={executions} portConflicts={ports.portConflicts} portError={ports.portError} stoppingPort={ports.stoppingPort} openWorkflow={editors.openWorkflow} openAction={editors.openAction} remove={remove} stopPort={ports.stopPort} refreshPorts={ports.refreshPorts} setStopId={runs.setStopId} run={runs.run} startWithPortCleanup={ports.startWithPortCleanup} />
          <AutomationSection automations={automations} sortedWorkflows={sortedWorkflows} activeAutomationIds={activeAutomationIds} openAction={editors.openAction} remove={remove} />
          <ExecutionSection executions={executions} automations={automations} activeCount={activeCount} copiedId={runs.copiedId} logStore={runs.logStore} setStopId={runs.setStopId} copyLog={runs.copyLog} removeExecution={runs.removeExecution} />
          </>}
        </div>
        <footer className="app-footer"><span>Feito para simplificar sua rotina.</span><span>IGNITION</span></footer>
      </main>
      {runs.stopId && runs.stopExecution && <StopDialog stopExecution={runs.stopExecution} setStopId={runs.setStopId} stop={runs.stop} />}
      {showInfo && <AppInformationDialog close={() => setShowInfo(false)} />}
      {workspace.form && <WorkspaceEditor form={workspace.form} setForm={workspace.setForm} busy={workspace.busy} error={error} setError={setError} save={saveWorkspace} />}
      {editors.actionForm && <ActionEditor actionForm={editors.actionForm} setActionForm={editors.setActionForm} busy={editors.busy} error={error} setError={setError} saveAction={editors.saveAction} />}
      {editors.workflowForm && <WorkflowEditor workflowForm={editors.workflowForm} setWorkflowForm={editors.setWorkflowForm} automations={automations} busy={editors.busy} error={error} setError={setError} saveWorkflow={editors.saveWorkflow} setStep={editors.setStep} moveStep={editors.moveStep} />}
    </div>
  );
}

export default App;
