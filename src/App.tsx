import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import {
  Activity, Boxes, ChevronRight, Copy, Folder, FolderOpen,
  Info, LayoutDashboard, Link2, Monitor, Moon, Pencil, Play, Plus, Rocket, Square, Sun, Terminal, Trash2, X,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/jetbrains-mono";
import ignitionIcon from "../src-tauri/icons/128x128.png";
import { groupAutomations, sortWorkflows, type Automation, type Step, type Workflow } from "./ordering";
import { preparePortCleanup, type PortConflict } from "./portCleanup";
import { LogStore, RunLog } from "./RunLog";
import { ActionEditor, WorkflowEditor, type ActionForm, type WorkflowForm } from "./Editors";
import { WorkflowIcon } from "./WorkflowIcon";
import "./App.css";

type RunEvent = { run_id: string } & (
  | { kind: "stdout" | "stderr" | "background" | "finished" | "failed" | "stopped"; message: string }
  | { kind: "step_started" | "step_finished"; automation_id: number; step_index: number; run_count?: number }
);
type Execution = { id: string; workflowId: number; name: string; status: "starting" | "running" | "background" | "stopping" | "finished" | "failed" | "stopped"; activeSteps: Record<number, number> };

function formatBuildDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

function isActive(execution: Execution) {
  return ["starting", "running", "background", "stopping"].includes(execution.status);
}

function App() {
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [actionForm, setActionForm] = useState<ActionForm | null>(null);
  const [workflowForm, setWorkflowForm] = useState<WorkflowForm | null>(null);
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [logStore] = useState(() => new LogStore());
  const knownRuns = useRef(new Set<string>());
  const [theme, setTheme] = useState<"light" | "dark">(() => window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const themeOverridden = useRef(false);
  const [stopId, setStopId] = useState<string | null>(null);
  const stopDialog = useRef<HTMLDialogElement>(null);
  const cancelStopButton = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [portConflicts, setPortConflicts] = useState<PortConflict[] | null>(null);
  const [portError, setPortError] = useState("");
  const [portRefresh, setPortRefresh] = useState(0);
  const [stoppingPort, setStoppingPort] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const stopExecution = executions.find((execution) => execution.id === stopId);
  const activeCount = executions.filter(isActive).length;
  const portKey = [...new Set(automations.flatMap((item) => item.ports))].sort((a, b) => a - b).join(",");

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
        const result = ports.length ? await invoke<PortConflict[]>("check_ports", { ports }) : [];
        if (!disposed) { setPortConflicts(result); setPortError(""); }
      } catch (reason) {
        if (!disposed) { setPortConflicts(null); setPortError(String(reason)); }
      } finally { checking = false; }
    }
    void check();
    const timer = window.setInterval(() => void check(), 10000);
    return () => { disposed = true; window.clearInterval(timer); };
  }, [portKey, portRefresh]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const change = (event: MediaQueryListEvent) => { if (!themeOverridden.current) setTheme(event.matches ? "dark" : "light"); };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    themeOverridden.current = true;
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }

  useEffect(() => {
    if (stopId && stopDialog.current && !stopDialog.current.open) {
      stopDialog.current.showModal();
      cancelStopButton.current?.focus();
    }
  }, [stopId]);

  async function refresh() {
    const [actions, buttons] = await Promise.all([
      invoke<Automation[]>("list_automations"),
      invoke<Workflow[]>("list_workflows"),
    ]);
    setAutomations((previous) => actions.map((action) => {
      const current = previous.find((item) => item.id === action.id);
      return current ? { ...action, run_count: Math.max(action.run_count, current.run_count) } : action;
    }));
    setWorkflows((previous) => buttons.map((button) => {
      const current = previous.find((item) => item.id === button.id);
      return current ? { ...button, run_count: Math.max(button.run_count, current.run_count) } : button;
    }));
  }

  useEffect(() => {
    let disposed = false;
    let unlisten: (() => void) | undefined;
    async function initialize() {
      try {
        const stop = await listen<RunEvent>("automation-output", ({ payload }) => {
          if (!knownRuns.current.has(payload.run_id)) return;
          if (!("automation_id" in payload)) {
            logStore.append(payload.run_id, { kind: payload.kind, message: payload.message });
            if (payload.kind === "stdout" || payload.kind === "stderr") return;
          }
          if ("automation_id" in payload && payload.run_count !== undefined) {
            const count = payload.run_count;
            setAutomations((previous) => previous.map((item) => item.id === payload.automation_id ? { ...item, run_count: Math.max(item.run_count, count) } : item));
          }
          setExecutions((previous) => previous.map((execution) => {
            if (execution.id !== payload.run_id) return execution;
            if ("automation_id" in payload) {
              if (!isActive(execution)) return execution;
              const activeSteps = { ...execution.activeSteps };
              if (payload.kind === "step_started") activeSteps[payload.step_index] = payload.automation_id;
              else delete activeSteps[payload.step_index];
              return { ...execution, activeSteps };
            }
            const finished = payload.kind === "finished" || payload.kind === "failed" || payload.kind === "stopped";
            return {
              ...execution,
              status: payload.kind === "finished" || payload.kind === "failed" || payload.kind === "stopped"
                ? payload.kind
                : payload.kind === "background" && execution.status !== "stopping" ? "background" : execution.status,
              activeSteps: finished ? {} : execution.activeSteps,
            };
          }));
        });
        if (disposed) { stop(); return; }
        unlisten = stop;
        const [actions, buttons] = await Promise.all([
          invoke<Automation[]>("list_automations"), invoke<Workflow[]>("list_workflows"),
        ]);
        if (!disposed) { setAutomations(actions); setWorkflows(buttons); }
      } catch (reason) {
        if (!disposed) setError(`Não foi possível iniciar o painel: ${String(reason)}`);
      }
    }
    void initialize();
    return () => { disposed = true; unlisten?.(); };
  }, [logStore]);

  function openAction(automation?: Automation) {
    setError("");
    setActionForm(automation ? { ...automation, ports: automation.ports.join(", ") } : { id: null, name: "", command: "", directory: "", ports: "" });
  }

  function openWorkflow(workflow?: Workflow) {
    setError("");
    setWorkflowForm(workflow
      ? { ...workflow, steps: workflow.steps.map((step) => ({ ...step })) }
      : { id: null, name: "", icon: "rocket", steps: [] });
  }

  async function saveAction(event: FormEvent) {
    event.preventDefault();
    if (!actionForm) return;
    const parts = actionForm.ports.trim() ? actionForm.ports.split(",").map((part) => part.trim()) : [];
    if (parts.some((part) => !/^\d+$/.test(part) || Number(part) < 1 || Number(part) > 65535)) {
      setError("Informe portas TCP entre 1 e 65535, separadas por vírgula.");
      return;
    }
    setBusy(true); setError("");
    try {
      await invoke("save_automation", { input: { ...actionForm, ports: parts.map(Number) } });
      await refresh();
      setActionForm(null);
    } catch (reason) {
      setError(`Não foi possível salvar: ${String(reason)}`);
    } finally { setBusy(false); }
  }

  async function saveWorkflow(event: FormEvent) {
    event.preventDefault();
    if (!workflowForm) return;
    if (!workflowForm.steps.length) { setError("Adicione pelo menos uma automação ao botão."); return; }
    setBusy(true); setError("");
    try {
      await invoke("save_workflow", { input: workflowForm });
      await refresh();
      setWorkflowForm(null);
    } catch (reason) {
      setError(`Não foi possível salvar: ${String(reason)}`);
    } finally { setBusy(false); }
  }

  async function remove(kind: "automation" | "workflow", item: Automation | Workflow) {
    const label = kind === "workflow" ? "botão" : "automação";
    if (!window.confirm(`Excluir ${label} "${item.name}"?`)) return;
    setError("");
    try {
      await invoke(`delete_${kind}`, { id: item.id });
      await refresh();
    } catch (reason) { setError(`Não foi possível excluir: ${String(reason)}`); }
  }

  async function run(workflow: Workflow) {
    const id = crypto.randomUUID();
    knownRuns.current.add(id);
    setError("");
    setExecutions((previous) => [{ id, workflowId: workflow.id, name: workflow.name, status: "starting", activeSteps: {} }, ...previous]);
    try {
      const count = await invoke<number>("run_workflow", { id: workflow.id, runId: id });
      setWorkflows((previous) => previous.map((item) => item.id === workflow.id ? { ...item, run_count: Math.max(item.run_count, count) } : item));
      setExecutions((previous) => previous.map((execution) => execution.id === id && execution.status === "starting" ? { ...execution, status: "running" } : execution));
    }
    catch (reason) {
      logStore.append(id, { kind: "failed", message: `Não foi possível executar: ${String(reason)}` });
      setExecutions((previous) => previous.map((execution) => execution.id === id
        ? { ...execution, status: "failed" }
        : execution));
      setPortRefresh((value) => value + 1);
    }
  }

  async function startWithPortCleanup(workflow: Workflow, workflowPorts: number[]) {
    setStoppingPort(true);
    setError("");
    try {
      const ready = await preparePortCleanup(
        async () => {
          const current = await invoke<PortConflict[]>("check_ports", { ports: workflowPorts });
          setPortConflicts((previous) => [...(previous ?? []).filter((item) => !workflowPorts.includes(item.port)), ...current]);
          return current;
        },
        (item) => invoke("stop_port_process", { workflowId: workflow.id, port: item.port, pid: item.pid, started: item.started }),
        (current) => {
          const description = current.map((item) => `${item.addresses.join(", ")}:${item.port} — ${item.name} (PID ${item.pid})`).join("\n");
          return window.confirm(`Os processos abaixo estão usando portas configuradas neste botão:\n\n${description}\n\nEles podem pertencer a outros programas. Encerrá-los à força pode causar perda de dados. Encerrar esses processos e iniciar?`);
        },
      );
      if (ready) await run(workflow);
    } catch (reason) {
      setError(`Não foi possível preparar a execução: ${String(reason)}`);
    } finally {
      setStoppingPort(false);
      setPortRefresh((value) => value + 1);
    }
  }

  async function stop(execution: Execution) {
    setStopId(null);
    setError("");
    setExecutions((previous) => previous.map((item) => item.id === execution.id ? { ...item, status: "stopping" } : item));
    try {
      await invoke("stop_workflow", { runId: execution.id });
    } catch (reason) {
      setError(`Não foi possível parar "${execution.name}": ${String(reason)}`);
      setExecutions((previous) => previous.map((item) => item.id === execution.id && item.status === "stopping" ? { ...item, status: execution.status } : item));
    }
  }

  async function stopPort(workflow: Workflow, conflict: PortConflict) {
    if (!conflict.started) return;
    if (!window.confirm(`A porta TCP ${conflict.port} (${conflict.addresses.join(", ")}) está em uso por ${conflict.name} (PID ${conflict.pid}).\n\nEsse processo pode pertencer a outro programa. Encerrá-lo à força pode causar perda de dados. Deseja continuar?`)) return;
    setStoppingPort(true);
    setError("");
    try {
      await invoke("stop_port_process", { workflowId: workflow.id, port: conflict.port, pid: conflict.pid, started: conflict.started });
    } catch (reason) {
      setError(`Não foi possível encerrar o processo: ${String(reason)}`);
    } finally {
      setStoppingPort(false);
      setPortRefresh((value) => value + 1);
    }
  }

  async function copyLog(execution: Execution) {
    setError("");
    setCopiedId(null);
    try {
      await invoke("copy_output", { text: logStore.get(execution.id).map((line) => line.message).join("\n") });
      setCopiedId(execution.id);
    } catch (reason) {
      setError(`Não foi possível copiar a saída: ${String(reason)}`);
    }
  }

  function setStep(index: number, patch: Partial<Step>) {
    if (!workflowForm) return;
    setWorkflowForm({ ...workflowForm, steps: workflowForm.steps.map((step, i) => i === index ? { ...step, ...patch } : step) });
  }

  function moveStep(index: number, delta: number) {
    if (!workflowForm) return;
    const steps = [...workflowForm.steps];
    const other = index + delta;
    if (other < 0 || other >= steps.length) return;
    [steps[index], steps[other]] = [steps[other], steps[index]];
    setWorkflowForm({ ...workflowForm, steps });
  }

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !workflowForm) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 512_000) {
      setError("Escolha uma imagem PNG, JPEG ou WebP de até 500 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        setWorkflowForm((current) => current ? { ...current, icon: result } : current);
        setError("");
      }
    };
    reader.onerror = () => setError("Não foi possível ler a imagem selecionada.");
    reader.readAsDataURL(file);
  }

  const activeWorkflowIds = new Set(executions.filter(isActive).map((execution) => execution.workflowId));
  const activeAutomationIds = new Set(executions.filter(isActive).flatMap((execution) => Object.values(execution.activeSteps)));
  const sortedWorkflows = sortWorkflows(workflows, activeWorkflowIds);
  const groupedAutomations = groupAutomations(automations, sortedWorkflows, activeAutomationIds);
  const unlinkedActive = groupedAutomations.unlinked.some((automation) => activeAutomationIds.has(automation.id));

  function automationRow(automation: Automation) {
    const running = activeAutomationIds.has(automation.id);
    const linked = sortedWorkflows.filter((workflow) => workflow.steps.some((step) => step.automation_id === automation.id));
    return <li className={`automation-row${running ? " is-running" : ""}`} key={automation.id}>
      <div className="card-icon"><Terminal size={20} /></div><div className="automation-info"><div className="automation-title"><strong>{automation.name}</strong>{running && <span className="running-badge"><span className="running-dot" /> Em execução</span>}</div><code>{automation.command}</code><small><Folder size={13} /> {automation.directory || "Diretório padrão"}</small></div>
      <div className="automation-meta">{linked.map((workflow) => <span className="link-chip" key={workflow.id}><Link2 size={12} /> {workflow.name}</span>)}</div>
      <div className="card-actions"><button type="button" title="Editar" aria-label={`Editar automação ${automation.name}`} onClick={() => openAction(automation)}><Pencil size={15} /></button><button type="button" className="delete-icon" title="Excluir" aria-label={`Excluir automação ${automation.name}`} onClick={() => void remove("automation", automation)}><Trash2 size={15} /></button></div>
    </li>;
  }

  function unlinkedGroup() {
    return <div className={`automation-group${unlinkedActive ? " is-running" : ""}`}><h3>Sem botão vinculado {unlinkedActive && <span className="running-badge"><span className="running-dot" /> Em execução</span>}</h3><ul className="automation-list">{groupedAutomations.unlinked.map(automationRow)}</ul></div>;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><img className="brand-mark" src={ignitionIcon} alt="" /><div className="brand-text"><strong>ignition</strong><span>WORKSPACE CONTROL</span></div></div>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Workspace"><div className="nav-item active" aria-current="page" aria-label="Painel" title="Painel"><Boxes size={18} /><span className="nav-text">Painel</span><span className="nav-count">{workflows.length}</span></div></nav>
        <div className="sidebar-bottom">
          <details className="app-info">
            <summary title="Informações do aplicativo"><Info size={18} aria-hidden="true" /><span>Informações do aplicativo</span></summary>
            <dl className="app-info-list">
              <div><dt>Versão</dt><dd>{__APP_VERSION__}</dd></div>
              <div><dt>Build da interface</dt><dd>{__BUILD_DATE__ ? <time dateTime={__BUILD_DATE__}>{formatBuildDate(__BUILD_DATE__)}</time> : "Desenvolvimento"}</dd></div>
              <div title="Data de modificação mais recente dos arquivos fonte no momento do build ou início do servidor de desenvolvimento."><dt>Última alteração nos fontes</dt><dd>{__LAST_SOURCE_CHANGE__ ? <time dateTime={__LAST_SOURCE_CHANGE__}>{formatBuildDate(__LAST_SOURCE_CHANGE__)}</time> : "Indisponível"}</dd></div>
              <div title="Data do último commit que alterou código; alterações não commitadas não estão incluídas."><dt>Último commit de código</dt><dd>{__LAST_CODE_COMMIT__ ? <time dateTime={__LAST_CODE_COMMIT__}>{formatBuildDate(__LAST_CODE_COMMIT__)}</time> : "Indisponível"}</dd></div>
            </dl>
          </details>
          <div className="environment" title="Ambiente local"><div className="local-icon"><Monitor size={20} aria-hidden="true" /></div><div className="environment-text"><strong>Ambiente local</strong><small>Seu espaço de trabalho</small></div></div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar"><nav aria-label="Você está em"><span className="breadcrumb-item"><FolderOpen size={16} aria-hidden="true" /> Workspace</span><ChevronRight size={14} aria-hidden="true" /><span className="breadcrumb-item breadcrumb-current"><LayoutDashboard size={16} aria-hidden="true" /><strong>Painel de ações</strong></span></nav><div className="topbar-actions"><div className="local-badge"><span /> LOCAL</div><button type="button" className="icon-button theme-toggle" aria-label="Alternar tema" title={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"} onClick={toggleTheme}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button></div></header>
        <div className="content">
          <section className="hero">
            <div className="hero-row">
              <div className="hero-intro"><div className="heading-icon hero-icon"><Rocket size={30} aria-hidden="true" /></div><div><div className="eyebrow"><span /> SEU CENTRO DE CONTROLE</div><h1>Seu trabalho, <em>em movimento.</em></h1><p>Um clique para executar as etapas do seu ambiente de trabalho.</p></div></div>
              <button type="button" className="primary" onClick={() => openWorkflow()}><Plus size={17} /> Novo botão de ação</button>
            </div>
          </section>
          {error && !actionForm && !workflowForm && <div className="alert" role="alert">{error}<button type="button" aria-label="Dispensar erro" onClick={() => setError("")}><X size={16} /></button></div>}
          <section className="overview" aria-label="Resumo do workspace">
            <div className="stat-tile"><div className="overview-icon overview-workflows"><Boxes size={28} aria-hidden="true" /></div><div><strong>{workflows.length}</strong><span>Botões de ação</span><p>Combine automações reutilizáveis em sequências.</p></div></div>
            <div className="stat-tile"><div className="overview-icon overview-automations"><Terminal size={28} aria-hidden="true" /></div><div><strong>{automations.length}</strong><span>Automações</span><p>Cadastre uma vez, reutilize em vários botões.</p></div></div>
            <div className="stat-tile"><div className="overview-icon overview-active"><Activity size={28} aria-hidden="true" /></div><div><strong>{activeCount}</strong><span>Em execução</span><p>{activeCount ? "Processos ativos agora." : "Nenhum processo ativo."}</p></div></div>
          </section>
          <section className="section" aria-labelledby="buttons-title">
            <div className="section-heading"><div className="heading-content"><div className="heading-icon"><Boxes size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">PAINEL</div><h2 id="buttons-title">Seus botões <span>{workflows.length}</span></h2><p>Inicie uma sequência com um clique.</p></div></div></div>
            {workflows.length === 0 && <div className="empty">
              <div className="empty-icon"><Rocket size={24} /></div><h3>Crie seu primeiro botão</h3>
              <p>Cadastre automações na biblioteca abaixo e reúna quantas quiser em um botão de ação.</p>
              <button type="button" className="secondary" onClick={() => openWorkflow()}><Plus size={16} /> Criar botão</button>
            </div>}
            <div className="cards">
              {sortedWorkflows.map((workflow) => {
                const execution = executions.find((item) => item.workflowId === workflow.id && isActive(item));
                const running = Boolean(execution);
                const workflowAutomations = automations.filter((item) => workflow.steps.some((step) => step.automation_id === item.id));
                const workflowPorts = [...new Set(workflowAutomations.flatMap((item) => item.ports))];
                const conflicts = (portConflicts ?? []).filter((item) => workflowPorts.includes(item.port));
                return <article className={`card workflow-card${running ? " is-running" : ""}`} key={workflow.id}>
                <div className="card-top"><div className="workflow-icon"><WorkflowIcon icon={workflow.icon} /></div><div className="card-actions">
                  <button type="button" aria-label={`Editar ${workflow.name}`} title="Editar" onClick={() => openWorkflow(workflow)}><Pencil size={15} /></button>
                  <button type="button" className="delete-icon" aria-label={`Excluir ${workflow.name}`} title="Excluir" disabled={running} onClick={() => void remove("workflow", workflow)}><Trash2 size={15} /></button>
                </div></div>
                <div className="card-info"><h3>{workflow.name}</h3><p className="card-description"><Link2 size={14} /> {workflow.steps.length} {workflow.steps.length === 1 ? "automação vinculada" : "automações vinculadas"}</p></div>
                {workflowPorts.length > 0 && <div className="port-status">
                  <strong>Portas TCP: {workflowPorts.join(", ")}</strong>
                  {portError ? <p role="alert">Não foi possível verificar: {portError}</p> : portConflicts === null ? <p>Verificando portas...</p> : conflicts.length === 0 ? <p>Portas disponíveis na última verificação.</p> : conflicts.map((conflict) => <div className="port-conflict" key={`${conflict.port}-${conflict.pid}`}><span>{conflict.addresses.join(", ")}:{conflict.port} — {conflict.name} (PID {conflict.pid})</span>{!running && <button type="button" className="stop-button" disabled={!conflict.started || stoppingPort} title={!conflict.started ? "Processo inacessível" : "Encerrar processo que usa esta porta"} onClick={() => void stopPort(workflow, conflict)}><Square size={13} /> Encerrar processo</button>}</div>)}
                  <button type="button" className="port-refresh" onClick={() => setPortRefresh((value) => value + 1)}>Verificar novamente</button>
                </div>}
                {!workflowPorts.length && <div className="port-status"><strong>Portas não configuradas</strong><p>O Ignition não pode verificar conflitos antes de iniciar. Configure as portas na automação que inicia o servidor.</p><details><summary>Configurar portas</summary>{workflowAutomations.map((automation) => <button key={automation.id} type="button" className="port-refresh configure-port" onClick={() => openAction(automation)}>{automation.name}</button>)}</details></div>}
                <div className="card-footer"><span className={`status-chip${running ? " running" : conflicts.length ? " conflict" : ""}`}><span className={running ? "running-dot" : "status-dot"} /> {running ? "Em execução" : conflicts.length ? "Porta ocupada" : workflowPorts.length > 0 && portError ? "Verificação indisponível" : workflowPorts.length > 0 && portConflicts === null ? "Verificando" : "Parado"}</span>
                  {execution ? <button type="button" className="stop-button" disabled={execution.status === "starting" || execution.status === "stopping"} onClick={() => setStopId(execution.id)}><Square size={13} fill="currentColor" /> Parar</button> : <button type="button" className="primary small" disabled={stoppingPort || (workflowPorts.length > 0 && portConflicts === null)} onClick={() => {
                    if (workflowPorts.length && conflicts.length) void startWithPortCleanup(workflow, workflowPorts);
                    else if (workflowPorts.length || window.confirm("Este botão não tem portas TCP configuradas. Não é possível verificar se já existe um servidor em execução. Deseja iniciar sem essa verificação?")) void run(workflow);
                  }}><Play size={13} fill="currentColor" /> {conflicts.length ? "Encerrar e iniciar" : "Executar"}</button>}
                </div>
              </article>; })}
              <button type="button" className="new-card" onClick={() => openWorkflow()}><span><Plus size={20} /></span>Novo botão de ação</button>
            </div>
          </section>
          <section className="section" aria-labelledby="automations-title">
            <div className="section-heading split-heading"><div className="heading-content"><div className="heading-icon"><Terminal size={24} aria-hidden="true" /></div><div><div className="eyebrow muted">BIBLIOTECA</div><h2 id="automations-title">Automações <span>{automations.length}</span></h2><p>Cadastre comandos uma vez e reutilize em vários botões.</p></div></div><button type="button" className="secondary" onClick={() => openAction()}><Plus size={16} /> Nova automação</button></div>
            {automations.length === 0 ? <div className="library-empty">Nenhuma automação cadastrada. Comece criando um comando.</div> :
              <div className="automation-groups">
                {unlinkedActive && unlinkedGroup()}
                {groupedAutomations.groups.map(({ workflow, automations: items, active }) => <div className={`automation-group${active ? " is-running" : ""}`} key={workflow.id}><h3>{workflow.name} {active && <span className="running-badge"><span className="running-dot" /> Em execução</span>}</h3><ul className="automation-list">{items.map(automationRow)}</ul></div>)}
                {!unlinkedActive && groupedAutomations.unlinked.length > 0 && unlinkedGroup()}
              </div>}
          </section>
          <section className="activity" aria-labelledby="output-title">
            <div className="activity-heading"><div><Terminal size={17} /><h2 id="output-title">Saídas das execuções</h2></div><span className="activity-state" aria-live="polite">{activeCount > 0 ? <><span className="running-dot" /> {activeCount} EM EXECUÇÃO</> : "NENHUMA EXECUÇÃO"}</span></div>
            {activeCount === 0 && <div className="output-empty">Nenhuma execução em andamento. Use <strong>Executar</strong> em um dos botões acima.</div>}
            {executions.map((execution) => {
              const names = Object.values(execution.activeSteps).map((id) => automations.find((item) => item.id === id)?.name).filter((name): name is string => Boolean(name));
              return <div className="execution" key={execution.id}>
                <div className="execution-heading"><strong>{execution.name}</strong><span className={execution.status === "failed" ? "execution-error" : ""}>#{execution.id.slice(0, 8)} · {{ starting: "Iniciando", running: "Em execução", background: "Processos ativos", stopping: "Parando", finished: "Concluída", failed: "Falhou", stopped: "Interrompida" }[execution.status]}</span>
                  {copiedId === execution.id && <span role="status">Saída copiada</span>}<button type="button" className="icon-button copy-output" aria-label={`Copiar saída de ${execution.name}`} title="Copiar saída" onClick={() => void copyLog(execution)}><Copy size={15} /></button>
                  {isActive(execution) ? <button type="button" className="stop-button" disabled={execution.status === "starting" || execution.status === "stopping"} onClick={() => setStopId(execution.id)}><Square size={13} fill="currentColor" /> Parar</button> :
                    <button type="button" className="icon-button" aria-label={`Remover saída de ${execution.name}`} title="Remover saída" onClick={() => { knownRuns.current.delete(execution.id); logStore.remove(execution.id); setExecutions((previous) => previous.filter((item) => item.id !== execution.id)); }}><X size={15} /></button>}
                </div>
                <details open><summary><ChevronRight size={14} /> {names.length ? names.join(" · ") : "Saída da execução"}</summary><RunLog id={execution.id} name={execution.name} active={isActive(execution)} store={logStore} /></details>
              </div>;
            })}
          </section>
          <footer><span>Feito para simplificar sua rotina.</span><span>IGNITION</span></footer>
        </div>
      </main>
      {stopId && stopExecution && <dialog ref={stopDialog} className="modal stop-dialog" role="alertdialog" aria-modal="true" aria-labelledby="stop-title" aria-describedby="stop-description" onCancel={() => setStopId(null)} onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); setStopId(null); } }}>
        <div className="modal-header"><div><div className="eyebrow muted">EXECUÇÃO</div><h2 id="stop-title">Parar execução?</h2></div><button className="icon-button" aria-label="Fechar" onClick={() => setStopId(null)}><X size={19} /></button></div>
        <p id="stop-description">Os processos iniciados por <strong>{stopExecution.name}</strong> serão encerrados à força. Dados não salvos podem ser perdidos.</p>
        {!isActive(stopExecution) && <div className="form-note">Esta execução já foi finalizada.</div>}
        <div className="modal-actions"><button ref={cancelStopButton} type="button" className="secondary" onClick={() => setStopId(null)}>Cancelar</button><button type="button" className="danger" disabled={stopExecution.status !== "running" && stopExecution.status !== "background"} onClick={() => void stop(stopExecution)}>Parar execução</button></div>
      </dialog>}
      {actionForm && <ActionEditor actionForm={actionForm} setActionForm={setActionForm} busy={busy} error={error} saveAction={saveAction} />}
      {workflowForm && <WorkflowEditor workflowForm={workflowForm} setWorkflowForm={setWorkflowForm} automations={automations} busy={busy} error={error} saveWorkflow={saveWorkflow} chooseImage={chooseImage} setStep={setStep} moveStep={moveStep} />}
    </div>
  );
}

export default App;
