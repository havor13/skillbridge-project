"use client";
import { useState } from "react";

const ST = [["new", "New"], ["quoted", "Quoted"], ["in_progress", "In progress"], ["done", "Done"]];
const waNum = (p) => {
  let d = String(p).replace(/\D/g, "");
  if (d.startsWith("0")) d = "233" + d.slice(1);
  return d;
};

export default function AdminBoard({ initial }) {
  const [rows, setRows] = useState(initial);
  const [f, setF] = useState("all");
  const shown = rows.filter((r) => f === "all" || r.status === f);
  const count = (s) => rows.filter((r) => s === "all" || r.status === s).length;

  async function setStatus(id, status) {
    const old = rows;
    setRows(rows.map((r) => (r.id === id ? { ...r, status } : r)));
    const res = await fetch(`/api/admin/requests/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
    });
    if (!res.ok) setRows(old);
  }
  async function remove(id) {
    if (!confirm("Delete this request for good?")) return;
    const res = await fetch(`/api/admin/requests/${id}`, { method: "DELETE" });
    if (res.ok) setRows(rows.filter((r) => r.id !== id));
  }
  async function signOut() {
    await fetch("/api/admin/login", { method: "DELETE" });
    location.reload();
  }

  return (
    <main className="wrap">
      <div className="bar">
        <h1 className="h2">Requests</h1>
        <div className="row"><a className="btn line sm" href="/admin/courses">Courses</a><button className="btn line sm" onClick={signOut}>Sign out</button></div>
      </div>
      <div className="tabs" role="tablist">
        {[["all", "All"], ...ST].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={f === k} className={"tab" + (f === k ? " on" : "")} onClick={() => setF(k)}>
            {l} ({count(k)})
          </button>
        ))}
      </div>
      {shown.length === 0 && <p className="lead">Nothing here yet. New requests show up as soon as customers send them.</p>}
      {shown.map((r) => {
        const hello = `Hello ${r.name}, this is SkillBridge about your ${r.item} ${r.kind === "service" ? "request" : "registration"}.`;
        return (
          <article className="req" key={r.id}>
            <div className="bar">
              <h3>{r.item}</h3>
              <span className={"badge " + r.kind}>{r.kind === "service" ? "Service" : "Training"}</span>
            </div>
            <p className="meta" suppressHydrationWarning>{r.name} · {new Date(r.created_at).toLocaleString("en-GB")}</p>
            {r.when_needed && <p>Needed: {r.when_needed}</p>}
            {r.town && <p>Area: {r.town}</p>}
            {r.level && <p>Experience: {r.level}</p>}
            {r.details && <p className="det">{r.details}</p>}
            <div className="row">
              <a className="btn main sm" href={`tel:${r.phone}`}>Call {r.phone}</a>
              <a className="btn wa sm" target="_blank" rel="noopener" href={`https://wa.me/${waNum(r.phone)}?text=${encodeURIComponent(hello)}`}>Reply on WhatsApp</a>
              <select aria-label="Status" value={r.status} onChange={(e) => setStatus(r.id, e.target.value)}>
                {ST.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
              <button className="btn line sm" onClick={() => remove(r.id)}>Delete</button>
            </div>
          </article>
        );
      })}
    </main>
  );
}
