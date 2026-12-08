"use client";
import { useState } from "react";

export default function LearnEnter() {
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function go(e) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const r = await fetch("/api/learn/enter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { location.href = `/learn/${j.id}`; return; }
      setErr(j.error || "Something went wrong. Please try again.");
    } catch { setErr("No connection. Please try again."); }
    setBusy(false);
  }
  return (
    <main className="wrap narrow">
      <h1 className="h2">Open your lessons</h1>
      <p className="lead">Enter the course code we gave you when you registered.</p>
      <form onSubmit={go}>
        <label>Course code<input value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" autoFocus /></label>
        <p className="err" role="alert">{err}</p>
        <button className="btn main" type="submit" disabled={busy}>{busy ? "Checking…" : "Open lessons"}</button>
      </form>
      <p className="foot"><a href="/#learn">Back to SkillBridge</a></p>
    </main>
  );
}
