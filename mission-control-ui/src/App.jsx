import MissionAnalytics from "./MissionAnalytics";
import MissionIntelligence from "./MissionIntelligence";
import CommandCenter from "./CommandCenter";
import AICommandConsole from "./AICommandConsole";
import MissionShortcuts from "./MissionShortcuts";
import MissionDetailExplorer from "./MissionDetailExplorer";
import MissionMemoryVault from "./MissionMemoryVault";
import MissionExportCenter from "./MissionExportCenter";
import MissionActivityReplay from "./MissionActivityReplay";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Command,
  Cpu,
  Database,
  Orbit,
  Play,
  RefreshCw,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
  FileText,
  Download,
  Copy,
  Check,
  XCircle,
  RotateCcw,
} from "lucide-react";

import "./App.css";

const API = "/api";

// MISSION TEMPLATES
const missionTemplates = [
  {
    title: "AI Research",
    icon: "🧠",
    objective:
      "Research the latest developments in Artificial Intelligence, explain important trends, applications, challenges, and future opportunities. Prepare a structured research report.",
  },
  {
    title: "Study Roadmap",
    icon: "🎓",
    objective:
      "Create a beginner-friendly learning roadmap for Artificial Intelligence and Data Science, including topics, practical projects, resources, and a weekly study schedule.",
  },
  {
    title: "Project Planning",
    icon: "🚀",
    objective:
      "Create a complete software project plan including the problem statement, proposed solution, technology stack, architecture, development phases, and testing strategy.",
  },
  {
    title: "Career Intelligence",
    icon: "💼",
    objective:
      "Analyze the skills required for a Junior Data Scientist role and create a practical career preparation roadmap with technical skills, projects, interview preparation, and milestones.",
  },
];

const agents = [
  { name: "Planner", icon: BrainCircuit, color: "cyan" },
  { name: "Researcher", icon: Search, color: "purple" },
  { name: "Writer", icon: Sparkles, color: "blue" },
  { name: "Verifier", icon: ShieldCheck, color: "green" },
];

function getTaskId(task) {
  return task?.task_id ?? task?.id ?? task?.taskId;
}

function getTaskName(task) {
  return task?.task ?? task?.title ?? task?.description ?? "Untitled mission";
}

function getStatus(task) {
  return String(task?.status ?? "queued").toLowerCase();
}

function getProgress(task) {
  const value =
    task?.progress_percent ??
    task?.progress?.progress_percent ??
    task?.progress ??
    0;

  return Math.max(0, Math.min(100, Number(value) || 0));
}

function getAgentStatus(task, agentName) {
  if (!task) return "WAITING";

  let progressData =
    task.progress_json ??
    task.progress_details ??
    task.progress ??
    {};

  if (typeof progressData === "string") {
    try {
      progressData = JSON.parse(progressData);
    } catch {
      progressData = {};
    }
  }

  if (
    progressData?.progress &&
    typeof progressData.progress === "object"
  ) {
    progressData = {
      ...progressData,
      ...progressData.progress,
    };
  }

  const completedAgents = (
    progressData.completed_agents ??
    task.completed_agents ??
    []
  ).map((name) =>
    String(name).toLowerCase().replace(" agent", "").trim()
  );

  const currentAgent = String(
    progressData.current_agent ??
      task.current_agent ??
      ""
  )
    .toLowerCase()
    .replace(" agent", "")
    .trim();

  const normalizedName = agentName.toLowerCase();

  if (
    completedAgents.includes(normalizedName) ||
    currentAgent === "completed" ||
    ["completed", "complete", "success", "done"].includes(
      getStatus(task)
    )
  ) {
    return "COMPLETED";
  }

  if (
    currentAgent.includes(normalizedName) ||
    currentAgent.includes(`${normalizedName} agent`)
  ) {
    return "WORKING";
  }

  return "WAITING";
}

function normalizeTaskResponse(data) {
  if (data?.task && typeof data.task === "object") {
    return { ...data.task };
  }

  return data ?? {};
}

function getMissionReport(task) {
  const result = task?.result_json ?? task?.result ?? {};

  let parsedResult = result;

  if (typeof parsedResult === "string") {
    try {
      parsedResult = JSON.parse(parsedResult);
    } catch {
      parsedResult = {};
    }
  }

  return (
    parsedResult?.final_report ??
    parsedResult?.writer?.report ??
    task?.final_report ??
    task?.report ??
    ""
  );
}

function renderInline(text) {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index}>
          {part.slice(2, -2)}
        </strong>
      );
    }

    return part;
  });
}

function renderReport(report) {
  if (!report) return null;

  return report.split("\n").map((line, index) => {
    const trimmed = line.trim();

    if (!trimmed) {
      return <div key={index} style={{ height: 8 }} />;
    }

    if (trimmed.startsWith("# ")) {
      return (
        <h2 key={index} className="mission-report-title">
          {renderInline(trimmed.replace(/^# /, ""))}
        </h2>
      );
    }

    if (trimmed.startsWith("## ")) {
      return (
        <h3 key={index} className="mission-report-heading">
          {renderInline(trimmed.replace(/^## /, ""))}
        </h3>
      );
    }

    if (trimmed.startsWith("### ")) {
      return (
        <h4 key={index} className="mission-report-subheading">
          {renderInline(trimmed.replace(/^### /, ""))}
        </h4>
      );
    }

    if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
      return (
        <div key={index} className="mission-report-bullet">
          <span>◆</span>
          <p>{renderInline(trimmed.slice(2))}</p>
        </div>
      );
    }

    if (/^\d+\.\s/.test(trimmed)) {
      return (
        <div key={index} className="mission-report-numbered">
          {renderInline(trimmed)}
        </div>
      );
    }

    return (
      <p key={index} className="mission-report-paragraph">
        {renderInline(trimmed)}
      </p>
    );
  });
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [mission, setMission] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [deadline, setDeadline] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [time, setTime] = useState(new Date());
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);

    return () => clearInterval(timer);
  }, []);

  async function loadTasks() {
    try {
      const response = await fetch(`${API}/tasks`);

      if (!response.ok) {
        throw new Error("Could not load missions");
      }

      const data = await response.json();

      const list = Array.isArray(data)
        ? data
        : data.tasks ?? data.items ?? [];

      setTasks(list);
    } catch {
      setError(
        "Backend connection unavailable. Make sure FastAPI is running."
      );
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  // LIVE MISSION POLLING
  useEffect(() => {
    if (!activeTask) return;

    const id = getTaskId(activeTask);

    if (!id) return;

    const timer = setInterval(async () => {
      try {
        const response = await fetch(
          `${API}/tasks/${id}/progress`
        );

        if (!response.ok) return;

        const data = await response.json();
        const progressTask = normalizeTaskResponse(data);

        const currentStatus = String(
          progressTask.status ?? data.status ?? ""
        ).toLowerCase();

        setActiveTask((previous) => ({
          ...previous,
          ...progressTask,
          progress:
            progressTask.progress ??
            data.progress ??
            previous?.progress,
          status:
            progressTask.status ??
            data.status ??
            previous?.status,
        }));

        await loadTasks();

        const terminalStatuses = [
          "completed",
          "complete",
          "success",
          "done",
          "failed",
          "cancelled",
        ];

        if (terminalStatuses.includes(currentStatus)) {
          clearInterval(timer);

          const detailResponse = await fetch(
            `${API}/tasks/${id}`
          );

          if (detailResponse.ok) {
            const detailData = await detailResponse.json();
            const fullTask = normalizeTaskResponse(detailData);

            setActiveTask((previous) => ({
              ...previous,
              ...fullTask,
            }));
          }

          await loadTasks();
        }
      } catch {
        // Continue polling while backend is available.
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [activeTask?.task_id, activeTask?.id]);

  // LAUNCH MISSION
  async function launchMission(event) {
    event.preventDefault();

    if (!mission.trim()) {
      setError("Enter a mission objective first.");
      return;
    }

    setLoading(true);
    setError("");
    setCopyStatus("");

    try {
      const response = await fetch(`${API}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          task: mission.trim(),
          priority,
          deadline: deadline || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Mission launch failed"
        );
      }

      const createdTask = normalizeTaskResponse(data);

      const created = {
        ...createdTask,
        task: createdTask.task ?? mission.trim(),
        status: createdTask.status ?? "running",
        progress: createdTask.progress ?? 0,
      };

      setActiveTask(created);
      setMission("");
      setDeadline("");

      await loadTasks();
    } catch (err) {
      setError(
        err.message ||
          "Unable to launch mission. Check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  // OPEN MISSION FROM ARCHIVE
  async function openMission(task) {
    setActiveTask(task);
    setCopyStatus("");
    setError("");

    const id = getTaskId(task);

    if (!id) return;

    try {
      const response = await fetch(`${API}/tasks/${id}`);

      if (!response.ok) return;

      const data = await response.json();
      const fullTask = normalizeTaskResponse(data);

      setActiveTask((previous) => ({
        ...previous,
        ...fullTask,
      }));
    } catch {
      // Archive item remains selectable.
    }
  }

  // CANCEL MISSION
  async function cancelMission() {
    const id = getTaskId(activeTask);

    if (!id) return;

    setActionLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/tasks/${id}/cancel`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Could not cancel mission"
        );
      }

      setActiveTask((previous) => ({
        ...previous,
        status: "cancelled",
        progress: {
          current_agent: "Cancelled",
          completed_agents: [],
          total_agents: 4,
          progress_percent: getProgress(previous),
        },
      }));

      await loadTasks();
    } catch (err) {
      setError(
        err.message || "Mission cancellation failed."
      );
    } finally {
      setActionLoading(false);
    }
  }

  // RETRY MISSION
  async function retryMission() {
    const id = getTaskId(activeTask);

    if (!id) return;

    setActionLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/tasks/${id}/retry`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Could not retry mission"
        );
      }

      const newTask = {
        ...activeTask,
        id: data.task_id,
        task_id: data.task_id,
        status: "running",
        progress: {
          current_agent: "Planner Agent",
          completed_agents: [],
          total_agents: 4,
          progress_percent: 0,
        },
        progress_json: null,
        result_json: null,
        final_report: null,
        report: null,
      };

      setActiveTask(newTask);
      setCopyStatus("");

      await loadTasks();
    } catch (err) {
      setError(
        err.message || "Mission retry failed."
      );
    } finally {
      setActionLoading(false);
    }
  }

  // DOWNLOAD REPORT
  function downloadReport() {
    if (!missionReport) return;

    const blob = new Blob([missionReport], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const safeName = getTaskName(activeTask)
      .replace(/[^a-z0-9-_ ]/gi, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 60);

    link.href = url;
    link.download = `${safeName || "mission-report"}.md`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // COPY REPORT
  async function copyReport() {
    if (!missionReport) return;

    try {
      await navigator.clipboard.writeText(missionReport);

      setCopyStatus("Report copied successfully!");
    } catch {
      setCopyStatus(
        "Clipboard access was blocked. Please select and copy the report manually."
      );
    }
  }

  const filteredTasks = tasks.filter((task) =>
    getTaskName(task)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const completed = tasks.filter((task) =>
    ["completed", "complete", "success", "done"].includes(
      getStatus(task)
    )
  ).length;

  const running = tasks.filter((task) =>
    ["running", "in_progress", "processing"].includes(
      getStatus(task)
    )
  ).length;

  const activeProgress = getProgress(activeTask);
  const activeStatus = getStatus(activeTask ?? {});
  const missionReport = getMissionReport(activeTask);

  const canCancel = activeStatus === "running";

  const canRetry = [
    "failed",
    "cancelled",
  ].includes(activeStatus);

  return (
    <div className="universe">
      <div className="starfield" />
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Orbit size={25} />
          </div>

          <div>
            <h2>
              MISSION<span>CONTROL</span>
            </h2>
            <p>INTELLIGENCE SYSTEM</p>
          </div>
        </div>

        <div className="sidebar-label">
          COMMAND CENTER
        </div>

        <a className="nav-item active" href="#overview">
          <Activity size={17} />
          <span>Overview</span>
          <span className="nav-indicator" />
        </a>

        <a className="nav-item" href="#launch">
          <Rocket size={17} />
          <span>Launch Mission</span>
        </a>

        <a className="nav-item" href="#archive">
          <Database size={17} />
          <span>Mission Archive</span>
        </a>

        <a className="nav-item" href="#agents">
          <Bot size={17} />
          <span>Agent Network</span>
        </a>

        <div className="sidebar-bottom">
          <div className="system-card">
            <div className="system-card-top">
              <span className="live-dot" />
              SYSTEM ONLINE
            </div>

            <div className="system-line">
              <span>Core status</span>
              <strong>Operational</strong>
            </div>

            <div className="system-line">
              <span>AI network</span>
              <strong>Connected</strong>
            </div>

            <div className="system-line">
              <span>Local server</span>
              <strong>127.0.0.1</strong>
            </div>
          </div>

          <div className="profile">
            <div className="profile-avatar">MC</div>

            <div>
              <strong>Mission Operator</strong>
              <span>Command access</span>
            </div>

            <Zap size={16} className="profile-zap" />
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb">
            <span>MISSION CONTROL</span>
            <span className="breadcrumb-slash">/</span>
            <strong>OVERVIEW</strong>
          </div>

          <div className="topbar-right">
            <div className="clock">
              <span>{time.toLocaleTimeString()}</span>
              <small>LOCAL SYSTEM TIME</small>
            </div>

            <div className="top-status">
              <span className="live-dot" />
              ALL SYSTEMS NOMINAL
            </div>
          </div>
        </header>

        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              AUTONOMOUS INTELLIGENCE PLATFORM
            </div>

            <h1>
              Command the
              <br />
              <span>Impossible.</span>
            </h1>

            <p>
              One objective. Multiple intelligent agents.
              <br />
              Infinite possibilities.
            </p>

            <div className="hero-actions">
              <a className="primary-button" href="#launch">
                <Rocket size={17} />
                INITIATE MISSION
                <ArrowUpRight size={16} />
              </a>

              <a className="secondary-button" href="#archive">
                VIEW ARCHIVE
              </a>
            </div>

            <div className="hero-meta">
              <span>
                <span className="live-dot" />
                AI CORE ACTIVE
              </span>
              <span>VERSION 2.1.0</span>
            </div>
          </div>

          <div className="core-visual">
            <div className="core-label core-label-top">
              <span>NEURAL CORE</span>
              <strong>MC-01</strong>
            </div>

            <div className="orbit orbit-one">
              <div className="orbit-dot dot-cyan" />
            </div>

            <div className="orbit orbit-two">
              <div className="orbit-dot dot-purple" />
            </div>

            <div className="orbit orbit-three">
              <div className="orbit-dot dot-blue" />
            </div>

            <motion.div
              className="core-glow"
              animate={{
                scale: [1, 1.08, 1],
                opacity: [0.65, 1, 0.65],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
              }}
            />

            <motion.div
              className="core-sphere"
              animate={{ rotate: 360 }}
              transition={{
                duration: 35,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <div className="sphere-inner">
                <BrainCircuit
                  size={54}
                  strokeWidth={1.2}
                />
              </div>
            </motion.div>

            <div className="core-center">
              <span>AI</span>
            </div>

            <div className="core-label core-label-bottom">
              <span>PROCESSING</span>
              <strong>● ONLINE</strong>
            </div>

            <div className="floating-data data-one">
              <span>NEURAL LINK</span>
              <strong>CONNECTED</strong>
            </div>

            <div className="floating-data data-two">
              <span>AGENT SYNC</span>
              <strong>100%</strong>
            </div>
          </div>
        </section>

        <section className="stats-grid">
          <StatCard
            icon={Rocket}
            label="TOTAL MISSIONS"
            value={tasks.length}
            color="cyan"
            detail="Recorded operations"
          />

          <StatCard
            icon={Activity}
            label="ACTIVE MISSIONS"
            value={running}
            color="purple"
            detail="Currently executing"
          />

          <StatCard
            icon={CheckCircle2}
            label="COMPLETED"
            value={completed}
            color="green"
            detail="Successful operations"
          />

          <StatCard
            icon={Cpu}
            label="AGENT NETWORK"
            value="04"
            color="blue"
            detail="Intelligence modules"
          />
        </section>

        <section className="workspace-grid">
          <div className="panel mission-panel" id="launch">
            <PanelHeading
              icon={Rocket}
              title="MISSION LAUNCH"
              subtitle="Define your next objective"
              tag="NEW OPERATION"
            />

            <form
              onSubmit={launchMission}
              className="mission-form"
            >
              {/* MISSION TEMPLATES */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(2, minmax(0, 1fr))",
                  gap: 10,
                  marginBottom: 22,
                }}
              >
                {missionTemplates.map((template) => (
                  <motion.button
                    key={template.title}
                    type="button"
                    whileHover={{
                      y: -3,
                      borderColor:
                        "rgba(101, 230, 255, 0.55)",
                    }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setMission(template.objective);
                      setError("");
                    }}
                    style={{
                      padding: "13px 12px",
                      border:
                        "1px solid rgba(101, 230, 255, 0.2)",
                      borderRadius: 12,
                      background:
                        "rgba(20, 40, 75, 0.55)",
                      color: "#d6e4f5",
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: 12,
                    }}
                  >
                    <span
                      style={{
                        display: "block",
                        fontSize: 20,
                        marginBottom: 7,
                      }}
                    >
                      {template.icon}
                    </span>

                    <strong>{template.title}</strong>

                    <span
                      style={{
                        display: "block",
                        marginTop: 5,
                        color: "#7f9bbd",
                        fontSize: 10,
                      }}
                    >
                      LOAD TEMPLATE ↗
                    </span>
                  </motion.button>
                ))}
              </div>

              <label className="field-label">
                MISSION OBJECTIVE
                <span>REQUIRED</span>
              </label>

              <textarea
                value={mission}
                onChange={(event) =>
                  setMission(event.target.value)
                }
                placeholder="Describe your objective... e.g. Research AI trends and prepare a detailed report."
                rows={5}
              />

              <div className="form-row">
                <div className="form-field">
                  <label className="field-label">
                    PRIORITY
                  </label>

                  <select
                    value={priority}
                    onChange={(event) =>
                      setPriority(event.target.value)
                    }
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="field-label">
                    DEADLINE
                  </label>

                  <input
                    type="date"
                    value={deadline}
                    onChange={(event) =>
                      setDeadline(event.target.value)
                    }
                  />
                </div>
              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="launch-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <RefreshCw
                      className="spin"
                      size={18}
                    />
                    INITIALIZING...
                  </>
                ) : (
                  <>
                    <Play
                      size={17}
                      fill="currentColor"
                    />
                    LAUNCH MISSION
                    <span className="launch-shortcut">
                      ↵
                    </span>
                  </>
                )}
              </button>

              <div className="form-footnote">
                <ShieldCheck size={14} />
                SECURE LOCAL EXECUTION ENVIRONMENT
              </div>
            </form>
          </div>

          <div className="panel agent-panel" id="agents">
            <PanelHeading
              icon={Bot}
              title="AGENT NETWORK"
              subtitle="Multi-agent intelligence"
              tag="4 MODULES"
            />

            <div className="agent-visual">
              <div className="agent-ring ring-a" />
              <div className="agent-ring ring-b" />

              <div className="agent-center">
                <BrainCircuit size={32} />
                <span>AI CORE</span>
              </div>

              {agents.map((agent, index) => {
                const Icon = agent.icon;

                return (
                  <motion.div
                    key={agent.name}
                    className={`agent-node node-${index} ${agent.color}`}
                    animate={{ y: [0, -5, 0] }}
                    transition={{
                      duration: 3 + index,
                      repeat: Infinity,
                      delay: index * 0.3,
                    }}
                  >
                    <Icon size={19} />
                    <span>{agent.name}</span>
                  </motion.div>
                );
              })}
            </div>

            <div className="agent-list">
              {agents.map((agent) => {
                const status = getAgentStatus(
                  activeTask,
                  agent.name
                );

                return (
                  <motion.div
                    className="agent-row"
                    key={agent.name}
                    animate={
                      status === "WORKING"
                        ? { x: [0, 4, 0] }
                        : { x: 0 }
                    }
                    transition={{
                      duration: 1.2,
                      repeat:
                        status === "WORKING"
                          ? Infinity
                          : 0,
                    }}
                  >
                    <span
                      className={`agent-status ${agent.color} ${
                        status === "WORKING"
                          ? "agent-working"
                          : ""
                      }`}
                    />

                    <span>{agent.name}</span>
                    <small>{status}</small>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="panel execution-panel">
          <PanelHeading
            icon={Activity}
            title="LIVE EXECUTION"
            subtitle="Mission telemetry"
            tag="REAL-TIME"
          />

          {activeTask ? (
            <div className="execution-content">
              <div className="execution-top">
                <div>
                  <span className="execution-label">
                    CURRENT OBJECTIVE
                  </span>

                  <h3>{getTaskName(activeTask)}</h3>
                </div>

                <span className="execution-status">
                  <span className="live-dot" />
                  {activeStatus
                    .replaceAll("_", " ")
                    .toUpperCase()}
                </span>
              </div>

              <div className="progress-track">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${activeProgress}%`,
                  }}
                />
              </div>

              <div className="progress-info">
                <strong>{activeProgress}%</strong>
                <span>MISSION PROGRESS</span>
              </div>

              {/* MISSION CONTROLS */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 12,
                  margin: "18px 0 24px",
                }}
              >
                {canCancel && (
                  <button
                    type="button"
                    onClick={cancelMission}
                    disabled={actionLoading}
                    style={{
                      ...reportButtonStyle,
                      borderColor:
                        "rgba(255, 100, 120, 0.4)",
                      color: "#ff8298",
                      background:
                        "rgba(255, 70, 100, 0.1)",
                      opacity: actionLoading ? 0.6 : 1,
                    }}
                  >
                    <XCircle size={16} />
                    {actionLoading
                      ? "CANCELLING..."
                      : "CANCEL MISSION"}
                  </button>
                )}

                {canRetry && (
                  <button
                    type="button"
                    onClick={retryMission}
                    disabled={actionLoading}
                    style={{
                      ...reportButtonStyle,
                      borderColor:
                        "rgba(101, 230, 255, 0.4)",
                      color: "#65e6ff",
                      opacity: actionLoading ? 0.6 : 1,
                    }}
                  >
                    <RotateCcw size={16} />
                    {actionLoading
                      ? "RETRYING..."
                      : "RETRY MISSION"}
                  </button>
                )}
              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              {/* AGENT ACTIVITY TIMELINE */}
              <div
                style={{
                  margin: "24px 0",
                  padding: 18,
                  borderRadius: 14,
                  border:
                    "1px solid rgba(101, 230, 255, 0.12)",
                  background:
                    "rgba(8, 18, 38, 0.55)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 18,
                  }}
                >
                  <strong
                    style={{
                      color: "#d6e4f5",
                      fontSize: 12,
                      letterSpacing: 1.5,
                    }}
                  >
                    ◈ AGENT ACTIVITY TIMELINE
                  </strong>

                  <span
                    style={{
                      color: "#65e6ff",
                      fontSize: 10,
                    }}
                  >
                    LIVE
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                  }}
                >
                  {agents.map((agent, index) => {
                    const status = getAgentStatus(
                      activeTask,
                      agent.name
                    );

                    const isCompleted =
                      status === "COMPLETED";

                    const isWorking =
                      status === "WORKING";

                    return (
                      <motion.div
                        key={agent.name}
                        initial={{
                          opacity: 0,
                          x: -10,
                        }}
                        animate={{
                          opacity: 1,
                          x: 0,
                        }}
                        transition={{
                          delay: index * 0.08,
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <div
                          style={{
                            width: 30,
                            height: 30,
                            flexShrink: 0,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: 9,
                            border: `1px solid ${
                              isCompleted
                                ? "rgba(101, 230, 168, 0.4)"
                                : isWorking
                                ? "rgba(101, 230, 255, 0.5)"
                                : "rgba(120, 150, 190, 0.2)"
                            }`,
                            background: isCompleted
                              ? "rgba(101, 230, 168, 0.12)"
                              : isWorking
                              ? "rgba(101, 230, 255, 0.12)"
                              : "rgba(100, 120, 160, 0.08)",
                            color: isCompleted
                              ? "#65e6a8"
                              : isWorking
                              ? "#65e6ff"
                              : "#7188a8",
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          {isCompleted
                            ? "✓"
                            : `0${index + 1}`}
                        </div>

                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              color: "#d6e4f5",
                              fontSize: 12,
                              fontWeight: 600,
                            }}
                          >
                            {agent.name} Agent
                          </div>

                          <div
                            style={{
                              height: 4,
                              marginTop: 7,
                              borderRadius: 10,
                              background:
                                "rgba(100, 130, 170, 0.12)",
                              overflow: "hidden",
                            }}
                          >
                            <motion.div
                              animate={{
                                width: isCompleted
                                  ? "100%"
                                  : isWorking
                                  ? "65%"
                                  : "0%",
                              }}
                              transition={{
                                duration: 0.6,
                              }}
                              style={{
                                height: "100%",
                                borderRadius: 10,
                                background: isCompleted
                                  ? "#65e6a8"
                                  : "#65e6ff",
                                boxShadow: isWorking
                                  ? "0 0 10px rgba(101, 230, 255, 0.5)"
                                  : "none",
                              }}
                            />
                          </div>
                        </div>

                        <span
                          style={{
                            minWidth: 75,
                            textAlign: "right",
                            fontSize: 9,
                            letterSpacing: 1,
                            color: isCompleted
                              ? "#65e6a8"
                              : isWorking
                              ? "#65e6ff"
                              : "#7188a8",
                          }}
                        >
                          {status}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div className="execution-agents">
                {agents.map((agent, index) => {
                  const status = getAgentStatus(
                    activeTask,
                    agent.name
                  );

                  return (
                    <motion.div
                      className="execution-agent"
                      key={agent.name}
                      animate={
                        status === "WORKING"
                          ? { opacity: [1, 0.55, 1] }
                          : { opacity: 1 }
                      }
                      transition={{
                        duration: 1.1,
                        repeat:
                          status === "WORKING"
                            ? Infinity
                            : 0,
                      }}
                    >
                      <span className="execution-agent-number">
                        0{index + 1}
                      </span>

                      <span>{agent.name}</span>
                      <span className="execution-agent-dot" />
                      <small>{status}</small>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="empty-execution">
              <div className="empty-icon">
                <Terminal size={28} />
              </div>

              <h3>Awaiting mission signal</h3>

              <p>
                Launch an objective to begin live
                execution telemetry.
              </p>
            </div>
          )}
        </section>

        <section className="panel mission-report-panel">
          <PanelHeading
            icon={FileText}
            title="MISSION REPORT"
            subtitle="Generated intelligence and final output"
            tag={
              missionReport
                ? "REPORT READY"
                : "AWAITING OUTPUT"
            }
          />

          {missionReport ? (
            <div
              className="mission-report-content"
              style={{
                padding: "24px",
                lineHeight: 1.8,
                color: "#d6e4f5",
                overflowWrap: "anywhere",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 20,
                  color: "#65e6ff",
                  fontSize: 12,
                  letterSpacing: 2,
                }}
              >
                <CheckCircle2 size={17} />
                FINAL REPORT GENERATED
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 24,
                }}
              >
                <button
                  type="button"
                  onClick={downloadReport}
                  style={reportButtonStyle}
                >
                  <Download size={16} />
                  DOWNLOAD REPORT
                </button>

                <button
                  type="button"
                  onClick={copyReport}
                  style={reportButtonStyle}
                >
                  {copyStatus ===
                  "Report copied successfully!" ? (
                    <Check size={16} />
                  ) : (
                    <Copy size={16} />
                  )}

                  {copyStatus ===
                  "Report copied successfully!"
                    ? "COPIED"
                    : "COPY REPORT"}
                </button>
              </div>

              {copyStatus && (
                <p
                  style={{
                    color: copyStatus.includes(
                      "successfully"
                    )
                      ? "#65e6a8"
                      : "#ffbd75",
                    fontSize: 13,
                    marginBottom: 18,
                  }}
                >
                  {copyStatus}
                </p>
              )}

              {renderReport(missionReport)}
            </div>
          ) : (
            <div className="empty-execution">
              <div className="empty-icon">
                <FileText size={28} />
              </div>

              <h3>No report selected</h3>

              <p>
                Launch a mission or select a completed
                mission from the archive to view its
                generated summary and main points.
              </p>
            </div>
          )}
        </section>

        <section className="panel archive-panel" id="archive">
          <PanelHeading
            icon={Database}
            title="MISSION ARCHIVE"
            subtitle="Your operation history"
            tag={`${tasks.length} RECORDS`}
          />

          <div className="archive-toolbar">
            <div className="archive-search">
              <Search size={16} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search missions..."
              />
            </div>

            <button
              className="icon-button"
              onClick={loadTasks}
              title="Refresh"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          <div className="archive-list">
            <AnimatePresence>
              {filteredTasks.slice(0, 8).map(
                (task, index) => (
                  <motion.button
                    className="archive-item"
                    key={getTaskId(task) ?? index}
                    onClick={() => openMission(task)}
                    initial={{
                      opacity: 0,
                      y: 8,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="archive-item-icon">
                      <Command size={16} />
                    </div>

                    <div className="archive-item-main">
                      <strong>{getTaskName(task)}</strong>

                      <span>
                        ID:{" "}
                        {String(
                          getTaskId(task) ?? "N/A"
                        ).slice(0, 12)}
                      </span>
                    </div>

                    <div
                      className={`status-pill ${getStatus(
                        task
                      )}`}
                    >
                      {getStatus(task).replaceAll(
                        "_",
                        " "
                      )}
                    </div>

                    <ArrowUpRight
                      size={15}
                      className="archive-arrow"
                    />
                  </motion.button>
                )
              )}
            </AnimatePresence>

            {filteredTasks.length === 0 && (
              <div className="archive-empty">
                No missions found. Launch your first
                mission above.
              </div>
            )}
          </div>
        </section>
                {/* MISSION ANALYTICS DASHBOARD */}
        <MissionAnalytics />
        {/* MISSION INTELLIGENCE */}
        <MissionIntelligence /> 
        {/* COMMAND CENTER */}
        <CommandCenter /> 
        <AICommandConsole /> 
        <MissionShortcuts />
        <MissionDetailExplorer />
        <MissionMemoryVault />
        <MissionExportCenter />
        <MissionActivityReplay />
        <footer className="footer">
          <span>MISSION CONTROL © 2026</span>

          <span>
            <span className="live-dot" />
            SYSTEM OPERATIONAL
          </span>

          <span>BUILT FOR INTELLIGENCE</span>
        </footer>
      </main>
    </div>
  );
}

const reportButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 9,
  padding: "11px 16px",
  border: "1px solid rgba(101, 230, 255, 0.35)",
  borderRadius: 10,
  background: "rgba(30, 130, 180, 0.12)",
  color: "#65e6ff",
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: 1.2,
  cursor: "pointer",
  transition: "all 0.2s ease",
};

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  detail,
}) {
  return (
    <motion.div
      className="stat-card"
      whileHover={{
        y: -4,
        borderColor: "rgba(90, 180, 255, 0.4)",
      }}
    >
      <div className={`stat-icon ${color}`}>
        <Icon size={19} />
      </div>

      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-detail">{detail}</div>
      <div className={`stat-glow ${color}`} />
    </motion.div>
  );
}

function PanelHeading({
  icon: Icon,
  title,
  subtitle,
  tag,
}) {
  return (
    <div className="panel-heading">
      <div className="panel-heading-left">
        <div className="panel-icon">
          <Icon size={18} />
        </div>

        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>

      <span className="panel-tag">{tag}</span>
    </div>
  );
}

export default App;
