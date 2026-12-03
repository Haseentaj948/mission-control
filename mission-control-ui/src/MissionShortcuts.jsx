
import { useState } from "react";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  Code2,
  Database,
  FileText,
  GraduationCap,
  Rocket,
  Sparkles,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

const API = "";

const missions = [
  {
    title: "AI Learning Roadmap",
    description: "Build a structured learning plan",
    task: "Create a complete AI and Data Science learning roadmap for a beginner",
    icon: GraduationCap,
    color: "#8b9dff",
  },
  {
    title: "Analyze Dataset",
    description: "Explore data and find insights",
    task: "Analyze a dataset and provide data cleaning, visualization, and insights",
    icon: Database,
    color: "#50d6ff",
  },
  {
    title: "Generate Project Report",
    description: "Create a professional project report",
    task: "Generate a professional technical project report with objectives, methodology, results, and conclusion",
    icon: FileText,
    color: "#c49aff",
  },
  {
    title: "Python Code Assistant",
    description: "Plan and explain a Python solution",
    task: "Create a beginner-friendly Python solution with explanation, examples, and testing",
    icon: Code2,
    color: "#5fe0b0",
  },
  {
    title: "Research Mission",
    description: "Organize a research task",
    task: "Create a structured research brief with key questions, findings to investigate, and a summary",
    icon: BrainCircuit,
    color: "#ffb86b",
  },
  {
    title: "Custom AI Mission",
    description: "Launch a general-purpose task",
    task: "Create a useful AI and Data Science project idea with implementation steps",
    icon: Sparkles,
    color: "#ff83c7",
  },
];

export default function MissionShortcuts() {
  const [launching, setLaunching] = useState(null);
  const [message, setMessage] = useState("");

  async function launchMission(mission, index) {
    setLaunching(index);
    setMessage("");

    try {
      const response = await fetch(`${API}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          task: mission.task,
          priority: "Medium",
          deadline: null,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Mission launch failed"
        );
      }

      setMessage(`✓ ${mission.title} launched successfully`);
    } catch (error) {
      setMessage(`⚠ ${error.message}`);
    } finally {
      setLaunching(null);
    }
  }

  return (
    <section className="mission-shortcuts">
      <style>{`
        .mission-shortcuts {
          margin: 35px 0;
          color: #e8edff;
        }

        .ms-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 22px;
        }

        .ms-kicker {
          color: #8198ff;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 3px;
          margin-bottom: 8px;
        }

        .ms-heading {
          font-size: clamp(23px, 4vw, 31px);
          font-weight: 900;
          margin: 0;
          letter-spacing: -0.8px;
        }

        .ms-description {
          color: #8290b8;
          font-size: 12px;
          margin-top: 8px;
        }

        .ms-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
        }

        .ms-card {
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(125, 145, 210, 0.16);
          border-radius: 18px;
          padding: 21px;
          background: rgba(12, 17, 35, 0.78);
          transition:
            transform 0.25s ease,
            border-color 0.25s ease,
            background 0.25s ease;
        }

        .ms-card:hover {
          transform: translateY(-5px);
          border-color: rgba(125, 145, 255, 0.4);
          background: rgba(20, 28, 55, 0.9);
        }

        .ms-card-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          margin-bottom: 17px;
        }

        .ms-card-title {
          color: #e0e8ff;
          font-size: 14px;
          font-weight: 800;
          margin-bottom: 8px;
        }

        .ms-card-description {
          color: #7f8db5;
          font-size: 11px;
          line-height: 1.6;
          min-height: 34px;
        }

        .ms-launch {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          margin-top: 19px;
          padding: 11px;
          border-radius: 10px;
          border: 1px solid rgba(125, 145, 255, 0.2);
          background: rgba(100, 125, 255, 0.1);
          color: #a9baff;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .ms-launch:hover {
          background: rgba(100, 125, 255, 0.22);
          border-color: rgba(125, 145, 255, 0.5);
        }

        .ms-launch:disabled {
          opacity: 0.5;
          cursor: wait;
        }

        .ms-message {
          min-height: 20px;
          margin-top: 15px;
          color: #70e6b2;
          font-size: 12px;
        }

        @media (max-width: 850px) {
          .ms-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 520px) {
          .ms-grid {
            grid-template-columns: 1fr;
          }

          .ms-card {
            padding: 18px;
          }
        }
      `}</style>

      <div className="ms-header">
        <div>
          <div className="ms-kicker">MISSION OPERATIONS / RAPID DEPLOY</div>
          <h2 className="ms-heading">Mission Shortcuts</h2>
          <div className="ms-description">
            Launch frequently used AI missions instantly.
          </div>
        </div>

        <Rocket size={25} color="#8198ff" />
      </div>

      <div className="ms-grid">
        {missions.map((mission, index) => {
          const Icon = mission.icon;
          const isLaunching = launching === index;

          return (
            <motion.div
              className="ms-card"
              key={mission.title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.07 }}
            >
              <div
                className="ms-card-icon"
                style={{
                  color: mission.color,
                  background: `${mission.color}16`,
                  border: `1px solid ${mission.color}30`,
                }}
              >
                <Icon size={21} />
              </div>

              <div className="ms-card-title">{mission.title}</div>

              <div className="ms-card-description">
                {mission.description}
              </div>

              <button
                className="ms-launch"
                disabled={launching !== null}
                onClick={() => launchMission(mission, index)}
              >
                {isLaunching ? (
                  <LoaderCircle size={13} />
                ) : (
                  <Rocket size={13} />
                )}
                {isLaunching ? "LAUNCHING..." : "LAUNCH MISSION"}
              </button>
            </motion.div>
          );
        })}
      </div>

      <div className="ms-message">
        {message && (
          <>
            {message.startsWith("✓") && (
              <CheckCircle2
                size={14}
                style={{
                  display: "inline",
                  marginRight: "7px",
                }}
              />
            )}
            {message}
          </>
        )}
      </div>
    </section>
  );
}
