import { useEffect, useState } from "react";
import { api } from "./api.js";

const INITIAL_FORM = { title: "", description: "", category: "flood", location: "", peopleAffected: 0, contact: "" };

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(null);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const [listRes, statsRes] = await Promise.all([api.list(), api.stats()]);
      setIncidents(Array.isArray(listRes) ? listRes : []);
      setStats(statsRes || null);
    } catch (err) {
      setError(err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadAll(); }, []);

  useEffect(() => {
    const t = setTimeout(async () => {
      try { setPreview(await api.classify(form)); } catch { setPreview(null); }
    }, 200);
    return () => clearTimeout(t);
  }, [form.category, form.title, form.description, form.peopleAffected]);

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await api.create({ ...form, peopleAffected: Number(form.peopleAffected) });
      setForm(INITIAL_FORM);
      await loadAll();
      setTab("incidents");
    } catch (err) {
      setError(err.message || "Could not report incident");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id, status) {
    try { await api.update(id, { status }); await loadAll(); }
    catch (err) { setError(err.message || "Could not update status"); }
  }

  const visible = incidents.filter((item) => {
    const matchStatus = filterStatus === "ALL" || item.status === filterStatus;
    const q = search.trim().toLowerCase();
    const matchQuery = !q || item.title.toLowerCase().includes(q) || item.location.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "#0b1220", color: "#f8fafc", fontFamily: "Inter, system-ui, sans-serif" }}>
      <aside style={{ width: 240, background: "#111827", padding: 20, borderRight: "1px solid #1f2937", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#f43f5e" }}>DISASTER 360</div>
          <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 24 }}>RESPONSE PLATFORM</div>
          {[["dashboard", "Dashboard"], ["incidents", "Incidents"], ["report", "Report Emergency"]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{ display: "block", width: "100%", textAlign: "left", padding: "10px 14px", marginBottom: 8, borderRadius: 8, border: "none", cursor: "pointer", background: tab === key ? "#e11d48" : "transparent", color: "#fff", fontWeight: 600 }}>{label}</button>
          ))}
        </div>
        <div style={{ fontSize: 12, color: "#64748b" }}>AI Severity & Response</div>
      </aside>
      <main style={{ flex: 1, padding: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>Emergency Command Center</h1>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={loadAll} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #334155", background: "#1e293b", color: "#fff", cursor: "pointer" }}>Refresh</button>
            <button onClick={() => setTab("report")} style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#e11d48", color: "#fff", fontWeight: 600, cursor: "pointer" }}>+ Report Emergency</button>
          </div>
        </div>
        {error && <div style={{ background: "#450a0a", border: "1px solid #dc2626", color: "#fecaca", padding: 14, borderRadius: 10, marginBottom: 20 }}>{error}</div>}
        {loading ? (<div style={{ color: "#94a3b8" }}>Loading emergency data...</div>) : tab === "dashboard" ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
            {[["Total Incidents", stats?.total ?? 0], ["Active Critical", stats?.activeCritical ?? 0], ["Pending", stats?.pending ?? 0], ["Resolved", stats?.resolved ?? 0], ["People Affected", stats?.peopleAffected ?? 0]].map(([label, val]) => (
              <div key={label} style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 12, padding: 18 }}><div style={{ fontSize: 13, color: "#94a3b8" }}>{label}</div><div style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>{val}</div></div>
            ))}
          </div>
        ) : tab === "incidents" ? (
          <div>
            <div style={{ display: "flex", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, location, category..." style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #334155", background: "#111827", color: "#fff", minWidth: 240 }} />
              {["ALL", "Reported", "Pending", "In Progress", "Resolved"].map((st) => (
                <button key={st} onClick={() => setFilterStatus(st)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #334155", background: filterStatus === st ? "#2563eb" : "#111827", color: "#fff", cursor: "pointer" }}>{st}</button>
              ))}
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {visible.map((inc) => (
                <div key={inc.id} style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 12, padding: 16, display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
                  <div><div style={{ fontWeight: 700, fontSize: 16 }}>{inc.title}</div><div style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>{inc.location} • {inc.category.toUpperCase()} • {inc.peopleAffected} affected • Severity: <strong>{inc.severity}</strong></div></div>
                  <select value={inc.status} onChange={(e) => handleStatusChange(inc.id, e.target.value)} style={{ padding: "8px 10px", borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #475569" }}>{["Reported", "Pending", "In Progress", "Resolved"].map((s) => (<option key={s} value={s}>{s}</option>))}</select>
                </div>
              ))}
              {!visible.length && <div style={{ color: "#94a3b8" }}>No incidents match your filter.</div>}
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreate} style={{ maxWidth: 600, background: "#111827", border: "1px solid #1f2937", borderRadius: 12, padding: 20, display: "grid", gap: 14 }}>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Incident title (min 5 chars)" style={{ padding: 10, borderRadius: 8, border: "1px solid #334155", background: "#0b1220", color: "#fff" }} />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={{ padding: 10, borderRadius: 8, border: "1px solid #334155", background: "#0b1220", color: "#fff" }}>{["fire", "accident", "medical", "flood", "collapse", "other"].map((c) => (<option key={c} value={c}>{c}</option>))}</select>
            <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location" style={{ padding: 10, borderRadius: 8, border: "1px solid #334155", background: "#0b1220", color: "#fff" }} />
            <input type="number" min={0} max={100000} value={form.peopleAffected} onChange={(e) => setForm({ ...form, peopleAffected: e.target.value })} placeholder="People affected" style={{ padding: 10, borderRadius: 8, border: "1px solid #334155", background: "#0b1220", color: "#fff" }} />
            <textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe situation (min 10 chars)" style={{ padding: 10, borderRadius: 8, border: "1px solid #334155", background: "#0b1220", color: "#fff" }} />
            {preview && <div style={{ fontSize: 13, color: "#93c5fd", background: "#0f172a", padding: 10, borderRadius: 8 }}>Predicted Severity: <strong>{preview.severity}</strong> ({preview.reasons?.join(", ")})</div>}
            <button type="submit" disabled={submitting} style={{ padding: "10px 16px", borderRadius: 8, border: "none", background: "#e11d48", color: "#fff", fontWeight: 700, cursor: "pointer" }}>{submitting ? "Submitting..." : "Submit Emergency Report"}</button>
          </form>
        )}
      </main>
    </div>
  );
}
