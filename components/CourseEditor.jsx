"use client";
import { useState } from "react";

const call = (url, method, body) =>
  fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then(async (r) => ({ ok: r.ok, data: await r.json().catch(() => ({})) }));
const outline = (body) => call("/api/admin/outline", "POST", body);
const makeCode = () => {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint32Array(6)), (n) => a[n % a.length]).join("");
};

function Lesson({ l, onDelete }) {
  const [f, setF] = useState({ title: l.title, objective: l.objective, content: l.content, practice: l.practice, quiz: l.quiz });
  const [msg, setMsg] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function save() {
    setMsg("Saving…");
    const r = await outline({ op: "saveLesson", id: l.id, ...f });
    setMsg(r.ok ? "Saved" : r.data.error || "Could not save");
  }
  async function del() {
    if (!confirm("Delete this lesson?")) return;
    const r = await outline({ op: "deleteLesson", id: l.id });
    if (r.ok) onDelete(l.id);
  }
  return (
    <details className="lesson">
      <summary>{f.title || "Untitled lesson"}</summary>
      <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
        <label>Lesson title<input value={f.title} onChange={set("title")} /></label>
        <label>By the end, the learner can… (one sentence)<input value={f.objective} onChange={set("objective")} /></label>
        <label>Learn: explanation and steps<textarea rows={8} value={f.content} onChange={set("content")} /></label>
        <label>Practice task<textarea rows={4} value={f.practice} onChange={set("practice")} /></label>
        <label>Quick check: questions<textarea rows={4} value={f.quiz} onChange={set("quiz")} /></label>
        <p className="meta">Formatting: blank line = new paragraph · “- ” starts a bullet · “1. ” starts a numbered step · “## ” makes a small heading · **bold**</p>
        <div className="row">
          <button className="btn main sm" type="button" onClick={save}>Save lesson</button>
          <button className="btn line sm" type="button" onClick={del}>Delete lesson</button>
          <span className="meta" role="status">{msg}</span>
        </div>
      </div>
    </details>
  );
}

function Module({ m, onDelete }) {
  const [title, setTitle] = useState(m.title);
  const [lessons, setLessons] = useState(m.lessons);
  const [nl, setNl] = useState("");
  const [err, setErr] = useState("");

  async function rename() {
    if (!title.trim() || title === m.title) return;
    const r = await outline({ op: "renameModule", id: m.id, title });
    if (!r.ok) setErr(r.data.error || "Could not rename.");
  }
  async function addLesson(e) {
    e.preventDefault();
    if (!nl.trim()) return;
    const r = await outline({ op: "addLesson", moduleId: m.id, title: nl });
    if (!r.ok) { setErr(r.data.error || "Could not add."); return; }
    setErr(""); setLessons([...lessons, r.data.lesson]); setNl("");
  }
  async function del() {
    if (!confirm("Delete this module and all its lessons?")) return;
    const r = await outline({ op: "deleteModule", id: m.id });
    if (r.ok) onDelete(m.id);
  }
  return (
    <section className="req">
      <div className="row">
        <input aria-label="Module title" value={title} onChange={(e) => setTitle(e.target.value)} onBlur={rename} style={{ flex: 1, fontWeight: 700 }} />
        <button className="btn line sm" type="button" onClick={del}>Delete module</button>
      </div>
      {lessons.map((l) => <Lesson key={l.id} l={l} onDelete={(id) => setLessons(lessons.filter((x) => x.id !== id))} />)}
      <form onSubmit={addLesson} className="row" style={{ marginTop: 10 }}>
        <input aria-label="New lesson title" placeholder="New lesson title" value={nl} onChange={(e) => setNl(e.target.value)} style={{ flex: 1 }} />
        <button className="btn main sm" type="submit">Add lesson</button>
      </form>
      <p className="err" role="alert">{err}</p>
    </section>
  );
}

export default function CourseEditor({ course }) {
  const [code, setCode] = useState(course.accessCode);
  const [codeMsg, setCodeMsg] = useState("");
  const [mods, setMods] = useState(course.modules);
  const [nm, setNm] = useState("");
  const [err, setErr] = useState("");

  async function saveCode(c) {
    const r = await call(`/api/admin/courses/${course.id}`, "PATCH", { accessCode: c });
    setCodeMsg(r.ok ? "Saved" : r.data.error || "Could not save");
  }
  async function addModule(e) {
    e.preventDefault();
    if (!nm.trim()) return;
    const r = await outline({ op: "addModule", courseId: course.id, title: nm });
    if (!r.ok) { setErr(r.data.error || "Could not add."); return; }
    setErr(""); setMods([...mods, r.data.module]); setNm("");
  }

  return (
    <main className="wrap">
      <div className="bar">
        <h1 className="h2">{course.title}</h1>
        <div className="row">
          <a className="btn line sm" href={`/learn/${course.id}`} target="_blank" rel="noopener">Preview as learner</a>
          <a className="btn line sm" href="/admin/courses">Back to courses</a>
        </div>
      </div>

      <section className="req">
        <h3>Access code</h3>
        <p className="meta">Give this code to people who registered. They enter it at your site’s /learn page to open the lessons.</p>
        <div className="row">
          <input aria-label="Access code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="e.g. K7M2QX" style={{ width: 200 }} />
          <button className="btn line sm" type="button" onClick={() => setCode(makeCode())}>Generate</button>
          <button className="btn main sm" type="button" onClick={() => saveCode(code)}>Save code</button>
          <span className="meta" role="status">{codeMsg}</span>
        </div>
      </section>

      <h2 className="sec">Outline</h2>
      <p className="lead">Add modules (for example one per week), then add lessons inside each. Open a lesson to write it.</p>
      {mods.map((m) => <Module key={m.id} m={m} onDelete={(id) => setMods(mods.filter((x) => x.id !== id))} />)}
      <form onSubmit={addModule} className="row">
        <input aria-label="New module title" placeholder="New module title, e.g. Week 1: Getting comfortable" value={nm} onChange={(e) => setNm(e.target.value)} style={{ flex: 1 }} />
        <button className="btn main" type="submit">Add module</button>
      </form>
      <p className="err" role="alert">{err}</p>
    </main>
  );
}
