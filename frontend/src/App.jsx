import { useEffect, useState } from "react";

const API = "https://todo-app-wtqr.onrender.com";

function App() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API}/tasks`);
      const data = await res.json();
      setTasks(data);
    } catch {
      setError("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const addTask = async () => {
    if (!text.trim()) return;
    setAdding(true);
    setError("");
    try {
      const res = await fetch(`${API}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTasks([data, ...tasks]);
      setText("");
    } catch (e) {
      setError(e.message || "Failed to add task.");
    } finally {
      setAdding(false);
    }
  };

  const toggleTask = async (id) => {
    try {
      const res = await fetch(`${API}/tasks/${id}`, { method: "PATCH" });
      const updated = await res.json();
      setTasks(tasks.map((t) => (t._id === id ? updated : t)));
    } catch {
      setError("Failed to update task.");
    }
  };

  const deleteTask = async (id) => {
    try {
      await fetch(`${API}/tasks/${id}`, { method: "DELETE" });
      setTasks(tasks.filter((t) => t._id !== id));
    } catch {
      setError("Failed to delete task.");
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter") addTask();
  };

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "done") return t.completed;
    return true;
  });

  const doneCount = tasks.filter((t) => t.completed).length;

  return (
    <div
      className="min-h-screen flex flex-col items-center px-4 py-16"
      style={{ animation: "fadeIn 0.4s ease forwards" }}
    >
      {/* Header */}
      <div className="w-full max-w-xl mb-10">
        <div className="flex items-center gap-3 mb-1">
          <span
            className="text-xs tracking-widest uppercase"
            style={{ fontFamily: "'DM Mono', monospace", color: "#71717a" }}
          >
            
          </span>
          <div className="h-px flex-1" style={{ backgroundColor: "#27272a" }} />
        </div>
        <h1
          className="text-4xl font-semibold tracking-tight"
          style={{ fontFamily: "'DM Sans', sans-serif", color: "#ffffff" }}
        >
          Task Board
        </h1>
        <p
          className="text-sm mt-1"
          style={{ fontFamily: "'DM Mono', monospace", color: "#71717a" }}
        >
          {doneCount}/{tasks.length} completed
        </p>
      </div>

      {/* Input */}
      <div className="w-full max-w-xl mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKey}
            placeholder="What needs to be done?"
            className="flex-1 outline-none px-4 py-3 rounded-lg text-sm transition-colors duration-200"
            style={{
              backgroundColor: "#18181b",
              border: "1px solid #3f3f46",
              color: "#ffffff",
              fontFamily: "'DM Sans', sans-serif",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#a1a1aa")}
            onBlur={(e) => (e.target.style.borderColor = "#3f3f46")}
          />
          <button
            onClick={addTask}
            disabled={adding || !text.trim()}
            className="font-medium text-sm px-5 py-3 rounded-lg transition-all duration-200 shrink-0 flex items-center gap-2"
            style={{
              backgroundColor: adding || !text.trim() ? "#3f3f46" : "#ffffff",
              color: adding || !text.trim() ? "#71717a" : "#000000",
              cursor: adding || !text.trim() ? "not-allowed" : "pointer",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            {adding ? (
              <>
                <Spinner /> Adding
              </>
            ) : (
              "Add Task"
            )}
          </button>
        </div>
        {error && (
          <p
            className="text-xs mt-2 pl-1"
            style={{ fontFamily: "'DM Mono', monospace", color: "#f87171" }}
          >
            {error}
          </p>
        )}
      </div>

      {/* Filter Tabs */}
      <div
        className="w-full max-w-xl mb-4 flex gap-1 p-1 rounded-lg"
        style={{ backgroundColor: "#18181b", border: "1px solid #27272a" }}
      >
        {["all", "active", "done"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="flex-1 py-2 rounded-md text-xs uppercase tracking-wider transition-all duration-200"
            style={{
              fontFamily: "'DM Mono', monospace",
              backgroundColor: filter === f ? "#3f3f46" : "transparent",
              color: filter === f ? "#ffffff" : "#71717a",
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="w-full max-w-xl flex flex-col gap-2">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="text-center py-16 text-sm"
            style={{ fontFamily: "'DM Mono', monospace", color: "#52525b" }}
          >
            {filter === "done"
              ? "Nothing completed yet."
              : filter === "active"
              ? "No active tasks."
              : "No tasks yet. Add one above."}
          </div>
        ) : (
          filtered.map((task, i) => (
            <TaskItem
              key={task._id}
              task={task}
              index={i}
              onToggle={toggleTask}
              onDelete={deleteTask}
            />
          ))
        )}
      </div>

      {/* Footer */}
      {tasks.length > 0 && (
        <div
          className="w-full max-w-xl mt-8 pt-4 flex justify-between items-center"
          style={{ borderTop: "1px solid #27272a" }}
        >
          <span
            className="text-xs"
            style={{ fontFamily: "'DM Mono', monospace", color: "#52525b" }}
          >
            {tasks.filter((t) => !t.completed).length} remaining
          </span>
          <span
            className="text-xs"
            style={{ fontFamily: "'DM Mono', monospace", color: "#3f3f46" }}
          >
            MERN · MongoDB · Express · React · Node
          </span>
        </div>
      )}
    </div>
  );
}

function TaskItem({ task, index, onToggle, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(task._id);
  };

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200"
      style={{
        backgroundColor: "#18181b",
        border: `1px solid ${hovered ? "#3f3f46" : "#27272a"}`,
        animation: `slideIn 0.25s ease forwards`,
        animationDelay: `${index * 40}ms`,
        
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggle(task._id)}
        className="shrink-0 flex items-center justify-center rounded transition-all duration-200"
        style={{
          width: "20px",
          height: "20px",
          border: `2px solid ${task.completed ? "#a1a1aa" : "#52525b"}`,
          backgroundColor: task.completed ? "#a1a1aa" : "transparent",
        }}
      >
        {task.completed && (
          <svg
            width="10"
            height="10"
            fill="none"
            viewBox="0 0 24 24"
            stroke="#000"
            strokeWidth={3.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </button>

      {/* Text */}
      <span
        className="flex-1 text-sm transition-all duration-200"
        style={{
          fontFamily: "'DM Sans', sans-serif",
          color: task.completed ? "#52525b" : "#e4e4e7",
          textDecoration: task.completed ? "line-through" : "none",
        }}
      >
        {task.text}
      </span>

      {/* Delete */}
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="flex items-center justify-center p-1 rounded transition-all duration-200"
        style={{
          color: "#52525b",
          opacity: hovered ? 1 : 0,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "#f87171")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "#52525b")}
        title="Delete task"
      >
        {deleting ? (
          <Spinner />
        ) : (
          <svg
            width="16"
            height="16"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        )}
      </button>
    </div>
  );
}

function Spinner({ size = "sm" }) {
  const dim = size === "lg" ? 24 : 14;
  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 24 24"
      fill="none"
      style={{ animation: "spin 0.8s linear infinite", color: "#71717a" }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
      <path fill="currentColor" opacity="0.75" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

export default App;