import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/jetbrains-mono";
import { ActionEditor, WorkflowEditor } from "../modules/catalog/components/Editors";
import { Sidebar, Topbar, Hero, Overview } from "../modules/layout/components/DashboardLayout";
import { WorkflowSection } from "../modules/catalog/components/WorkflowSection";
import { AutomationSection } from "../modules/catalog/components/AutomationSection";
import { StopDialog } from "../modules/execution/components/StopDialog";
import { CopyResultDialog } from "../modules/execution/components/CopyResultDialog";
import { isActive } from "../modules/execution/domain/execution";
import { sortWorkflows } from "../modules/catalog/domain/ordering";
import type { Automation, Workflow } from "../modules/catalog/domain/models";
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
import { useConfirmation } from "../shared/hooks/useConfirmation";
import { ConfirmDialog } from "../shared/components/ConfirmDialog";
import { useTranslation } from "../shared/i18n";
import "./App.css";

function App() {
  const t = useTranslation();
  const [error, setError] = useState("");
  const [showWorkspaces, setShowWorkspaces] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const outputRef = useRef<HTMLElement>(null);
  const confirmation = useConfirmation();
  const workspace = useWorkspaces(setError);
  const currentView = useRef({ activeId: workspace.activeId, showWorkspaces });
  currentView.current = { activeId: workspace.activeId, showWorkspaces };
  const { automations: allAutomations, workflows: allWorkflows, setAutomations, setWorkflows, refresh, remove } = useCatalog(setError, confirmation.confirm);
  const automations = allAutomations.filter((item) => item.workspace_id === workspace.activeId);
  const workflows = allWorkflows.filter((item) => item.workspace_id === workspace.activeId);
  const editors = useEditors(refresh, setError, workspace.activeId ?? 0);
  const ports = usePorts(automations, setError, confirmation.confirm);
  const runs = useExecutions({ refresh, refreshPorts: ports.refreshPorts, setError, setAutomations, setWorkflows });
  const { theme, toggleTheme } = useTheme();
  const executions = runs.executions.filter((item) => item.workspaceId === workspace.activeId);
  const activeCount = executions.filter(isActive).length;
  const activeWorkflowIds = new Set(runs.executions.filter(isActive).flatMap((execution) => execution.workflowId === null ? [] : [execution.workflowId]));
  const activeAutomationIds = new Set(runs.executions.filter(isActive).flatMap((execution) => Object.values(execution.activeSteps)));
  const sortedWorkflows = sortWorkflows(workflows, activeWorkflowIds);
  useLayoutEffect(() => { contentRef.current?.scrollTo(0, 0); }, [showWorkspaces, workspace.activeId]);
  function closeAction() { editors.setActionForm(null); setError(""); }
  function showOutput() { outputRef.current?.scrollIntoView({ block: "start" }); }
  async function runWorkflow(workflow: Workflow) {
    const execution = runs.run(workflow);
    requestAnimationFrame(() => {
      if (!currentView.current.showWorkspaces && currentView.current.activeId === workflow.workspace_id) showOutput();
    });
    await execution;
  }
  async function runAutomation(automation: Automation) {
    const execution = runs.runAutomation(automation);
    requestAnimationFrame(() => {
      if (!currentView.current.showWorkspaces && currentView.current.activeId === automation.workspace_id) showOutput();
    });
    await execution;
  }
  const closeModal = runs.copyResult ? () => runs.setCopyResult(null)
    : confirmation.confirmation ? () => confirmation.respond(false)
    : showInfo ? () => setShowInfo(false)
    : workspace.form ? () => { if (!workspace.busy) workspace.setForm(null); }
    : editors.actionForm ? () => { if (!editors.busy) closeAction(); }
    : editors.workflowForm ? () => { if (!editors.busy) editors.setWorkflowForm(null); }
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
          {error && !editors.actionForm && !editors.workflowForm && !workspace.form && <div className="alert" role="alert">{error}<button type="button" aria-label={t("app.dismissError")} onClick={() => setError("")}><X size={16} /></button></div>}
          {showWorkspaces ? <WorkspaceList workspaces={workspace.workspaces} activeId={workspace.activeId} busy={workspace.busy} select={selectWorkspace} back={() => setShowWorkspaces(false)} /> : workspace.active && <>
          <Hero workspace={workspace.active} openWorkflow={editors.openWorkflow} editWorkspace={() => workspace.open(workspace.active)} />
          <Overview workflowCount={workflows.length} automationCount={automations.length} activeCount={activeCount} />
          <WorkflowSection automations={automations} workflows={workflows} sortedWorkflows={sortedWorkflows} executions={executions} portConflicts={ports.portConflicts} portError={ports.portError} stoppingPort={ports.stoppingPort} openWorkflow={editors.openWorkflow} openAction={editors.openAction} remove={remove} stopPort={ports.stopPort} refreshPorts={ports.refreshPorts} setStopId={runs.setStopId} run={runWorkflow} startWithPortCleanup={ports.startWithPortCleanup} showOutput={showOutput} confirm={confirmation.confirm} />
          <AutomationSection automations={automations} sortedWorkflows={sortedWorkflows} activeAutomationIds={activeAutomationIds} executions={executions} logStore={runs.logStore} copyLog={runs.copyLog} clearOutput={runs.clearOutput} closeOutput={runs.closeOutput} sectionRef={outputRef} openAction={editors.openAction} remove={remove} portConflicts={ports.portConflicts} stoppingPort={ports.stoppingPort} setStopId={runs.setStopId} runAutomation={runAutomation} startWithPortCleanup={ports.startWithPortCleanup} confirm={confirmation.confirm} />
          </>}
        </div>
        <footer className="app-footer"><span>{t("app.footer")}</span><span>IGNITION</span></footer>
      </main>
      {runs.stopId && runs.stopExecution && <StopDialog stopExecution={runs.stopExecution} setStopId={runs.setStopId} stop={runs.stop} />}
      {showInfo && <AppInformationDialog close={() => setShowInfo(false)} />}
      {workspace.form && <WorkspaceEditor form={workspace.form} setForm={workspace.setForm} busy={workspace.busy} error={error} setError={setError} save={saveWorkspace} />}
      {editors.workflowForm && !editors.actionForm && <WorkflowEditor workflowForm={editors.workflowForm} setWorkflowForm={editors.setWorkflowForm} automations={automations} busy={editors.busy} error={error} setError={setError} saveWorkflow={editors.saveWorkflow} setStep={editors.setStep} moveStep={editors.moveStep} openAction={editors.openAction} />}
      {editors.actionForm && <ActionEditor actionForm={editors.actionForm} setActionForm={editors.setActionForm} busy={editors.busy} error={error} setError={setError} saveAction={editors.saveAction} close={closeAction} />}
      {confirmation.confirmation && <ConfirmDialog confirmation={confirmation.confirmation} respond={confirmation.respond} />}
      {runs.copyResult && <CopyResultDialog result={runs.copyResult} close={() => runs.setCopyResult(null)} />}
    </div>
  );
}

export default App;
