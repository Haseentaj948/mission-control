
import { useEffect, useState } from "react";

const API = "";

export default function MissionExportCenter() {
  const [missions, setMissions] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [selectedMission, setSelectedMission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState("");

  async function loadMissions() {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/tasks`);
      if (!response.ok) throw new Error("Could not load missions");

      const data = await response.json();
      const list = Array.isArray(data) ? data : data.tasks || [];

      setMissions(list);

      if (list.length && !selectedId) {
        setSelectedId(String(list[0].id));
      }
    } catch (error) {
      setMessage("Backend connection failed. Start your FastAPI server.");
    } finally {
      setLoading(false);
    }
  }

  async function loadSelectedMission(id) {
    if (!id) {
      setSelectedMission(null);
      return;
    }

    try {
      const response = await fetch(`${API}/api/tasks/${id}`);

      if (response.ok) {
        const data = await response.json();
        setSelectedMission(data.task || data);
      } else {
        const fallback = missions.find(
          (mission) => String(mission.id) === String(id)
        );
        setSelectedMission(fallback || null);
      }
    } catch {
      const fallback = missions.find(
        (mission) => String(mission.id) === String(id)
      );
      setSelectedMission(fallback || null);
    }
  }

  useEffect(() => {
    loadMissions();
  }, []);

  useEffect(() => {
    loadSelectedMission(selectedId);
  }, [selectedId, missions]);

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  function safeName(value) {
    return String(value || "mission")
      .replace(/[^a-z0-9-_]/gi, "_")
      .slice(0, 50);
  }

  function exportHistoryJSON() {
    downloadFile(
      "mission-control-history.json",
      JSON.stringify(missions, null, 2),
      "application/json"
    );
    setMessage("Mission history exported successfully.");
  }

  function exportMissionJSON() {
    if (!selectedMission) {
      setMessage("Select a mission first.");
      return;
    }

    downloadFile(
      `mission_${safeName(selectedId)}.json`,
      JSON.stringify(selectedMission, null, 2),
      "application/json"
    );
    setMessage("Mission report exported as JSON.");
  }

  function exportMissionTXT() {
    if (!selectedMission) {
      setMessage("Select a mission first.");
      return;
    }

    const mission = selectedMission;
    const report =
      mission.report ||
      mission.result ||
      mission.output ||
      mission.description ||
      "No detailed report was returned by the backend.";

    const text = `
MISSION CONTROL
========================================

Mission ID: ${mission.id ?? selectedId}
Mission: ${mission.task || mission.title || "Untitled Mission"}
Status: ${mission.status || "Unknown"}
Quality Score: ${mission.quality_score ?? "N/A"}
Created At: ${mission.created_at || "N/A"}

REPORT
========================================

${typeof report === "string"
  ? report
  : JSON.stringify(report, null, 2)}

========================================
Exported from Mission Control
`;

    downloadFile(
      `mission_${safeName(selectedId)}_report.txt`,
      text,
      "text/plain"
    );

    setMessage("Mission report exported as TXT.");
  }

  return (
    <section className="export-center">
      <style>{`
        .export-center {
          margin: 28px 0;
          padding: 26px;
          border: 1px solid rgba(83, 150, 255, .22);
          border-radius: 22px;
          background:
            radial-gradient(circle at top right,
              rgba(55, 110, 255, .13), transparent 38%),
            linear-gradient(145deg, #101827, #080d18);
          color: #eaf2ff;
          font-family: Inter, system-ui, sans-serif;
          box-shadow: 0 18px 50px rgba(0, 0, 0, .22);
        }

        .export-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }

        .export-title {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -.5px;
        }

        .export-subtitle {
          margin: 7px 0 0;
          color: #8ea5c7;
          font-size: 13px;
        }

        .export-badge {
          padding: 8px 12px;
          border: 1px solid rgba(65, 220, 190, .3);
          border-radius: 30px;
          color: #64e8c4;
          background: rgba(65, 220, 190, .07);
          font-size: 11px;
          letter-spacing: 1px;
        }

        .export-stats {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 20px;
        }

        .export-stat {
          padding: 16px;
          border: 1px solid rgba(130, 160, 210, .13);
          border-radius: 15px;
          background: rgba(255, 255, 255, .025);
        }

        .export-stat-label {
          color: #91a5c4;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .export-stat-value {
          margin-top: 8px;
          font-size: 25px;
          font-weight: 800;
        }

        .export-label {
          display: block;
          margin: 18px 0 8px;
          color: #a8bad6;
          font-size: 12px;
          font-weight: 700;
        }

        .export-select {
          width: 100%;
          padding: 13px;
          border: 1px solid rgba(110, 155, 230, .25);
          border-radius: 12px;
          outline: none;
          background: #0b1423;
          color: #eaf2ff;
          font-size: 13px;
        }

        .export-actions {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin-top: 18px;
        }

        .export-button {
          padding: 13px 10px;
          border: 1px solid rgba(90, 150, 255, .25);
          border-radius: 12px;
          background: rgba(55, 115, 255, .12);
          color: #dceaff;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s ease;
        }

        .export-button:hover {
          transform: translateY(-2px);
          border-color: #5794ff;
          background: rgba(55, 115, 255, .24);
          box-shadow: 0 8px 24px rgba(55, 115, 255, .12);
        }

        .export-button.primary {
          background: linear-gradient(135deg, #2868e8, #6547d9);
          border-color: transparent;
          color: white;
        }

        .export-message {
          min-height: 18px;
          margin-top: 16px;
          color: #68e8c4;
          font-size: 12px;
        }

        @media (max-width: 600px) {
          .export-center {
            padding: 18px;
          }

          .export-actions {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="export-header">
        <div>
          <h2 className="export-title">📦 Mission Export Center</h2>
          <p className="export-subtitle">
            Download your mission records and reports
          </p>
        </div>

        <span className="export-badge">● EXPORT SYSTEM READY</span>
      </div>

      <div className="export-stats">
        <div className="export-stat">
          <div className="export-stat-label">Stored Missions</div>
          <div className="export-stat-value">
            {loading ? "..." : missions.length}
          </div>
        </div>

        <div className="export-stat">
          <div className="export-stat-label">Selected Mission</div>
          <div className="export-stat-value">
            {selectedId ? `#${selectedId}` : "—"}
          </div>
        </div>
      </div>

      <label className="export-label">SELECT MISSION</label>

      <select
        className="export-select"
        value={selectedId}
        onChange={(event) => setSelectedId(event.target.value)}
      >
        <option value="">Choose a mission...</option>

        {missions.map((mission) => (
          <option key={mission.id} value={String(mission.id)}>
            #{mission.id} — {mission.task || mission.title || "Untitled"}
          </option>
        ))}
      </select>

      <div className="export-actions">
        <button
          className="export-button primary"
          onClick={exportHistoryJSON}
        >
          ↓ History JSON
        </button>

        <button
          className="export-button"
          onClick={exportMissionJSON}
        >
          ↓ Mission JSON
        </button>

        <button
          className="export-button"
          onClick={exportMissionTXT}
        >
          ↓ Report TXT
        </button>
      </div>

      <div className="export-message">
        {loading
          ? "Connecting to mission database..."
          : message || "Select a mission and choose an export format."}
      </div>
    </section>
  );
}
