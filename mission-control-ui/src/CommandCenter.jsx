
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Bot,
  CheckCircle2,
  CircleDot,
  Clock3,
  Cpu,
  Play,
  Radio,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Zap,
} from "lucide-react";

const API = "";

const AGENTS = [
  "Planner Agent",
  "Researcher Agent",
  "Writer Agent",
  "Verifier Agent",
];

function getStatus(task) {
  return String(task?.status || "pending").toLowerCase();
}

function getStatusColor(status) {
  if (["completed", "success"].includes(status)) return "#39e6a5";
  if (["failed", "error"].includes(status)) return "#ff647c";
  if (["cancelled", "canceled"].includes(status)) return "#a5a9c7";
  if (["running", "in_progress", "processing"].includes(status))
    return "#65b8ff";

  return "#f4c66a";
}

function formatTime(value) {
  if (!value) return "Recently";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CommandCenter() {
  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [systemOnline, setSystemOnline] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [message, setMessage] = useState("");

  const fetchTasks = useCallback(async () => {
    try {
      const response = await fetch(`${API}/api/tasks`);

      if (!response.ok) {
        throw new Error("Unable to load missions");
      }

      const data = await response.json();
      const missionList = Array.isArray(data)
        ? data
        : data.tasks || data.data || [];

      setTasks(missionList);
      setSystemOnline(true);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Command Center:", error);
      setSystemOnline(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);

    fetchTasks().finally(() => setLoading(false));

    const interval = setInterval(fetchTasks, 5000);

    return () => clearInterval(interval);
  }, [fetchTasks]);

  const completed = tasks.filter((task) =>
    ["completed", "success"].includes(getStatus(task))
  ).length;

  const running = tasks.filter((task) =>
    ["running", "in_progress", "processing"].includes(
      getStatus(task)
    )
  ).length;

  const cancelled = tasks.filter((task) =>
    ["cancelled", "canceled"].includes(getStatus(task))
  ).length;

  const failed = tasks.filter((task) =>
    ["failed", "error"].includes(getStatus(task))
  ).length;

  const successRate = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const recentTasks = [...tasks]
    .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
    .slice(0, 6);

  const agentWorkload = AGENTS.map((agent) => {
    const activeTasks = tasks.filter((task) => {
      const status = getStatus(task);

      if (
        !["running", "in_progress", "processing"].includes(status)
      ) {
        return false;
      }

      let progress = {};

      try {
        progress =
          typeof task.progress_json === "string"
            ? JSON.parse(task.progress_json)
            : task.progress_json || {};
      } catch {
        progress = {};
      }

      return (
        progress.current_agent === agent ||
        progress.agent === agent
      );
    }).length;

    return {
      name: agent,
      active: activeTasks,
    };
  });

  async function launchMission(event) {
    event.preventDefault();

    const task = taskInput.trim();

    if (!task) {
      setMessage("Enter a mission before launching.");
      return;
    }

    setLaunching(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          task,
          priority: "high",
          deadline: null,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Mission launch failed"
        );
      }

      setTaskInput("");
      setMessage("Mission launched successfully!");
      await fetchTasks();
    } catch (error) {
      setMessage(error.message || "Could not launch mission.");
    } finally {
      setLaunching(false);
    }
  }

  const panelStyle = {
    background: "rgba(12, 17, 35, 0.78)",
    border: "1px solid rgba(125, 145, 210, 0.16)",
    borderRadius: "20px",
    padding: "22px",
    minWidth: 0,
    backdropFilter: "blur(18px)",
  };

  const headingStyle = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "#e8edff",
    fontSize: "15px",
    fontWeight: 700,
    marginBottom: "20px",
  };

  return (
    <section className="command-center">
      <style>{`
        .command-center {
          margin: 34px 0;
          color: #e8edff;
        }

        .command-center * {
          box-sizing: border-box;
        }

        .cc-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }

        .cc-eyebrow {
          color: #7e9cff;
          font-size: 11px;
          letter-spacing: 3px;
          font-weight: 800;
          margin-bottom: 8px;
        }

        .cc-title {
          font-size: clamp(24px, 4vw, 34px);
          font-weight: 900;
          letter-spacing: -1px;
          margin: 0;
        }

        .cc-subtitle {
          color: #8490b7;
          font-size: 13px;
          margin-top: 8px;
        }

        .cc-system-pill {
          display: flex;
          align-items: center;
          gap: 9px;
          border: 1px solid rgba(100, 230, 180, 0.2);
          background: rgba(40, 210, 150, 0.07);
          border-radius: 30px;
          padding: 10px 15px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .cc-pulse {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #39e6a5;
          box-shadow: 0 0 12px #39e6a5;
          animation: ccPulse 1.5s infinite;
        }

        @keyframes ccPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.75); }
        }

        .cc-metrics {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 18px;
        }

        .cc-metric {
          position: relative;
          overflow: hidden;
          padding: 20px;
          border-radius: 18px;
          background: rgba(12, 17, 35, 0.78);
          border: 1px solid rgba(125, 145, 210, 0.15);
        }

        .cc-metric::after {
          content: "";
          position: absolute;
          width: 100px;
          height: 100px;
          right: -45px;
          bottom: -55px;
          border-radius: 50%;
          background: var(--metric-glow, rgba(100, 150, 255, 0.12));
          filter: blur(15px);
        }

        .cc-metric-label {
          color: #8490b7;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .cc-metric-value {
          font-size: 30px;
          font-weight: 900;
          margin-top: 12px;
        }

        .cc-metric-note {
          color: #7f8bb1;
          font-size: 11px;
          margin-top: 5px;
        }

        .cc-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
          gap: 18px;
          margin-bottom: 18px;
        }

        .cc-launch-form {
          display: flex;
          gap: 10px;
        }

        .cc-launch-input {
          flex: 1;
          min-width: 0;
          padding: 14px 15px;
          border-radius: 12px;
          border: 1px solid rgba(125, 145, 210, 0.2);
          background: rgba(5, 9, 23, 0.7);
          color: #e8edff;
          outline: none;
          font-size: 13px;
        }

        .cc-launch-input:focus {
          border-color: #718cff;
          box-shadow: 0 0 0 3px rgba(113, 140, 255, 0.1);
        }

        .cc-launch-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 0;
          border-radius: 12px;
          padding: 0 18px;
          background: linear-gradient(135deg, #647cff, #8a5cff);
          color: white;
          font-weight: 800;
          font-size: 12px;
          cursor: pointer;
          transition: transform 0.2s, opacity 0.2s;
          white-space: nowrap;
        }

        .cc-launch-button:hover {
          transform: translateY(-2px);
        }

        .cc-launch-button:disabled {
          opacity: 0.55;
          cursor: wait;
        }

        .cc-message {
          color: #9ba9d3;
          font-size: 12px;
          margin-top: 12px;
          min-height: 16px;
        }

        .cc-agent {
          margin-bottom: 17px;
        }

        .cc-agent:last-child {
          margin-bottom: 0;
        }

        .cc-agent-top {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-size: 12px;
          margin-bottom: 9px;
        }

        .cc-agent-name {
          color: #bdc7e8;
        }

        .cc-agent-count {
          color: #75baff;
          font-weight: 800;
        }

        .cc-track {
          height: 6px;
          border-radius: 10px;
          background: rgba(120, 140, 190, 0.12);
          overflow: hidden;
        }

        .cc-track-fill {
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #5b83ff, #65d5ff);
          transition: width 0.5s ease;
        }

        .cc-feed-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 0;
          border-bottom: 1px solid rgba(125, 145, 210, 0.1);
        }

        .cc-feed-item:last-child {
          border-bottom: 0;
          padding-bottom: 0;
        }

        .cc-feed-icon {
          width: 35px;
          height: 35px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: rgba(100, 140, 255, 0.1);
          flex-shrink: 0;
        }

        .cc-feed-content {
          min-width: 0;
          flex: 1;
        }

        .cc-feed-title {
          font-size: 12px;
          font-weight: 700;
          color: #cbd5f4;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .cc-feed-time {
          color: #7582a9;
          font-size: 10px;
          margin-top: 5px;
        }

        .cc-status {
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .cc-empty {
          color: #7582a9;
          font-size: 12px;
          padding: 15px 0;
        }

        .cc-bottom-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          color: #7180a8;
          font-size: 10px;
          letter-spacing: 1px;
          padding: 14px 3px;
        }

        .cc-refresh {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #8fa2d5;
        }

        @media (max-width: 900px) {
          .cc-metrics {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .cc-layout {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 520px) {
          .cc-launch-form {
            flex-direction: column;
          }

          .cc-launch-button {
            min-height: 45px;
          }

          .cc-metric {
            padding: 16px;
          }

          .cc-metric-value {
            font-size: 25px;
          }
        }
      `}</style>

      <div className="cc-header">
        <div>
          <div className="cc-eyebrow">MISSION CONTROL / COMMAND MODULE</div>
          <h2 className="cc-title">Command Center</h2>
          <div className="cc-subtitle">
            Real-time mission operations and system intelligence
          </div>
        </div>

        <div className="cc-system-pill">
          <span
            className="cc-pulse"
            style={{
              background: systemOnline ? "#39e6a5" : "#ff647c",
              boxShadow: systemOnline
                ? "0 0 12px #39e6a5"
                : "0 0 12px #ff647c",
            }}
          />
          {systemOnline ? "SYSTEM ONLINE" : "API OFFLINE"}
        </div>
      </div>

      <div className="cc-metrics">
        {[
          {
            label: "Total Missions",
            value: tasks.length,
            note: "Mission records",
            icon: <Rocket size={19} />,
            color: "#75a0ff",
          },
          {
            label: "Active Missions",
            value: running,
            note: "Currently executing",
            icon: <Activity size={19} />,
            color: "#65c8ff",
          },
          {
            label: "Completed",
            value: completed,
            note: `${successRate}% completion rate`,
            icon: <CheckCircle2 size={19} />,
            color: "#39e6a5",
          },
          {
            label: "Cancelled",
            value: cancelled,
            note: `${failed} failed missions`,
            icon: <ShieldCheck size={19} />,
            color: "#c2a2ff",
          },
        ].map((metric, index) => (
          <motion.div
            key={metric.label}
            className="cc-metric"
            style={{
              "--metric-glow": `${metric.color}20`,
            }}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                color: metric.color,
              }}
            >
              <span className="cc-metric-label">{metric.label}</span>
              {metric.icon}
            </div>

            <div className="cc-metric-value">{metric.value}</div>
            <div className="cc-metric-note">{metric.note}</div>
          </motion.div>
        ))}
      </div>

      <div className="cc-layout">
        <div style={panelStyle}>
          <div style={headingStyle}>
            <Zap size={18} color="#8c9cff" />
            QUICK MISSION LAUNCH
          </div>

          <form className="cc-launch-form" onSubmit={launchMission}>
            <input
              className="cc-launch-input"
              value={taskInput}
              onChange={(event) => setTaskInput(event.target.value)}
              placeholder="Describe your next AI mission..."
              maxLength={500}
            />

            <button
              className="cc-launch-button"
              type="submit"
              disabled={launching}
            >
              {launching ? (
                <RefreshCw size={15} className="animate-spin" />
              ) : (
                <Play size={15} />
              )}
              {launching ? "LAUNCHING" : "LAUNCH"}
            </button>
          </form>

          <div className="cc-message">{message}</div>

          <div
            style={{
              marginTop: "18px",
              display: "flex",
              gap: "9px",
              flexWrap: "wrap",
            }}
          >
            {[
              "Create an AI learning roadmap",
              "Analyze a dataset",
              "Generate a project report",
            ].map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setTaskInput(suggestion)}
                style={{
                  background: "rgba(100, 130, 255, 0.08)",
                  border: "1px solid rgba(120, 145, 255, 0.15)",
                  color: "#9eadd9",
                  borderRadius: "9px",
                  padding: "8px 10px",
                  fontSize: "10px",
                  cursor: "pointer",
                }}
              >
                + {suggestion}
              </button>
            ))}
          </div>
        </div>

        <div style={panelStyle}>
          <div style={headingStyle}>
            <Cpu size={18} color="#65c8ff" />
            AGENT WORKLOAD
          </div>

          {agentWorkload.map((agent, index) => (
            <div className="cc-agent" key={agent.name}>
              <div className="cc-agent-top">
                <span className="cc-agent-name">
                  <Bot
                    size={12}
                    style={{
                      display: "inline",
                      marginRight: "7px",
                    }}
                  />
                  {agent.name}
                </span>

                <span className="cc-agent-count">
                  {agent.active} active
                </span>
              </div>

              <div className="cc-track">
                <motion.div
                  className="cc-track-fill"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.min(agent.active * 25, 100)}%`,
                  }}
                  transition={{ duration: 0.7, delay: index * 0.1 }}
                />
              </div>
            </div>
          ))}

          <div
            style={{
              color: "#7582a9",
              fontSize: "10px",
              marginTop: "18px",
            }}
          >
            Workload is estimated from active mission progress.
          </div>
        </div>
      </div>

      <div style={panelStyle}>
        <div style={headingStyle}>
          <Radio size={18} color="#39e6a5" />
          LIVE MISSION ACTIVITY
          <span
            style={{
              marginLeft: "auto",
              color: "#7180a8",
              fontSize: "10px",
              fontWeight: 500,
            }}
          >
            LAST 6 MISSIONS
          </span>
        </div>

        {recentTasks.length === 0 ? (
          <div className="cc-empty">
            {loading
              ? "Connecting to mission database..."
              : "No mission activity found yet."}
          </div>
        ) : (
          recentTasks.map((task, index) => {
            const status = getStatus(task);
            const statusColor = getStatusColor(status);

            return (
              <motion.div
                className="cc-feed-item"
                key={task.id ?? index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="cc-feed-icon">
                  <CircleDot size={16} color={statusColor} />
                </div>

                <div className="cc-feed-content">
                  <div className="cc-feed-title">
                    {task.task || `Mission #${task.id}`}
                  </div>

                  <div className="cc-feed-time">
                    <Clock3
                      size={10}
                      style={{
                        display: "inline",
                        marginRight: "5px",
                      }}
                    />
                    {formatTime(task.created_at)}
                  </div>
                </div>

                <div
                  className="cc-status"
                  style={{ color: statusColor }}
                >
                  {status.replaceAll("_", " ")}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      <div className="cc-bottom-bar">
        <span>MISSION OPERATIONS / LIVE MONITORING</span>

        <span className="cc-refresh">
          <RefreshCw size={11} />
          {lastUpdated
            ? `UPDATED ${lastUpdated.toLocaleTimeString()}`
            : "WAITING FOR DATA"}
        </span>
      </div>
    </section>
  );
}
