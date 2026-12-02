
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  FileText,
  RefreshCw,
  CheckCircle2,
  Clock3,
  Activity,
  ChevronRight,
  CircleDot,
} from "lucide-react";

const API = "";

function parseJSON(value) {
  if (!value) return {};
  if (typeof value === "object") return value;

  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}

function statusColor(status) {
  const value = String(status || "").toLowerCase();

  if (["completed", "success"].includes(value)) return "#39e6a5";
  if (["failed", "error"].includes(value)) return "#ff647c";
  if (["cancelled", "canceled"].includes(value)) return "#a5a9c7";
  if (["running", "processing", "in_progress"].includes(value))
    return "#65b8ff";

  return "#f4c66a";
}

function formatValue(value) {
  if (value === null || value === undefined || value === "") {
    return "Not available";
  }

  if (typeof value === "object") {
    return JSON.stringify(value, null, 2);
  }

  return String(value);
}

export default function MissionDetailExplorer() {
  const [missions, setMissions] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [details, setDetails] = useState(null);
  const [progress, setProgress] = useState(null);
  const [search, setSearch] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState("");

  const loadMissions = useCallback(async () => {
    try {
      const response = await fetch(`${API}/api/tasks`);
      if (!response.ok) throw new Error("Could not load missions");

      const data = await response.json();
      const list = Array.isArray(data)
        ? data
        : data.tasks || data.data || [];

      setMissions(list);

      if (selectedId === null && list.length) {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingList(false);
    }
  }, [selectedId]);

  const loadDetails = useCallback(async (id) => {
    if (id === null || id === undefined) return;

    setLoadingDetails(true);
    setError("");

    try {
      const [detailResponse, progressResponse] = await Promise.all([
        fetch(`${API}/api/tasks/${id}`),
        fetch(`${API}/api/tasks/${id}/progress`),
      ]);

      if (!detailResponse.ok) {
        throw new Error("Could not load mission report");
      }

      const detailData = await detailResponse.json();
      const progressData = progressResponse.ok
        ? await progressResponse.json()
        : null;

      setDetails(detailData);
      setProgress(progressData);
    } catch (err) {
      setError(err.message);
      setDetails(null);
      setProgress(null);
    } finally {
      setLoadingDetails(false);
    }
  }, []);

  useEffect(() => {
    loadMissions();
  }, [loadMissions]);

  useEffect(() => {
    if (selectedId !== null) {
      loadDetails(selectedId);
    }
  }, [selectedId, loadDetails]);

  useEffect(() => {
    if (selectedId === null) return;

    const interval = setInterval(() => {
      loadDetails(selectedId);
    }, 7000);

    return () => clearInterval(interval);
  }, [selectedId, loadDetails]);

  const filteredMissions = missions.filter((mission) =>
    String(mission.task || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const selectedMission =
    missions.find((mission) => mission.id === selectedId) || {};

  const detail = details || {};
  const progressInfo = parseJSON(
    progress?.progress_json ||
      progress?.progress ||
      detail.progress_json ||
      detail.progress
  );

  const completedAgents =
    progressInfo.completed_agents ||
    progressInfo.completedAgents ||
    [];

  const currentAgent =
    progressInfo.current_agent ||
    progressInfo.currentAgent ||
    "Waiting for agent data";

  const progressPercent = Number(
    progressInfo.progress_percent ??
      progressInfo.progress ??
      progress?.progress_percent ??
      0
  );

  const report =
    detail.report ||
    detail.result ||
    detail.output ||
    detail.final_report ||
    detail.summary ||
    detail;

  const reportText =
    typeof report === "string"
      ? report
      : JSON.stringify(report, null, 2);

  return (
    <section className="mission-detail-explorer">
      <style>{`
        .mde {
          color: #e8edff;
        }

        .mission-detail-explorer {
          margin: 35px 0;
          color: #e8edff;
        }

        .mde-heading {
          margin-bottom: 22px;
        }

        .mde-kicker {
          color: #8198ff;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 3px;
          margin-bottom: 8px;
        }

        .mde-title {
          font-size: clamp(23px, 4vw, 31px);
          font-weight: 900;
          margin: 0;
        }

        .mde-subtitle {
          color: #8290b8;
          font-size: 12px;
          margin-top: 8px;
        }

        .mde-layout {
          display: grid;
          grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
          gap: 16px;
        }

        .mde-panel {
          min-width: 0;
          border: 1px solid rgba(125, 145, 210, 0.16);
          border-radius: 18px;
          padding: 20px;
          background: rgba(12, 17, 35, 0.78);
        }

        .mde-search {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px;
          border-radius: 11px;
          background: rgba(5, 9, 23, 0.7);
          border: 1px solid rgba(125, 145, 210, 0.15);
          margin-bottom: 15px;
          color: #8198ff;
        }

        .mde-search input {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #e8edff;
          font-size: 12px;
        }

        .mde-list {
          max-height: 430px;
          overflow-y: auto;
        }

        .mde-mission {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 11px;
          text-align: left;
          border: 1px solid transparent;
          border-radius: 11px;
          padding: 13px 11px;
          margin-bottom: 5px;
          background: transparent;
          color: #aab8dc;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .mde-mission:hover {
          background: rgba(100, 130, 255, 0.07);
        }

        .mde-mission.active {
          background: rgba(100, 130, 255, 0.12);
          border-color: rgba(125, 145, 255, 0.25);
          color: #e4ebff;
        }

        .mde-mission-text {
          flex: 1;
          min-width: 0;
        }

        .mde-mission-name {
          font-size: 12px;
          font-weight: 700;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .mde-mission-meta {
          color: #7180a8;
          font-size: 10px;
          margin-top: 5px;
        }

        .mde-detail-header {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: flex-start;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .mde-detail-title {
          font-size: 17px;
          font-weight: 800;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .mde-badge {
          font-size: 9px;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 1px;
          border-radius: 20px;
          padding: 7px 10px;
          white-space: nowrap;
        }

        .mde-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 20px;
        }

        .mde-stat {
          padding: 13px;
          border-radius: 12px;
          background: rgba(5, 9, 23, 0.55);
          border: 1px solid rgba(125, 145, 210, 0.1);
        }

        .mde-stat-label {
          color: #7180a8;
          font-size: 9px;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .mde-stat-value {
          color: #dce6ff;
          font-size: 19px;
          font-weight: 900;
          margin-top: 8px;
          overflow-wrap: anywhere;
        }

        .mde-section-title {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #b9c8ed;
          font-size: 12px;
          font-weight: 800;
          margin: 20px 0 12px;
        }

        .mde-progress-track {
          height: 8px;
          border-radius: 20px;
          background: rgba(120, 140, 190, 0.12);
          overflow: hidden;
        }

        .mde-progress-fill {
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #5b83ff, #65d5ff);
        }

        .mde-agent {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 10px 0;
          border-bottom: 1px solid rgba(125, 145, 210, 0.09);
          color: #aab8dc;
          font-size: 11px;
        }

        .mde-report {
          max-height: 300px;
          overflow: auto;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          padding: 15px;
          border-radius: 12px;
          background: rgba(5, 9, 23, 0.7);
          color: #9eafd8;
          font-family: "Consolas", monospace;
          font-size: 11px;
          line-height: 1.7;
        }

        .mde-empty {
          color: #7582a9;
          font-size: 12px;
          padding: 20px 5px;
        }

        .mde-refresh {
          display: flex;
          align-items: center;
          gap: 7px;
          border: 1px solid rgba(125, 145, 210, 0.15);
          border-radius: 9px;
          padding: 8px 10px;
          background: rgba(100, 130, 255, 0.08);
          color: #9eafd8;
          font-size: 10px;
          cursor: pointer;
        }

        @media (max-width: 800px) {
          .mde-layout {
            grid-template-columns: 1fr;
          }

          .mde-list {
            max-height: 260px;
          }
        }

        @media (max-width: 480px) {
          .mde-stats {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="mde-heading">
        <div className="mde-kicker">MISSION ARCHIVE / INSPECTION</div>
        <h2 className="mde-title">Mission Detail Explorer</h2>
        <div className="mde-subtitle">
          Inspect execution progress and mission reports.
        </div>
      </div>

      <div className="mde-layout">
        <div className="mde-panel">
          <div className="mde-search">
            <Search size={15} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search missions..."
            />
          </div>

          <div className="mde-list">
            {loadingList ? (
              <div className="mde-empty">Loading mission archive...</div>
            ) : filteredMissions.length === 0 ? (
              <div className="mde-empty">No matching missions.</div>
            ) : (
              filteredMissions.map((mission) => {
                const color = statusColor(mission.status);

                return (
                  <button
                    className={`mde-mission ${
                      selectedId === mission.id ? "active" : ""
                    }`}
                    key={mission.id}
                    onClick={() => setSelectedId(mission.id)}
                  >
                    <CircleDot size={15} color={color} />

                    <div className="mde-mission-text">
                      <div className="mde-mission-name">
                        {mission.task || `Mission #${mission.id}`}
                      </div>
                      <div className="mde-mission-meta">
                        ID #{mission.id} · {mission.status || "unknown"}
                      </div>
                    </div>

                    <ChevronRight size={14} />
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="mde-panel">
          <div className="mde-detail-header">
            <div className="mde-detail-title">
              {selectedMission.task || "Select a mission"}
            </div>

            <button
              className="mde-refresh"
              onClick={() => {
                loadMissions();
                if (selectedId !== null) loadDetails(selectedId);
              }}
            >
              <RefreshCw size={12} />
              REFRESH
            </button>
          </div>

          {error && (
            <div className="mde-empty">
              {error}. Check that your backend is running.
            </div>
          )}

          {loadingDetails ? (
            <div className="mde-empty">Loading mission details...</div>
          ) : details ? (
            <>
              <div className="mde-stats">
                <div className="mde-stat">
                  <div className="mde-stat-label">Mission ID</div>
                  <div className="mde-stat-value">
                    #{detail.id ?? selectedId}
                  </div>
                </div>

                <div className="mde-stat">
                  <div className="mde-stat-label">Quality Score</div>
                  <div className="mde-stat-value">
                    {detail.quality_score ??
                      detail.quality ??
                      "—"}
                  </div>
                </div>

                <div className="mde-stat">
                  <div className="mde-stat-label">Status</div>
                  <div
                    className="mde-stat-value"
                    style={{
                      color: statusColor(detail.status),
                      fontSize: 13,
                    }}
                  >
                    {detail.status || "Unknown"}
                  </div>
                </div>
              </div>

              <div className="mde-section-title">
                <Activity size={15} color="#65b8ff" />
                EXECUTION PROGRESS
                <span style={{ marginLeft: "auto" }}>
                  {progressPercent}%
                </span>
              </div>

              <div className="mde-progress-track">
                <motion.div
                  className="mde-progress-fill"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.min(
                      Math.max(progressPercent, 0),
                      100
                    )}%`,
                  }}
                  transition={{ duration: 0.6 }}
                />
              </div>

              <div
                style={{
                  color: "#8290b8",
                  fontSize: 10,
                  marginTop: 9,
                }}
              >
                Current agent: {currentAgent}
              </div>

              <div className="mde-section-title">
                <CheckCircle2 size={15} color="#39e6a5" />
                COMPLETED AGENTS
              </div>

              {completedAgents.length ? (
                completedAgents.map((agent, index) => (
                  <div className="mde-agent" key={index}>
                    <span>{String(agent)}</span>
                    <CheckCircle2 size={13} color="#39e6a5" />
                  </div>
                ))
              ) : (
                <div className="mde-empty">
                  Agent completion details are not available yet.
                </div>
              )}

              <div className="mde-section-title">
                <FileText size={15} color="#c49aff" />
                MISSION REPORT
              </div>

              <div className="mde-report">
                {formatValue(reportText)}
              </div>
            </>
          ) : (
            <div className="mde-empty">
              Select a mission from the archive to inspect it.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
