
import { useEffect, useState } from "react";

const API = "";

export default function MissionActivityReplay() {
  const [missions, setMissions] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [progress, setProgress] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [replayStep, setReplayStep] = useState(0);
  const [loading, setLoading] = useState(true);

  async function loadMissions() {
    try {
      const response = await fetch(`${API}/api/tasks`);
      if (!response.ok) throw new Error("Failed");

      const data = await response.json();
      const list = Array.isArray(data) ? data : data.tasks || [];

      setMissions(list);

      if (list.length && !selectedId) {
        setSelectedId(String(list[0].id));
      }
    } catch {
      setMissions([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadProgress(id) {
    if (!id) return;

    try {
      const response = await fetch(
        `${API}/api/tasks/${id}/progress`
      );

      if (response.ok) {
        const data = await response.json();
        setProgress(data);
      } else {
        setProgress(null);
      }
    } catch {
      setProgress(null);
    }
  }

  useEffect(() => {
    loadMissions();
    const interval = setInterval(loadMissions, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    loadProgress(selectedId);
    setReplayStep(0);
    setPlaying(false);
  }, [selectedId]);

  const mission = missions.find(
    (item) => String(item.id) === String(selectedId)
  );

  const completedAgents =
    progress?.completed_agents ||
    progress?.progress?.completed_agents ||
    mission?.completed_agents ||
    [];

  const currentAgent =
    progress?.current_agent ||
    progress?.progress?.current_agent ||
    mission?.current_agent ||
    "Mission Coordinator";

  const rawPercent =
    progress?.progress_percent ??
    progress?.progress?.progress_percent ??
    mission?.progress_percent ??
    (mission?.status === "completed" ? 100 : 0);

  const percent = Math.max(
    0,
    Math.min(100, Number(rawPercent) || 0)
  );

  const agents = [
    "Mission Coordinator",
    "Planner Agent",
    "Researcher Agent",
    "Writer Agent",
    "Verifier Agent",
    "Mission Completed",
  ];

  const timeline = agents.map((name, index) => ({
    name,
    index,
    completed:
      index === 0 ||
      index <= completedAgents.length ||
      (mission?.status === "completed" && index < agents.length),
  }));

  function startReplay() {
    setReplayStep(0);
    setPlaying(true);
  }

  useEffect(() => {
    if (!playing) return;

    const timer = setInterval(() => {
      setReplayStep((step) => {
        if (step >= timeline.length - 1) {
          setPlaying(false);
          return step;
        }
        return step + 1;
      });
    }, 700);

    return () => clearInterval(timer);
  }, [playing, timeline.length]);

  return (
    <section className="activity-replay">
      <style>{`
        .activity-replay {
          margin: 28px 0;
          padding: 26px;
          border-radius: 22px;
          border: 1px solid rgba(150, 110, 255, .25);
          background:
            radial-gradient(circle at 90% 0%,
              rgba(130, 70, 255, .16), transparent 35%),
            linear-gradient(145deg, #111426, #080b16);
          color: #edf0ff;
          font-family: Inter, system-ui, sans-serif;
          overflow: hidden;
        }

        .replay-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }

        .replay-title {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
        }

        .replay-subtitle {
          margin: 7px 0 0;
          color: #929bbd;
          font-size: 13px;
        }

        .replay-live {
          padding: 8px 12px;
          border-radius: 30px;
          border: 1px solid rgba(160, 120, 255, .35);
          background: rgba(130, 80, 255, .1);
          color: #c2a7ff;
          font-size: 11px;
          letter-spacing: 1px;
        }

        .replay-select {
          width: 100%;
          padding: 13px;
          border-radius: 12px;
          border: 1px solid rgba(140, 130, 230, .25);
          background: #0b1020;
          color: #e8eaff;
          outline: none;
        }

        .replay-overview {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin: 18px 0;
        }

        .replay-metric {
          padding: 16px;
          border-radius: 15px;
          background: rgba(255,255,255,.035);
          border: 1px solid rgba(150,150,220,.12);
        }

        .replay-metric small {
          color: #919bbd;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .replay-metric strong {
          display: block;
          margin-top: 8px;
          font-size: 25px;
        }

        .replay-progress-track {
          height: 9px;
          margin: 15px 0 24px;
          overflow: hidden;
          border-radius: 20px;
          background: #20243b;
        }

        .replay-progress-fill {
          height: 100%;
          border-radius: 20px;
          background: linear-gradient(90deg, #7457ff, #42d9ff);
          box-shadow: 0 0 18px rgba(100,120,255,.5);
          transition: width .6s ease;
        }

        .replay-timeline {
          position: relative;
          display: grid;
          gap: 12px;
        }

        .replay-step {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px;
          border-radius: 14px;
          border: 1px solid rgba(140,150,220,.12);
          background: rgba(255,255,255,.025);
          transition: .3s ease;
        }

        .replay-step.active {
          border-color: rgba(140,110,255,.65);
          background: rgba(110,80,255,.12);
          transform: translateX(5px);
          box-shadow: 0 0 24px rgba(100,80,255,.1);
        }

        .replay-step.done .replay-node {
          background: #3bcead;
          color: #071c18;
        }

        .replay-node {
          display: grid;
          place-items: center;
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #252b45;
          color: #a8b3d8;
          font-size: 13px;
          font-weight: 800;
        }

        .replay-step-name {
          font-size: 13px;
          font-weight: 700;
        }

        .replay-step-status {
          margin-top: 5px;
          color: #8995b9;
          font-size: 11px;
        }

        .replay-controls {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-top: 20px;
        }

        .replay-button {
          padding: 12px 18px;
          border: 1px solid rgba(140,120,255,.3);
          border-radius: 12px;
          background: rgba(110,80,255,.15);
          color: #e9e5ff;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .replay-button:hover {
          transform: translateY(-2px);
          background: rgba(110,80,255,.3);
        }

        .replay-button.primary {
          background: linear-gradient(135deg, #6748e8, #3d8bff);
          color: white;
          border: none;
        }

        .replay-note {
          margin-top: 15px;
          color: #8792b3;
          font-size: 11px;
          line-height: 1.6;
        }

        @media(max-width: 600px) {
          .activity-replay { padding: 18px; }
        }
      `}</style>

      <div className="replay-head">
        <div>
          <h2 className="replay-title">🎬 Mission Activity Replay</h2>
          <p className="replay-subtitle">
            Visualize the agent workflow of your missions
          </p>
        </div>

        <span className="replay-live">● REPLAY ENGINE</span>
      </div>

      <select
        className="replay-select"
        value={selectedId}
        onChange={(event) => setSelectedId(event.target.value)}
      >
        <option value="">Select a mission</option>
        {missions.map((item) => (
          <option key={item.id} value={String(item.id)}>
            #{item.id} — {item.task || item.title || "Mission"}
          </option>
        ))}
      </select>

      <div className="replay-overview">
        <div className="replay-metric">
          <small>Mission Progress</small>
          <strong>{percent}%</strong>
        </div>

        <div className="replay-metric">
          <small>Current Agent</small>
          <strong style={{ fontSize: 16, marginTop: 12 }}>
            {currentAgent}
          </strong>
        </div>
      </div>

      <div className="replay-progress-track">
        <div
          className="replay-progress-fill"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="replay-timeline">
        {timeline.map((step) => {
          const isActive = playing && replayStep === step.index;
          const isDone = playing
            ? replayStep > step.index
            : step.completed;

          return (
            <div
              key={step.index}
              className={`replay-step ${
                isActive ? "active" : ""
              } ${isDone ? "done" : ""}`}
            >
              <div className="replay-node">
                {isDone ? "✓" : step.index + 1}
              </div>

              <div>
                <div className="replay-step-name">
                  {step.name}
                </div>

                <div className="replay-step-status">
                  {isActive
                    ? "▶ Replaying activity..."
                    : isDone
                    ? "Completed"
                    : "Waiting"}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="replay-controls">
        <button className="replay-button primary" onClick={startReplay}>
          ▶ Start Replay
        </button>

        <button
          className="replay-button"
          onClick={() => {
            setPlaying(false);
            setReplayStep(0);
          }}
        >
          ↺ Reset
        </button>

        <button
          className="replay-button"
          onClick={() => loadProgress(selectedId)}
        >
          ↻ Refresh
        </button>
      </div>

      <p className="replay-note">
        {loading
          ? "Loading mission history..."
          : "Replay animates the standard agent workflow. Live progress and completed-agent data come from your backend when available."}
      </p>
    </section>
  );
}
