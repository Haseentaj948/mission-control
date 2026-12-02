
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  Lightbulb,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  Activity,
  Target,
  Sparkles,
  XCircle,
} from "lucide-react";

const API = "";

function getStatus(task) {
  return String(task?.status || "unknown").toLowerCase();
}

function getQuality(task) {
  const score = Number(task?.quality_score);
  return Number.isFinite(score) ? score : null;
}

function getTaskName(task) {
  return task?.task || task?.title || "Untitled mission";
}

function getInsights(tasks) {
  const completed = tasks.filter(
    (task) => getStatus(task) === "completed"
  );

  const failed = tasks.filter(
    (task) => getStatus(task) === "failed"
  );

  const cancelled = tasks.filter((task) =>
    ["cancelled", "canceled"].includes(getStatus(task))
  );

  const running = tasks.filter((task) =>
    ["running", "in_progress", "processing"].includes(
      getStatus(task)
    )
  );

  const qualityScores = completed
    .map(getQuality)
    .filter((score) => score !== null);

  const averageQuality = qualityScores.length
    ? qualityScores.reduce((sum, score) => sum + score, 0) /
      qualityScores.length
    : null;

  const successRate = tasks.length
    ? (completed.length / tasks.length) * 100
    : 0;

  const insights = [];
  const recommendations = [];

  if (tasks.length === 0) {
    insights.push({
      type: "info",
      title: "Waiting for mission data",
      description:
        "Launch a mission to begin generating intelligence.",
    });

    recommendations.push(
      "Create your first mission to establish a performance baseline."
    );
  } else {
    if (successRate >= 80) {
      insights.push({
        type: "success",
        title: "Strong mission completion",
        description:
          `${successRate.toFixed(0)}% of recorded missions are completed.`,
      });
    } else {
      insights.push({
        type: "warning",
        title: "Completion rate needs attention",
        description:
          `${successRate.toFixed(0)}% of recorded missions are completed.`,
      });

      recommendations.push(
        "Review incomplete missions to identify recurring blockers."
      );
    }

    if (failed.length > 0) {
      insights.push({
        type: "warning",
        title: "Mission failures detected",
        description:
          `${failed.length} mission${failed.length === 1 ? "" : "s"} failed.`,
      });

      recommendations.push(
        "Review failed mission reports and check their error details."
      );
    } else {
      insights.push({
        type: "success",
        title: "No recorded failures",
        description:
          "Your current history contains no failed missions.",
      });
    }

    if (cancelled.length > 0) {
      insights.push({
        type: "info",
        title: "Cancelled missions detected",
        description:
          `${cancelled.length} mission${cancelled.length === 1 ? "" : "s"} were cancelled before completion.`,
      });

      recommendations.push(
        "Check cancelled missions to determine whether they were stopped intentionally."
      );
    }

    if (averageQuality !== null) {
      if (averageQuality >= 85) {
        insights.push({
          type: "success",
          title: "High output quality",
          description:
            `Completed missions have an average quality score of ${averageQuality.toFixed(1)}.`,
        });
      } else {
        insights.push({
          type: "info",
          title: "Quality improvement opportunity",
          description:
            `Average completed-mission quality is ${averageQuality.toFixed(1)}.`,
        });

        recommendations.push(
          "Use clearer objectives and acceptance criteria to improve quality."
        );
      }
    } else {
      insights.push({
        type: "info",
        title: "Quality data unavailable",
        description:
          "Quality insights appear when completed missions include scores.",
      });
    }

    if (running.length > 0) {
      recommendations.push(
        `Monitor ${running.length} active mission${running.length === 1 ? "" : "s"} and review their progress.`
      );
    }

    if (recommendations.length === 0) {
      recommendations.push(
        "Continue launching focused missions and monitor their quality."
      );
    }
  }

  return {
    completed,
    failed,
    cancelled,
    running,
    averageQuality,
    successRate,
    insights,
    recommendations,
  };
}

export default function MissionIntelligence() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMissions = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(`${API}/api/tasks`);

      if (!response.ok) {
        throw new Error("Could not load mission history.");
      }

      const data = await response.json();

      const taskList = Array.isArray(data)
        ? data
        : Array.isArray(data.tasks)
          ? data.tasks
          : [];

      setTasks(taskList);
    } catch (err) {
      setError(
        err.message ||
          "Mission intelligence could not connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMissions();

    const interval = setInterval(loadMissions, 15000);

    return () => clearInterval(interval);
  }, [loadMissions]);

  const analysis = useMemo(
    () => getInsights(tasks),
    [tasks]
  );

  const statusBreakdown = useMemo(() => {
    const countStatus = (statuses) =>
      tasks.filter((task) =>
        statuses.includes(getStatus(task))
      ).length;

    const items = [
      {
        label: "Completed",
        count: countStatus(["completed"]),
        className: "completed",
      },
      {
        label: "Failed",
        count: countStatus(["failed"]),
        className: "failed",
      },
      {
        label: "Cancelled",
        count: countStatus(["cancelled", "canceled"]),
        className: "cancelled",
      },
      {
        label: "Active",
        count: countStatus([
          "running",
          "in_progress",
          "processing",
        ]),
        className: "active",
      },
    ];

    return items.map((item) => ({
      ...item,
      percentage: tasks.length
        ? (item.count / tasks.length) * 100
        : 0,
    }));
  }, [tasks]);

  const recentTasks = useMemo(() => {
    return [...tasks]
      .sort((a, b) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, 5);
  }, [tasks]);

  return (
    <section className="intelligence-section" id="intelligence">
      <style>{`
        .intelligence-section {
          margin: 34px 0;
          padding: 30px;
          overflow: hidden;
          border: 1px solid rgba(120,150,255,.16);
          border-radius: 24px;
          background: radial-gradient(circle at 5% 0%,rgba(80,100,255,.12),transparent 35%),linear-gradient(145deg,rgba(12,18,40,.96),rgba(7,11,27,.96));
          color: #f4f6ff;
        }
        .intelligence-heading {
          display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:28px;
        }
        .intelligence-eyebrow {
          display:flex;align-items:center;gap:8px;margin-bottom:10px;color:#8da5ff;font-size:11px;font-weight:700;letter-spacing:2px;
        }
        .intelligence-heading h2 {margin:0;font-size:clamp(25px,3vw,36px);font-weight:800;}
        .intelligence-heading h2 span {color:#8b9cff;}
        .intelligence-heading p {margin:10px 0 0;color:#8993b5;font-size:13px;}
        .intelligence-refresh {
          display:flex;align-items:center;gap:9px;padding:11px 16px;border:1px solid rgba(130,150,255,.25);border-radius:12px;background:rgba(95,115,255,.1);color:#c4ceff;font-size:12px;cursor:pointer;
        }
        .intelligence-refresh:disabled {opacity:.6;cursor:wait;}
        .intelligence-spinning {animation:intel-spin 1s linear infinite;}
        @keyframes intel-spin {to{transform:rotate(360deg)}}
        .intelligence-error {display:flex;gap:10px;margin-bottom:20px;padding:13px;border-radius:12px;background:rgba(255,70,100,.08);color:#ff9eaf;font-size:13px;}
        .intelligence-metrics {display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;margin-bottom:22px;}
        .intelligence-metric {padding:20px;border:1px solid rgba(130,150,255,.12);border-radius:17px;background:rgba(20,28,57,.58);transition:.25s;}
        .intelligence-metric:hover {transform:translateY(-4px);border-color:rgba(130,150,255,.35);}
        .intelligence-metric-icon {display:flex;align-items:center;justify-content:center;width:38px;height:38px;margin-bottom:15px;border-radius:12px;background:rgba(100,120,255,.12);color:#9baaff;}
        .intelligence-metric-label {display:block;color:#8c96b8;font-size:12px;}
        .intelligence-metric strong {display:block;margin:9px 0;color:#f3f5ff;font-size:29px;font-weight:800;}
        .intelligence-metric small {color:#697493;font-size:10px;}
        .intelligence-panels {display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-bottom:18px;}
        .intelligence-panel {padding:23px;border:1px solid rgba(130,150,255,.13);border-radius:18px;background:rgba(15,22,47,.65);margin-bottom:18px;}
        .intelligence-panel-title {display:flex;align-items:center;gap:11px;margin-bottom:22px;color:#9eafff;}
        .intelligence-panel-title h3 {margin:0;color:#e9edff;font-size:15px;}
        .intelligence-signal-list,.intelligence-recommendations {display:flex;flex-direction:column;gap:13px;}
        .intelligence-signal,.intelligence-recommendation {display:flex;align-items:flex-start;gap:13px;padding:14px;border:1px solid rgba(130,150,255,.1);border-radius:13px;background:rgba(30,39,75,.35);}
        .intelligence-signal-icon {display:flex;flex-shrink:0;align-items:center;justify-content:center;width:34px;height:34px;border-radius:10px;background:rgba(120,140,255,.12);color:#9daeff;}
        .intelligence-signal.success .intelligence-signal-icon {color:#66e8bd;background:rgba(50,220,160,.1);}
        .intelligence-signal.warning .intelligence-signal-icon {color:#ffc16f;background:rgba(255,180,70,.1);}
        .intelligence-signal strong {display:block;margin-bottom:6px;color:#e6eaff;font-size:12px;}
        .intelligence-signal p,.intelligence-recommendation p {margin:0;color:#8994b8;font-size:12px;line-height:1.7;}
        .recommendation-number {display:flex;align-items:center;justify-content:center;flex-shrink:0;width:32px;height:32px;border-radius:9px;background:rgba(130,150,255,.12);color:#9daeff;font-size:11px;font-weight:800;}
        .intelligence-status-panel {margin-bottom:18px;}
        .status-breakdown-list {display:flex;flex-direction:column;gap:20px;}
        .status-breakdown-top {display:flex;justify-content:space-between;gap:12px;margin-bottom:9px;color:#aab5d6;font-size:12px;}
        .status-breakdown-top strong {color:#e8edff;}
        .status-breakdown-top small {color:#7884a7;font-size:11px;}
        .status-breakdown-track {width:100%;height:8px;overflow:hidden;border-radius:20px;background:rgba(120,140,255,.1);}
        .status-breakdown-fill {height:100%;border-radius:20px;transition:width .7s ease;}
        .status-breakdown-fill.completed {background:linear-gradient(90deg,#35d6a1,#70f0c4);}
        .status-breakdown-fill.failed {background:linear-gradient(90deg,#ff657f,#ff9aaa);}
        .status-breakdown-fill.cancelled {background:linear-gradient(90deg,#f0a54d,#ffd078);}
        .status-breakdown-fill.active {background:linear-gradient(90deg,#7187ff,#a6b5ff);}
        .intelligence-recent-list {display:flex;flex-direction:column;}
        .intelligence-recent-item {display:flex;align-items:center;justify-content:space-between;gap:15px;padding:15px 0;border-bottom:1px solid rgba(130,150,255,.09);}
        .intelligence-recent-item:last-child {border-bottom:none;}
        .intelligence-recent-name {display:flex;flex-direction:column;gap:6px;min-width:0;}
        .intelligence-recent-name strong {overflow:hidden;color:#dfe5ff;font-size:12px;text-overflow:ellipsis;white-space:nowrap;}
        .intelligence-recent-name span {color:#697493;font-size:10px;}
        .intelligence-status {flex-shrink:0;padding:6px 10px;border-radius:20px;background:rgba(130,150,255,.08);color:#aab8ff;font-size:10px;text-transform:capitalize;}
        .intelligence-status.status-completed {background:rgba(50,220,160,.08);color:#70e8bf;}
        .intelligence-status.status-failed {background:rgba(255,100,120,.08);color:#ff9eaf;}
        .intelligence-status.status-cancelled,.intelligence-status.status-canceled {background:rgba(255,180,70,.08);color:#ffc16f;}
        .intelligence-status.status-running,.intelligence-status.status-in_progress {background:rgba(255,180,70,.08);color:#ffc16f;}
        .intelligence-empty {color:#8994b8;font-size:13px;}
        .intelligence-footnote {display:flex;align-items:center;gap:9px;color:#697493;font-size:11px;}
        @media(max-width:1100px){.intelligence-metrics{grid-template-columns:repeat(3,minmax(0,1fr));}}
        @media(max-width:850px){.intelligence-panels{grid-template-columns:1fr;}}
        @media(max-width:600px){.intelligence-section{padding:18px}.intelligence-heading{align-items:flex-start;flex-direction:column}.intelligence-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.intelligence-metric{padding:14px}.intelligence-metric strong{font-size:24px}.intelligence-panel{padding:16px}.intelligence-recent-item{align-items:flex-start;flex-direction:column;}}
      `}</style>

      <div className="intelligence-heading">
        <div>
          <div className="intelligence-eyebrow">
            <Sparkles size={14} />
            <span>AI OPERATIONS CENTER</span>
          </div>
          <h2>
            Mission <span>Intelligence</span>
          </h2>
          <p>
            Insights and recommendations generated from your mission history.
          </p>
        </div>

        <button
          className="intelligence-refresh"
          onClick={loadMissions}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "intelligence-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="intelligence-error">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="intelligence-metrics">
        {[
          {
            label: "Success Rate",
            value: `${analysis.successRate.toFixed(0)}%`,
            detail: `${analysis.completed.length} completed missions`,
            icon: <Target size={19} />,
          },
          {
            label: "Average Quality",
            value:
              analysis.averageQuality === null
                ? "--"
                : analysis.averageQuality.toFixed(1),
            detail: "Completed mission scores",
            icon: <ShieldCheck size={19} />,
          },
          {
            label: "Active Missions",
            value: analysis.running.length,
            detail: "Currently in progress",
            icon: <Activity size={19} />,
          },
          {
            label: "Cancelled Missions",
            value: analysis.cancelled.length,
            detail: "Stopped before completion",
            icon: <XCircle size={19} />,
          },
          {
            label: "Total Missions",
            value: tasks.length,
            detail: "Recorded mission history",
            icon: <TrendingUp size={19} />,
          },
        ].map((metric, index) => (
          <motion.div
            className="intelligence-metric"
            key={metric.label}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.06 }}
          >
            <div className="intelligence-metric-icon">
              {metric.icon}
            </div>
            <span className="intelligence-metric-label">
              {metric.label}
            </span>
            <strong>{metric.value}</strong>
            <small>{metric.detail}</small>
          </motion.div>
        ))}
      </div>

      <div className="intelligence-panels">
        <div className="intelligence-panel">
          <div className="intelligence-panel-title">
            <BrainCircuit size={19} />
            <h3>Intelligence Signals</h3>
          </div>

          <div className="intelligence-signal-list">
            {analysis.insights.map((insight, index) => (
              <motion.div
                className={`intelligence-signal ${insight.type}`}
                key={`${insight.title}-${index}`}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="intelligence-signal-icon">
                  {insight.type === "warning" ? (
                    <AlertTriangle size={17} />
                  ) : insight.type === "success" ? (
                    <ShieldCheck size={17} />
                  ) : (
                    <Activity size={17} />
                  )}
                </div>
                <div>
                  <strong>{insight.title}</strong>
                  <p>{insight.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="intelligence-panel">
          <div className="intelligence-panel-title">
            <Lightbulb size={19} />
            <h3>Smart Recommendations</h3>
          </div>

          <div className="intelligence-recommendations">
            {analysis.recommendations.map((recommendation, index) => (
              <motion.div
                className="intelligence-recommendation"
                key={index}
                initial={{ opacity: 0, x: 12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <span className="recommendation-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p>{recommendation}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="intelligence-panel intelligence-status-panel">
        <div className="intelligence-panel-title">
          <Activity size={19} />
          <h3>Mission Status Breakdown</h3>
        </div>

        <div className="status-breakdown-list">
          {statusBreakdown.map((item) => (
            <div
              className="status-breakdown-item"
              key={item.label}
            >
              <div className="status-breakdown-top">
                <span>{item.label}</span>
                <strong>
                  {item.count}
                  <small>
                    {" "}({item.percentage.toFixed(0)}%)
                  </small>
                </strong>
              </div>

              <div className="status-breakdown-track">
                <div
                  className={`status-breakdown-fill ${item.className}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="intelligence-panel">
        <div className="intelligence-panel-title">
          <Activity size={19} />
          <h3>Recent Mission Signals</h3>
        </div>

        {recentTasks.length === 0 ? (
          <p className="intelligence-empty">
            No mission history yet. Launch a mission to begin.
          </p>
        ) : (
          <div className="intelligence-recent-list">
            {recentTasks.map((task) => {
              const status = getStatus(task);

              return (
                <div
                  className="intelligence-recent-item"
                  key={task.id}
                >
                  <div className="intelligence-recent-name">
                    <strong>{getTaskName(task)}</strong>
                    <span>
                      {task.created_at
                        ? new Date(task.created_at).toLocaleString()
                        : "Date unavailable"}
                    </span>
                  </div>

                  <span
                    className={`intelligence-status status-${status}`}
                  >
                    {status.replaceAll("_", " ")}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="intelligence-footnote">
        <BrainCircuit size={14} />
        <span>
          Intelligence updates automatically from your backend mission records.
        </span>
      </div>
    </section>
  );
}
