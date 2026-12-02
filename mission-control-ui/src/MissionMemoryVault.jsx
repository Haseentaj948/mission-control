
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Brain,
  Search,
  Bookmark,
  Trash2,
  Plus,
  Database,
  Clock,
  CheckCircle2,
} from "lucide-react";

const STORAGE_KEY = "mission-control-memory-vault";

export default function MissionMemoryVault() {
  const [memories, setMemories] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Learning");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(memories)
    );
  }, [memories]);

  const filteredMemories = useMemo(() => {
    const query = search.toLowerCase();

    return memories.filter((memory) =>
      `${memory.title} ${memory.content} ${memory.category}`
        .toLowerCase()
        .includes(query)
    );
  }, [memories, search]);

  function saveMemory(event) {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      setMessage("Please enter both a title and memory.");
      return;
    }

    const newMemory = {
      id: Date.now(),
      title: title.trim(),
      content: content.trim(),
      category,
      createdAt: new Date().toISOString(),
    };

    setMemories((previous) => [newMemory, ...previous]);
    setTitle("");
    setContent("");
    setCategory("Learning");
    setShowForm(false);
    setMessage("Memory saved successfully.");
  }

  function deleteMemory(id) {
    setMemories((previous) =>
      previous.filter((memory) => memory.id !== id)
    );
  }

  function clearVault() {
    if (memories.length === 0) return;

    const confirmed = window.confirm(
      "Delete all saved memories from this browser?"
    );

    if (confirmed) {
      setMemories([]);
      setMessage("Vault cleared.");
    }
  }

  return (
    <section className="mission-memory-vault">
      <style>{`
        .mmv {
          color: #e8edff;
        }

        .mission-memory-vault {
          margin: 35px 0;
          color: #e8edff;
        }

        .mmv-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }

        .mmv-kicker {
          color: #b18aff;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 3px;
          margin-bottom: 8px;
        }

        .mmv-title {
          font-size: clamp(23px, 4vw, 31px);
          font-weight: 900;
          margin: 0;
        }

        .mmv-subtitle {
          color: #8290b8;
          font-size: 12px;
          margin-top: 8px;
        }

        .mmv-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid rgba(170, 130, 255, 0.3);
          border-radius: 11px;
          padding: 11px 15px;
          background: rgba(150, 100, 255, 0.12);
          color: #c4aaff;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .mmv-button:hover {
          background: rgba(150, 100, 255, 0.22);
        }

        .mmv-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 13px;
          margin-bottom: 18px;
        }

        .mmv-stat {
          padding: 18px;
          border-radius: 16px;
          border: 1px solid rgba(125, 145, 210, 0.15);
          background: rgba(12, 17, 35, 0.78);
        }

        .mmv-stat-label {
          color: #8290b8;
          font-size: 10px;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .mmv-stat-value {
          font-size: 25px;
          font-weight: 900;
          margin-top: 10px;
        }

        .mmv-search {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px;
          border: 1px solid rgba(125, 145, 210, 0.15);
          border-radius: 12px;
          background: rgba(5, 9, 23, 0.7);
          color: #b18aff;
          margin-bottom: 18px;
        }

        .mmv-search input {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #e8edff;
          font-size: 12px;
        }

        .mmv-form {
          padding: 20px;
          border: 1px solid rgba(170, 130, 255, 0.2);
          border-radius: 17px;
          background: rgba(20, 18, 43, 0.75);
          margin-bottom: 18px;
        }

        .mmv-form input,
        .mmv-form textarea,
        .mmv-form select {
          width: 100%;
          padding: 12px;
          margin-bottom: 12px;
          border-radius: 10px;
          border: 1px solid rgba(125, 145, 210, 0.18);
          background: rgba(5, 9, 23, 0.7);
          color: #e8edff;
          outline: none;
          font-size: 12px;
        }

        .mmv-form textarea {
          min-height: 130px;
          resize: vertical;
        }

        .mmv-form input:focus,
        .mmv-form textarea:focus,
        .mmv-form select:focus {
          border-color: #a18aff;
        }

        .mmv-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .mmv-card {
          padding: 20px;
          border: 1px solid rgba(125, 145, 210, 0.15);
          border-radius: 17px;
          background: rgba(12, 17, 35, 0.78);
          min-width: 0;
        }

        .mmv-card-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }

        .mmv-category {
          color: #b18aff;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .mmv-card-title {
          color: #e0e8ff;
          font-size: 14px;
          font-weight: 800;
          margin-top: 8px;
          overflow-wrap: anywhere;
        }

        .mmv-content {
          color: #9eafd8;
          font-size: 12px;
          line-height: 1.7;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          margin: 15px 0;
        }

        .mmv-date {
          color: #7180a8;
          font-size: 10px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .mmv-delete {
          border: 0;
          background: transparent;
          color: #7180a8;
          cursor: pointer;
          padding: 5px;
        }

        .mmv-delete:hover {
          color: #ff7188;
        }

        .mmv-empty {
          padding: 35px 20px;
          text-align: center;
          color: #7582a9;
          border: 1px dashed rgba(125, 145, 210, 0.2);
          border-radius: 16px;
          font-size: 12px;
        }

        .mmv-message {
          color: #70e6b2;
          font-size: 11px;
          margin: 10px 0;
        }

        @media (max-width: 700px) {
          .mmv-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 480px) {
          .mmv-stats {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="mmv-header">
        <div>
          <div className="mmv-kicker">
            KNOWLEDGE SYSTEM / PERSISTENT STORAGE
          </div>
          <h2 className="mmv-title">Mission Memory Vault</h2>
          <div className="mmv-subtitle">
            Save, organize, and search reusable mission knowledge.
          </div>
        </div>

        <button
          className="mmv-button"
          onClick={() => setShowForm((value) => !value)}
        >
          <Plus size={15} />
          SAVE MEMORY
        </button>
      </div>

      <div className="mmv-stats">
        <div className="mmv-stat">
          <div className="mmv-stat-label">Stored Memories</div>
          <div className="mmv-stat-value">{memories.length}</div>
        </div>

        <div className="mmv-stat">
          <div className="mmv-stat-label">Categories</div>
          <div className="mmv-stat-value">
            {new Set(memories.map((memory) => memory.category)).size}
          </div>
        </div>

        <div className="mmv-stat">
          <div className="mmv-stat-label">Search Results</div>
          <div className="mmv-stat-value">
            {filteredMemories.length}
          </div>
        </div>
      </div>

      {showForm && (
        <motion.form
          className="mmv-form"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={saveMemory}
        >
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Memory title..."
            maxLength={150}
            required
          />

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option>Learning</option>
            <option>Project</option>
            <option>Research</option>
            <option>Code</option>
            <option>Ideas</option>
            <option>Other</option>
          </select>

          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Write the knowledge you want to keep..."
            maxLength={15000}
            required
          />

          <button className="mmv-button" type="submit">
            <Bookmark size={14} />
            STORE MEMORY
          </button>
        </motion.form>
      )}

      <div className="mmv-search">
        <Search size={15} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search your saved knowledge..."
        />
      </div>

      {message && <div className="mmv-message">{message}</div>}

      {filteredMemories.length === 0 ? (
        <div className="mmv-empty">
          <Brain
            size={30}
            style={{ marginBottom: 12, opacity: 0.6 }}
          />
          <div>
            {memories.length
              ? "No memories match your search."
              : "Your vault is empty. Save your first useful mission note."}
          </div>
        </div>
      ) : (
        <div className="mmv-grid">
          {filteredMemories.map((memory, index) => (
            <motion.article
              className="mmv-card"
              key={memory.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
            >
              <div className="mmv-card-top">
                <div>
                  <div className="mmv-category">
                    {memory.category}
                  </div>
                  <div className="mmv-card-title">
                    {memory.title}
                  </div>
                </div>

                <button
                  className="mmv-delete"
                  title="Delete memory"
                  onClick={() => deleteMemory(memory.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="mmv-content">{memory.content}</div>

              <div className="mmv-date">
                <Clock size={11} />
                {new Date(memory.createdAt).toLocaleString()}
                <CheckCircle2
                  size={11}
                  style={{ marginLeft: "auto", color: "#39e6a5" }}
                />
                <Database size={11} />
                LOCAL
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {memories.length > 0 && (
        <div style={{ textAlign: "right", marginTop: 15 }}>
          <button
            className="mmv-delete"
            onClick={clearVault}
            style={{ fontSize: 10 }}
          >
            CLEAR ALL MEMORIES
          </button>
        </div>
      )}
    </section>
  );
}
