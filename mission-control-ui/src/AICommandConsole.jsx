
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Terminal, Send, Trash2, Wifi, WifiOff } from "lucide-react";

const API = "";

export default function AICommandConsole() {
  const [command, setCommand] = useState("");
  const [output, setOutput] = useState([
    "MISSION CONTROL TERMINAL v1.0",
    "Secure local connection initialized.",
    "Type 'help' to view available commands.",
    "",
  ]);
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState(false);

  const history = useRef([]);
  const historyIndex = useRef(-1);
  const terminalRef = useRef(null);
  const inputRef = useRef(null);

  function print(...lines) {
    setOutput((previous) => [...previous, ...lines]);
  }

  useEffect(() => {
    fetch(`${API}/api/tasks`)
      .then((response) => {
        if (!response.ok) throw new Error("Offline");
        setOnline(true);
      })
      .catch(() => setOnline(false));
  }, []);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop =
        terminalRef.current.scrollHeight;
    }
  }, [output]);

  async function execute(rawCommand) {
    const value = rawCommand.trim();
    if (!value) return;

    history.current.push(value);
    historyIndex.current = history.current.length;

    print(`> ${value}`);

    const lower = value.toLowerCase();

    if (lower === "help") {
      print(
        "AVAILABLE COMMANDS",
        "  help       - Show command list",
        "  status     - System and mission status",
        "  history    - Recent mission records",
        "  clear      - Clear terminal screen",
        "  launch:    - Launch a new mission",
        "  refresh    - Refresh backend connection",
        ""
      );
      return;
    }

    if (lower === "clear") {
      setOutput([
        "MISSION CONTROL TERMINAL",
        "Screen cleared.",
        "",
      ]);
      return;
    }

    if (lower === "refresh") {
      setBusy(true);
      try {
        const response = await fetch(`${API}/api/tasks`);
        if (!response.ok) throw new Error("Backend unavailable");
        setOnline(true);
        print("Connection refreshed successfully.", "");
      } catch {
        setOnline(false);
        print("ERROR: Backend is not responding.", "");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (lower === "status") {
      setBusy(true);
      try {
        const response = await fetch(`${API}/api/tasks`);
        if (!response.ok) throw new Error("Backend unavailable");

        const data = await response.json();
        const tasks = Array.isArray(data)
          ? data
          : data.tasks || data.data || [];

        const completed = tasks.filter((task) =>
          ["completed", "success"].includes(
            String(task.status).toLowerCase()
          )
        ).length;

        const running = tasks.filter((task) =>
          ["running", "in_progress", "processing"].includes(
            String(task.status).toLowerCase()
          )
        ).length;

        const failed = tasks.filter((task) =>
          ["failed", "error"].includes(
            String(task.status).toLowerCase()
          )
        ).length;

        setOnline(true);

        print(
          "SYSTEM STATUS",
          "  Backend: ONLINE",
          `  Total missions: ${tasks.length}`,
          `  Completed: ${completed}`,
          `  Running: ${running}`,
          `  Failed: ${failed}`,
          ""
        );
      } catch {
        setOnline(false);
        print("ERROR: Could not retrieve system status.", "");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (lower === "history") {
      setBusy(true);
      try {
        const response = await fetch(`${API}/api/tasks`);
        if (!response.ok) throw new Error("Request failed");

        const data = await response.json();
        const tasks = Array.isArray(data)
          ? data
          : data.tasks || data.data || [];

        const recent = [...tasks]
          .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
          .slice(0, 8);

        print("RECENT MISSION HISTORY");

        if (!recent.length) {
          print("  No missions found.");
        } else {
          recent.forEach((task) => {
            print(
              `  #${task.id} | ${task.status || "unknown"} | ${
                task.task || "Mission"
              }`
            );
          });
        }

        print("");
        setOnline(true);
      } catch {
        print("ERROR: Could not load mission history.", "");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (lower.startsWith("launch:")) {
      const task = value.slice(7).trim();

      if (!task) {
        print("Usage: launch: Describe your mission", "");
        return;
      }

      setBusy(true);
      print("Preparing mission launch...");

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
            data.detail || data.message || "Launch failed"
          );
        }

        setOnline(true);

        print(
          "MISSION LAUNCHED SUCCESSFULLY",
          `  Mission ID: ${data.id ?? data.task_id ?? "Created"}`,
          `  Task: ${task}`,
          ""
        );
      } catch (error) {
        print(`ERROR: ${error.message}`, "");
      } finally {
        setBusy(false);
      }

      return;
    }

    print(
      `Unknown command: ${value}`,
      "Type 'help' to see available commands.",
      ""
    );
  }

  function handleSubmit(event) {
    event.preventDefault();

    const value = command;
    setCommand("");

    execute(value);
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowUp") {
      event.preventDefault();

      const items = history.current;
      if (!items.length) return;

      historyIndex.current = Math.max(
        0,
        historyIndex.current - 1
      );

      setCommand(items[historyIndex.current] || "");
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      const items = history.current;
      historyIndex.current = Math.min(
        items.length,
        historyIndex.current + 1
      );

      setCommand(items[historyIndex.current] || "");
    }
  }

  return (
    <section className="ai-command-console">
      <style>{`
        .ai-command-console {
          margin: 35px 0;
          border-radius: 20px;
          overflow: hidden;
          border: 1px solid rgba(100, 145, 255, 0.25);
          background: #070b16;
          box-shadow: 0 0 45px rgba(60, 100, 255, 0.08);
          color: #dce6ff;
        }

        .acc-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          background: rgba(25, 35, 65, 0.55);
          border-bottom: 1px solid rgba(100, 145, 255, 0.15);
        }

        .acc-title {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .acc-connection {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .acc-terminal {
          height: 310px;
          overflow-y: auto;
          padding: 20px;
          font-family: "Consolas", "Courier New", monospace;
          font-size: 12px;
          line-height: 1.8;
          scrollbar-width: thin;
          scrollbar-color: #27365e transparent;
        }

        .acc-line {
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          color: #9eafd8;
        }

        .acc-line:first-child {
          color: #7ea4ff;
          font-weight: 800;
        }

        .acc-input-area {
          padding: 15px 18px;
          border-top: 1px solid rgba(100, 145, 255, 0.15);
          background: rgba(15, 22, 43, 0.65);
        }

        .acc-form {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .acc-prompt {
          color: #62e6b0;
          font-family: monospace;
          font-weight: 900;
        }

        .acc-input {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #e5edff;
          font-family: "Consolas", monospace;
          font-size: 13px;
        }

        .acc-input::placeholder {
          color: #536386;
        }

        .acc-button {
          border: 0;
          border-radius: 9px;
          padding: 9px 12px;
          background: #536fff;
          color: white;
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
        }

        .acc-button:disabled {
          opacity: 0.5;
          cursor: wait;
        }

        .acc-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          padding: 10px 18px;
          color: #64759e;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .acc-clear {
          display: flex;
          align-items: center;
          gap: 6px;
          border: 0;
          background: transparent;
          color: #8194c2;
          cursor: pointer;
          font-size: 10px;
        }

        @media (max-width: 520px) {
          .acc-terminal {
            height: 270px;
            padding: 14px;
          }

          .acc-input-area {
            padding: 12px;
          }

          .acc-button span {
            display: none;
          }
        }
      `}</style>

      <div className="acc-header">
        <div className="acc-title">
          <Terminal size={18} color="#7ea4ff" />
          AI COMMAND CONSOLE
        </div>

        <div
          className="acc-connection"
          style={{ color: online ? "#42e6a7" : "#ff7188" }}
        >
          {online ? <Wifi size={13} /> : <WifiOff size={13} />}
          {online ? "CONNECTED" : "DISCONNECTED"}
        </div>
      </div>

      <div className="acc-terminal" ref={terminalRef}>
        {output.map((line, index) => (
          <motion.div
            key={index}
            className="acc-line"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {line || "\u00A0"}
          </motion.div>
        ))}
      </div>

      <div className="acc-input-area">
        <form className="acc-form" onSubmit={handleSubmit}>
          <span className="acc-prompt">MC &gt;</span>

          <input
            ref={inputRef}
            className="acc-input"
            value={command}
            onChange={(event) => setCommand(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter a command..."
            autoComplete="off"
            spellCheck={false}
          />

          <button
            className="acc-button"
            type="submit"
            disabled={busy || !command.trim()}
          >
            <Send size={13} />
            <span>EXECUTE</span>
          </button>
        </form>
      </div>

      <div className="acc-footer">
        <span>LOCAL COMMAND INTERFACE</span>

        <button
          className="acc-clear"
          type="button"
          onClick={() =>
            setOutput([
              "MISSION CONTROL TERMINAL",
              "Screen cleared.",
              "",
            ])
          }
        >
          <Trash2 size={12} />
          CLEAR OUTPUT
        </button>
      </div>
    </section>
  );
}
