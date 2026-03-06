import { useState, useEffect } from "react";
import * as api from "./api";

// ── Alert ─────────────────────────────────────────────────────────────────────
function Alert({ message, type }) {
  if (!message) return null;
  const icon = type === "error" ? "✕" : "✓";
  return (
    <div className={`alert alert-${type}`}>
      <span style={{ fontWeight: 700, fontSize: 12 }}>{icon}</span>
      {message}
    </div>
  );
}

// ── Auth Page ─────────────────────────────────────────────────────────────────
function AuthPage({ onLogin }) {
  const [mode,    setMode]    = useState("login");
  const [form,    setForm]    = useState({ username: "", email: "", password: "" });
  const [alert,   setAlert]   = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setAlert({ text: "", type: "" });
    setLoading(true);
    try {
      const data = mode === "login"
        ? await api.login({ email: form.email, password: form.password })
        : await api.register(form);
      localStorage.setItem("token", data.token);
      onLogin(data.user);
    } catch (err) {
      setAlert({ text: err.message, type: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ width: "100%", maxWidth: 400 }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>⚡</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>REST API Demo</h1>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>JWT · Role-Based Access · Task CRUD</p>
        </div>

        {/* Card */}
        <div className="card">

          {/* Tabs */}
          <div style={{ display: "flex", borderBottom: "1px solid var(--border)", marginBottom: 24 }}>
            {["login", "register"].map((m) => (
              <button key={m}
                onClick={() => { setMode(m); setAlert({ text: "", type: "" }); }}
                style={{
                  flex: 1, padding: "10px 0",
                  background: "transparent", border: "none", borderRadius: 0,
                  borderBottom: mode === m ? "2px solid var(--accent)" : "2px solid transparent",
                  color: mode === m ? "var(--text)" : "var(--muted)",
                  fontWeight: mode === m ? 600 : 400,
                  fontSize: 14, textTransform: "capitalize",
                  marginBottom: "-1px", transition: "all .15s",
                }}>
                {m}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {mode === "register" && (
              <input placeholder="Username" value={form.username} onChange={set("username")} required />
            )}
            <input type="email" placeholder="Email" value={form.email} onChange={set("email")} required />
            <input type="password" placeholder="Password" value={form.password} onChange={set("password")} required />

            <Alert message={alert.text} type={alert.type} />

            <button type="submit" className="btn-primary"
              style={{ width: "100%", padding: "12px", marginTop: 4 }}
              disabled={loading}>
              {loading ? "Please wait…" : mode === "login" ? "Login" : "Create Account"}
            </button>
          </form>

          {/* Admin hint */}
          <p style={{ marginTop: 20, textAlign: "center", color: "var(--muted)", fontSize: 12, lineHeight: 1.9 }}>
            Default admin:<br/>
            <span style={{ color: "var(--indigo)", fontFamily: "monospace" }}>admin@example.com</span>
            {" / "}
            <span style={{ color: "var(--indigo)", fontFamily: "monospace" }}>Admin@123456</span>
          </p>

        </div>
      </div>
    </div>
  );
}

// ── Task Form ─────────────────────────────────────────────────────────────────
function TaskForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial || { title: "", description: "", status: "pending" });
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <input placeholder="Task title *" value={form.title} onChange={set("title")} required />
      <textarea rows={2} placeholder="Description (optional)" value={form.description} onChange={set("description")} />
      <select value={form.status} onChange={set("status")}>
        <option value="pending">Pending</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Done</option>
      </select>
      <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
        <button className="btn-primary" onClick={() => onSubmit(form)}>
          {initial ? "Save Changes" : "Create Task"}
        </button>
        <button className="btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

// ── Task Row ──────────────────────────────────────────────────────────────────
function TaskRow({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);

  if (editing) return (
    <div className="card" style={{ marginBottom: 10 }}>
      <TaskForm initial={task} onSubmit={async (f) => { await onUpdate(task.id, f); setEditing(false); }} onCancel={() => setEditing(false)} />
    </div>
  );

  const statusLabel = { pending: "Pending", in_progress: "In Progress", done: "Done" };

  return (
    <div className="card" style={{ marginBottom: 10, transition: "border-color .2s" }}
      onMouseEnter={e => e.currentTarget.style.borderColor = "var(--border-h)"}
      onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 5, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 600, fontSize: 15 }}>{task.title}</span>
            <span className={`badge badge-${task.status}`}>{statusLabel[task.status]}</span>
          </div>
          {task.description && (
            <p style={{ color: "var(--text-2)", fontSize: 13, lineHeight: 1.5 }}>{task.description}</p>
          )}
          <p style={{ color: "var(--muted)", fontSize: 11, marginTop: 8, fontFamily: "Fira Code, monospace" }}>
            Created {new Date(task.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <button className="btn-ghost btn-sm" onClick={() => setEditing(true)}>Edit</button>
          <button className="btn-danger btn-sm" onClick={() => onDelete(task.id)}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ msg, type }) {
  if (!msg) return null;
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 9999,
      background: type === "error" ? "#2d1111" : "#052e1e",
      border: `1px solid ${type === "error" ? "#5c1f1f" : "#064e32"}`,
      color: type === "error" ? "#fca5a5" : "#6ee7b7",
      borderRadius: 10, padding: "12px 18px",
      fontWeight: 600, fontSize: 13,
      boxShadow: "0 8px 32px rgba(0,0,0,.5)",
      display: "flex", alignItems: "center", gap: 8,
      animation: "slideIn .2s ease",
    }}>
      <span>{type === "error" ? "✕" : "✓"}</span>
      {msg}
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ user, onLogout }) {
  const [tab,    setTab]   = useState("tasks");
  const [tasks,  setTasks] = useState([]);
  const [users,  setUsers] = useState([]);
  const [adding, setAdding] = useState(false);
  const [toast,  setToast] = useState({ msg: "", type: "" });

  function notify(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "" }), 3000);
  }

  useEffect(() => { if (tab === "tasks") loadTasks(); }, [tab]);
  useEffect(() => { if (tab === "admin") loadUsers(); }, [tab]);

  async function loadTasks() {
    try { setTasks((await api.getTasks()).tasks); }
    catch (e) { notify(e.message, "error"); }
  }

  async function loadUsers() {
    try { setUsers((await api.getUsers()).users); }
    catch (e) { notify(e.message, "error"); }
  }

  async function handleCreate(form) {
    try { await api.createTask(form); setAdding(false); notify("Task created"); loadTasks(); }
    catch (e) { notify(e.message, "error"); }
  }

  async function handleUpdate(id, form) {
    try { await api.updateTask(id, form); notify("Task updated"); loadTasks(); }
    catch (e) { notify(e.message, "error"); }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this task?")) return;
    try { await api.deleteTask(id); notify("Task deleted"); loadTasks(); }
    catch (e) { notify(e.message, "error"); }
  }

  async function handleDeleteUser(id) {
    if (!confirm("Delete this user and all their data?")) return;
    try { await api.deleteUser(id); notify("User deleted"); loadUsers(); }
    catch (e) { notify(e.message, "error"); }
  }

  async function handleChangeRole(id, current) {
    const newRole = current === "admin" ? "user" : "admin";
    try { await api.changeRole(id, newRole); notify(`Role changed to ${newRole}`); loadUsers(); }
    catch (e) { notify(e.message, "error"); }
  }

  const tabs = [
    { id: "tasks", label: "Tasks", icon: "📋" },
    ...(user.role === "admin" ? [{ id: "admin", label: "Admin Panel", icon: "🛡️" }] : []),
  ];

  return (
    <div style={{ maxWidth: 740, margin: "0 auto", padding: "32px 20px" }}>

      {/* ── Header ── */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: 28, paddingBottom: 20, borderBottom: "1px solid var(--border)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 40, height: 40,
            background: "linear-gradient(135deg, #4f6ef7, #8b5cf6)",
            borderRadius: 10,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18,
          }}>⚡</div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-.01em" }}>
              Task Manager
            </h1>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 3 }}>
              <span style={{ color: "var(--text-2)", fontSize: 13 }}>{user.username}</span>
              <span className={`badge badge-${user.role}`}>{user.role}</span>
            </div>
          </div>
        </div>
        <button className="btn-ghost btn-sm" onClick={onLogout}>Sign Out</button>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: "flex", gap: 2, marginBottom: 24 }}>
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{
              padding: "9px 16px",
              borderRadius: 9,
              fontSize: 13,
              fontWeight: 600,
              background: tab === t.id ? "var(--surface)" : "transparent",
              color: tab === t.id ? "var(--text)" : "var(--muted)",
              border: tab === t.id ? "1px solid var(--border-h)" : "1px solid transparent",
              display: "flex", alignItems: "center", gap: 6,
              transition: "all .15s",
            }}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* ── Tasks Tab ── */}
      {tab === "tasks" && (
        <>
          {/* Add Task */}
          <div style={{ marginBottom: 16 }}>
            {adding ? (
              <div className="card" style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-2)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 14 }}>
                  New Task
                </p>
                <TaskForm onSubmit={handleCreate} onCancel={() => setAdding(false)} />
              </div>
            ) : (
              <button className="btn-primary" onClick={() => setAdding(true)}
                style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> New Task
              </button>
            )}
          </div>

          {/* Task count */}
          {tasks.length > 0 && (
            <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12, fontWeight: 500 }}>
              {tasks.length} task{tasks.length !== 1 ? "s" : ""}
            </p>
          )}

          {tasks.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "60px 20px",
              color: "var(--muted)", background: "var(--surface)",
              borderRadius: 16, border: "1px dashed var(--border)",
            }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>📋</div>
              <p style={{ fontWeight: 600, marginBottom: 4 }}>No tasks yet</p>
              <p style={{ fontSize: 13 }}>Create your first task to get started</p>
            </div>
          ) : (
            tasks.map((t) => (
              <TaskRow key={t.id} task={t} onUpdate={handleUpdate} onDelete={handleDelete} />
            ))
          )}
        </>
      )}

      {/* ── Admin Tab ── */}
      {tab === "admin" && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>All Users</h2>
              <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{users.length} registered</p>
            </div>
          </div>

          {users.map((u, i) => (
            <div key={u.id} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
              padding: "14px 0",
              borderTop: i === 0 ? "1px solid var(--border)" : "none",
              borderBottom: "1px solid var(--border)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 8,
                  background: u.role === "admin"
                    ? "linear-gradient(135deg, #7c3aed, #4f6ef7)"
                    : "var(--surface2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, fontWeight: 700, color: u.role === "admin" ? "#fff" : "var(--muted)",
                  flexShrink: 0,
                }}>
                  {u.username[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{u.username}</span>
                    <span className={`badge badge-${u.role}`}>{u.role}</span>
                  </div>
                  <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 2, fontFamily: "Fira Code, monospace" }}>{u.email}</p>
                </div>
              </div>

              {u.id !== user.id && (
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <button className="btn-ghost btn-sm" onClick={() => handleChangeRole(u.id, u.role)}>
                    Make {u.role === "admin" ? "User" : "Admin"}
                  </button>
                  <button className="btn-danger btn-sm" onClick={() => handleDeleteUser(u.id)}>Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Toast msg={toast.msg} type={toast.type} />

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

// ── App Root ──────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (payload.exp * 1000 < Date.now()) { localStorage.removeItem("token"); return; }
      setUser({ id: payload.id, email: payload.email, role: payload.role, username: payload.email.split("@")[0] });
    } catch { localStorage.removeItem("token"); }
  }, []);

  if (!user) return <AuthPage onLogin={setUser} />;
  return <Dashboard user={user} onLogout={() => { localStorage.removeItem("token"); setUser(null); }} />;
}