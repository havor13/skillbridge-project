"use client";
import { useState } from "react";

const STARTERS = [
  { title: "Computer and internet basics", description: "Typing, files, email and staying safe online." },
  { title: "CVs, documents and spreadsheets", description: "Word processing and spreadsheets for work and school." },
  { title: "Website basics", description: "Build and publish a first simple website." },
  { title: "Social media for business", description: "Plan content and grow a business page." },
];
const send = (url, method, body) =>
  fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });

export default function CoursesAdmin({ initial }) {
  const [rows, setRows] = useState(initial);
  const [f, setF] = useState({ title: "", description: "", startDate: "", seats: "20" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function add(body) {
    const r = await send("/api/admin/courses", "POST", body);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(j.error || "Could not save."); return null; }
    return { ...j.course, startDate: j.course.startDate ? j.course.startDate.slice(0, 10) : "", registered: 0 };
  }
  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const c = await add(f);
    setBusy(false);
    if (c) { setRows([...rows, c]); setF({ title: "", description: "", startDate: "", seats: "20" }); }
  }
  async function starters() {
    setErr(""); setBusy(true);
    const added = [];
    for (const s of STARTERS) {
      if (rows.some((r) => r.title === s.title)) continue;
      const c = await add({ ...s, seats: 20, startDate: "" });
      if (c) added.push(c);
    }
    setBusy(false);
    setRows([...rows, ...added]);
  }
  async function patch(id, body) {
    const old = rows;
    setRows(rows.map((r) => (r.id === id ? { ...r, ...body } : r)));
    const res = await send(`/api/admin/courses/${id}`, "PATCH", body);
    if (!res.ok) setRows(old);
  }
  async function remove(id) {
    if (!confirm("Delete this course? Existing registrations are kept.")) return;
    const res = await send(`/api/admin/courses/${id}`, "DELETE");
    if (res.ok) setRows(rows.filter((r) => r.id !== id));
  }

  return (
    <main className="wrap">
      <div className="bar">
        <h1 className="h2">Courses</h1>
        <a className="btn line sm" href="/admin">Back to requests</a>
      </div>
      <p className="lead">Courses you add here appear in the app’s Learn tab with seats left. A full or closed course stops taking registrations.</p>

      <form onSubmit={submit} className="req" noValidate>
        <label>Course title<input value={f.title} onChange={set("title")} /></label>
        <label>Short description<input value={f.description} onChange={set("description")} /></label>
        <div className="row">
          <label>Start date<input type="date" value={f.startDate} onChange={set("startDate")} /></label>
          <label>Seats<input type="number" min="1" max="500" value={f.seats} onChange={set("seats")} /></label>
        </div>
        <p className="err" role="alert">{err}</p>
        <button className="btn main" type="submit" disabled={busy}>{busy ? "Saving…" : "Add course"}</button>
      </form>

      {rows.length === 0 && (
        <div className="req">
          <p>No courses yet. The app shows a built-in list until you add your own.</p>
          <button className="btn line" type="button" onClick={starters} disabled={busy}>Add the 4 starter courses</button>
        </div>
      )}

      {rows.map((c) => (
        <article className="req" key={c.id}>
          <div className="bar">
            <h3>{c.title}</h3>
            <span className="badge">{c.open ? (c.registered >= c.seats ? "Full" : "Open") : "Closed"}</span>
          </div>
          {c.description && <p>{c.description}</p>}
          <p className="meta">{c.registered} registered of {c.seats} seats{c.startDate ? ` · starts ${c.startDate}` : ""}</p>
          <div className="row">
            <label className="row" style={{ fontWeight: 500 }}>Seats
              <input className="smallin" type="number" min="1" max="500" defaultValue={c.seats}
                onBlur={(e) => { const v = Number.parseInt(e.target.value, 10); if (v >= 1 && v <= 500 && v !== c.seats) patch(c.id, { seats: v }); }} />
            </label>
            <a className="btn main sm" href={`/admin/courses/${c.id}`}>Edit lessons</a>
            <button className="btn line sm" onClick={() => patch(c.id, { open: !c.open })}>{c.open ? "Close registration" : "Reopen registration"}</button>
            <button className="btn line sm" onClick={() => remove(c.id)}>Delete</button>
          </div>
        </article>
      ))}
    </main>
  );
}
