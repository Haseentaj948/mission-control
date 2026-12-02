
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle2,
  Clock3,
  Target,
  TrendingUp,
  XCircle,
} from "lucide-react";

const API = "/api/tasks";

function getStatus(task) {
  return String(task.status || "unknown").toLowerCase();
}

function isCompleted(task) {
  return ["completed", "success", "successful"].includes(getStatus(task));
}

function isFailed(task) {
  return ["failed", "error"].includes(getStatus(task));
}

function isRunning(task) {
  return ["running", "in_progress", "processing"].includes(
    getStatus(task)
  );
}

function getQuality(task) {
  const value = Number(
    task.quality_score ??
      task.result?.quality_score ??
      task.report?.quality_score ??
      0
  );

  return Number.isFinite(value) ? value : 0;
}

function getDuration(task) {
  if (!task.created_at || !task.completed_at) return null;

  const start = new Date(task.created_at).getTime();
  const end = new Date(task.completed_at).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return null;
  }

  return (end - start) / 60000;
}

export default function MissionAnalytics() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Could not load mission analytics.");
      }

      const data = await response.json();

      setTasks(Array.isArray(data) ? data : data.tasks || []);
      setError("");
    } catch (err) {
      setError(err.message || "Analytics connection failed.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();

    const interval = setInterval(loadAnalytics, 10000);

    return () => clearInterval(interval);
  }, []);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(isCompleted).length;
    const failed = tasks.filter(isFailed).length;
    const running = tasks.filter(isRunning).length;

    const finished = completed + failed;

    const successRate =
      finished > 0 ? Math.round((completed / finished) * 100) : 0;

    const scoredTasks = tasks.filter((task) => getQuality(task) > 0);

    const averageQuality =
      scoredTasks.length > 0
        ? Math.round(
            scoredTasks.reduce(
              (sum, task) => sum + getQuality(task),
              0
            ) / scoredTasks.length
          )
        : 0;

    const durations = tasks
      .map(getDuration)
      .filter((value) => value !== null);

    const averageDuration =
      durations.length > 0
        ? Math.round(
            durations.reduce((sum, value) => sum + value, 0) /
              durations.length
          )
        : 0;

    return {
      total,
      completed,
      failed,
      running,
      successRate,
      averageQuality,
      averageDuration,
    };
  }, [tasks]);

  const chartItems = [
    {
      label: "Completed",
      value: stats.completed,
      color: "#34d399",
    },
    {
      label: "Running",
      value: stats.running,
      color: "#60a5fa",
    },
    {
      label: "Failed",
      value: stats.failed,
      color: "#fb7185",
    },
  ];

  const maxValue = Math.max(
    ...chartItems.map((item) => item.value),
    1
  );

  const cards = [
    {
      label: "Total Missions",
      value: stats.total,
      icon: Activity,
      color: "#818cf8",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      color: "#34d399",
    },
    {
      label: "Success Rate",
      value: `${stats.successRate}%`,
      icon: Target,
      color: "#38bdf8",
    },
    {
      label: "Quality Score",
      value: `${stats.averageQuality}%`,
      icon: TrendingUp,
      color: "#fbbf24",
    },
  ];

  return (
    <section className="analytics-section">
      <div className="analytics-heading">
        <div>
          <div className="analytics-eyebrow">
            <Activity size={15} />
            SYSTEM INTELLIGENCE
          </div>

          <h2>Mission Analytics</h2>

          <p>
            Real-time performance insights from your mission database.
          </p>
        </div>

        <div className="analytics-live">
          <span />
          LIVE DATA
        </div>
      </div>

      {error && (
        <div className="analytics-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="analytics-loading">
          Loading mission intelligence...
        </div>
      ) : (
        <>
          <div className="analytics-grid">
            {cards.map((card, index) => {
              const Icon = card.icon;

              return (
                <motion.div
                  className="analytics-card"
                  key={card.label}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                >
                  <div className="analytics-card-top">
                    <span>{card.label}</span>

                    <Icon
                      size={19}
                      style={{ color: card.color }}
                    />
                  </div>

                  <div className="analytics-value">
                    {card.value}
                  </div>

                  <div className="analytics-card-bottom">
                    <span
                      className="analytics-dot"
                      style={{ background: card.color }}
                    />
                    Updated automatically
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="analytics-panels">
            <div className="analytics-panel">
              <div className="analytics-panel-title">
                <Activity size={18} />
                Mission Status
              </div>

              <div className="analytics-chart">
                {chartItems.map((item) => (
                  <div
                    className="analytics-chart-row"
                    key={item.label}
                  >
                    <div className="analytics-chart-label">
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>

                    <div className="analytics-bar-track">
                      <motion.div
                        className="analytics-bar"
                        initial={{ width: 0 }}
                        animate={{
                          width: `${(item.value / maxValue) * 100}%`,
                        }}
                        transition={{
                          duration: 0.8,
                          ease: "easeOut",
                        }}
                        style={{ background: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="analytics-panel">
              <div className="analytics-panel-title">
                <Clock3 size={18} />
                Execution Overview
              </div>

              <div className="analytics-overview-item">
                <span>Currently running</span>
                <strong>{stats.running}</strong>
              </div>

              <div className="analytics-overview-item">
                <span>Failed missions</span>
                <strong>{stats.failed}</strong>
              </div>

              <div className="analytics-overview-item">
                <span>Average duration</span>
                <strong>
                  {stats.averageDuration > 0
                    ? `${stats.averageDuration} min`
                    : "N/A"}
                </strong>
              </div>

              <div className="analytics-overview-item">
                <span>Quality evaluated</span>
                <strong>{stats.averageQuality}%</strong>
              </div>
            </div>
          </div>

          <div className="analytics-footer">
            <CheckCircle2 size={15} />
            Analytics connected to Mission Control API
          </div>
        </>
      )}
    </section>
  );
}
