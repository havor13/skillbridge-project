"use client";
import { useEffect, useState } from "react";
import Rich from "./Rich";

export default function CoursePlayer({ course }) {
  const lessons = course.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m.title })));
  const key = `sb_progress_${course.id}`;
  const [done, setDone] = useState([]);
  const [cur, setCur] = useState(null);

  useEffect(() => {
    try { setDone(JSON.parse(localStorage.getItem(key) || "[]")); } catch {}
  }, [key]);
  useEffect(() => { window.scrollTo(0, 0); }, [cur]);

  const toggle = (id) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
  };
  const idx = cur == null ? -1 : lessons.findIndex((l) => l.id === cur);
  const lesson = idx >= 0 ? lessons[idx] : null;
  const doneCount = lessons.filter((l) => done.includes(l.id)).length;
  const pct = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;

  if (!lesson) {
    return (
      <main className="wrap">
        <div className="bar noprint"><a className="btn line sm" href="/#learn">SkillBridge home</a></div>
        <h1 className="h2" style={{ marginTop: 14 }}>{course.title}</h1>
        {course.description && <p className="lead">{course.description}</p>}
        <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100"><span style={{ width: pct + "%" }} /></div>
        <p className="meta">{doneCount} of {lessons.length} lessons done. Progress is saved on this device.</p>
        {lessons.length === 0 && <p className="lead">Lessons are being prepared. Please check back soon.</p>}
        {course.modules.map((m) => (
          <section className="req" key={m.id}>
            <h3>{m.title}</h3>
            <div className="list" style={{ marginTop: 10 }}>
              {m.lessons.map((l) => (
                <button key={l.id} type="button" className="item" onClick={() => setCur(l.id)}>
                  <span className="ic" aria-hidden="true">{done.includes(l.id) ? "✓" : lessons.findIndex((x) => x.id === l.id) + 1}</span>
                  <span><h3>{l.title}</h3>{l.objective && <p>{l.objective}</p>}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </main>
    );
  }

  const prev = lessons[idx - 1], next = lessons[idx + 1];
  return (
    <main className="wrap">
      <div className="bar noprint">
        <button className="btn line sm" onClick={() => setCur(null)}>All lessons</button>
        <button className="btn line sm" onClick={() => window.print()}>Print handout</button>
      </div>
      <p className="meta" style={{ marginTop: 14 }}>{course.title} · {lesson.module} · Lesson {idx + 1} of {lessons.length}</p>
      <h1 className="h2">{lesson.title}</h1>
      {lesson.objective && <div className="out on" style={{ marginTop: 12 }}><b>By the end:</b> {lesson.objective}</div>}
      {lesson.content && <><h2 className="sec">Learn</h2><div className="prose"><Rich text={lesson.content} /></div></>}
      {lesson.practice && <><h2 className="sec">Practice task</h2><div className="prose"><Rich text={lesson.practice} /></div></>}
      {lesson.quiz && <><h2 className="sec">Quick check</h2><div className="prose"><Rich text={lesson.quiz} /></div></>}
      <div className="row noprint" style={{ marginTop: 22 }}>
        <button className={"btn " + (done.includes(lesson.id) ? "line" : "main")} onClick={() => toggle(lesson.id)}>
          {done.includes(lesson.id) ? "✓ Done (tap to undo)" : "Mark as done"}
        </button>
        {prev && <button className="btn line" onClick={() => setCur(prev.id)}>Previous</button>}
        {next && <button className="btn gold" onClick={() => setCur(next.id)}>Next lesson</button>}
      </div>
    </main>
  );
}
