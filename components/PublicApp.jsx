"use client";
import { useEffect, useState } from "react";

const WA = process.env.NEXT_PUBLIC_WHATSAPP || "233554240121";
const IC = {
  data: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  doc: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>',
  cv: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>',
  web: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
  soc: '<path d="M4 12a8 8 0 0116 0v6H4zM9 18v2M15 18v2"/>',
  trn: '<path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  chat: '<path d="M4 5h16v11H8l-4 4z"/>',
};
const SERVICES = [
  { n: "CV and cover letter preparation", d: "A clear, professional CV and a cover letter written for the job you want.", i: "cv" },
  { n: "Website development", d: "A simple, mobile-friendly website for your business or project.", i: "web" },
  { n: "Data entry", d: "Accurate typing, spreadsheets and records, delivered on time.", i: "data" },
  { n: "Document formatting", d: "Reports, assignments and proposals formatted neatly and consistently.", i: "doc" },
  { n: "Social media management", d: "Regular posts, simple graphics and page upkeep for your business.", i: "soc" },
];
const COURSES = [
  { n: "Computer and internet basics", d: "Typing, files, email and staying safe online.", i: "trn" },
  { n: "CVs, documents and spreadsheets", d: "Word processing and spreadsheets for work and school.", i: "doc" },
  { n: "Website basics", d: "Build and publish a first simple website.", i: "web" },
  { n: "Social media for business", d: "Plan content and grow a business page.", i: "soc" },
];
const TABS = [["home", "Home", "home"], ["services", "Services", "grid"], ["request", "Request", "chat"], ["learn", "Learn", "trn"]];

const Icon = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />;
const Card = ({ x, onClick }) => (
  <button type="button" className="item" onClick={onClick}>
    <span className="ic"><Icon d={IC[x.i]} /></span>
    <span>
      <h3>{x.n}</h3>
      <p>{x.d}</p>
      {(x.start || x.left !== undefined) && (
        <p className="sub">
          {x.start ? "Starts " + new Date(x.start).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : ""}
          {x.start && x.left !== undefined ? " · " : ""}
          {x.left !== undefined ? (x.left > 0 ? `${x.left} seats left` : "Full") : ""}
        </p>
      )}
    </span>
  </button>
);
const Logo = () => (
  <svg viewBox="0 0 48 48" role="img" aria-label="SkillBridge logo">
    <rect width="48" height="48" rx="13" fill="#0F4C3A" />
    <path d="M11 33C13 13 35 13 37 33" fill="none" stroke="#F1F5F3" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M18 33v-8M24 33V21M30 33v-8" stroke="#F1F5F3" strokeWidth="2" strokeLinecap="round" opacity=".6" />
    <path d="M7 33h34" stroke="#E9A820" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

function buildText(f, kind) {
  if (kind === "service") {
    return `Hello SkillBridge,\n\nI’d like to request: ${f.item}\nName: ${f.name.trim()}\nPhone/WhatsApp: ${f.phone.trim()}` +
      (f.when.trim() ? `\nNeeded: ${f.when.trim()}` : "") + (f.details.trim() ? `\n\nDetails:\n${f.details.trim()}` : "") +
      "\n\nPlease send me a quote. Thank you.";
  }
  return `Hello SkillBridge,\n\nI’d like to join: ${f.item}\nName: ${f.name.trim()}\nPhone/WhatsApp: ${f.phone.trim()}` +
    (f.town.trim() ? `\nArea: ${f.town.trim()}` : "") + `\nExperience: ${f.level}\n\nPlease tell me about the next class. Thank you.`;
}

function Form({ kind, items, pick }) {
  const svc = kind === "service";
  const blank = { name: "", phone: "", item: items[0].n, when: "", details: "", town: "", level: "Complete beginner", website: "" };
  const [f, setF] = useState(blank);
  const [st, setSt] = useState("idle");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState("");
  useEffect(() => { if (pick) setF((p) => ({ ...p, item: pick })); }, [pick]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const waHref = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

  async function submit(e) {
    e.preventDefault();
    if (!f.name.trim() || !f.phone.trim()) { setErr("Please fill in your name and phone number so we can reply."); return; }
    setErr(""); setSt("sending");
    const text = buildText(f, kind);
    try {
      const r = await fetch("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, kind }) });
      if (!r.ok) throw new Error();
      setSent(text); setSt("sent"); setF(blank);
    } catch {
      setSt("idle"); setErr("We couldn’t send that just now. Try again, or send it on WhatsApp instead.");
    }
  }

  if (st === "sent") {
    return (
      <div className="out on">
        <h3>{svc ? "Request received" : "Registration received"}</h3>
        <p className="lead">Thank you. We’ll contact you on the number you gave. Want a faster reply? Message us on WhatsApp.</p>
        <div className="row">
          <a className="btn wa" href={waHref(sent)} target="_blank" rel="noopener">Message us on WhatsApp</a>
          <button className="btn line" type="button" onClick={() => setSt("idle")}>{svc ? "Send another request" : "Register someone else"}</button>
        </div>
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate>
      <label>Your name<input value={f.name} onChange={set("name")} autoComplete="name" /></label>
      <label>Phone or WhatsApp<input type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
      <label>{svc ? "Service" : "Course"}
        <select value={f.item} onChange={set("item")}>{items.map((x) => <option key={x.n}>{x.n}</option>)}</select>
      </label>
      {svc ? (
        <>
          <label>When do you need it?<input value={f.when} onChange={set("when")} placeholder="e.g. by Friday, or next month" /></label>
          <label>Details<textarea value={f.details} onChange={set("details")} placeholder="Tell us what you need done." /></label>
        </>
      ) : (
        <>
          <label>Your town or area<input value={f.town} onChange={set("town")} /></label>
          <label>Experience with computers
            <select value={f.level} onChange={set("level")}>
              <option>Complete beginner</option><option>Some experience</option><option>Comfortable, want to go further</option>
            </select>
          </label>
        </>
      )}
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} />
      <p className="err" role="alert">{err}</p>
      <div className="row">
        <button className="btn main" type="submit" disabled={st === "sending"}>
          {st === "sending" ? "Sending…" : svc ? "Send request" : "Send registration"}
        </button>
        {err.includes("WhatsApp") && <a className="btn wa" href={waHref(buildText(f, kind))} target="_blank" rel="noopener">Send on WhatsApp</a>}
      </div>
    </form>
  );
}

export default function PublicApp({ courses = [] }) {
  const list = courses.length ? courses : COURSES;
  const available = list.filter((x) => x.left !== 0);
  const [tab, setTab] = useState("home");
  const [svcPick, setSvcPick] = useState();
  const [coPick, setCoPick] = useState();
  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      setTab(TABS.some((t) => t[0] === h) ? h : "home");
      window.scrollTo(0, 0);
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const pickSvc = (n) => { setSvcPick(n); location.hash = "request"; };
  const view = (id) => "view" + (tab === id ? " on" : "");

  return (
    <>
      <main>
        <section className={view("home")}>
          <div className="top"><Logo /><span>SkillBridge<small>Digital Services</small></span></div>
          <div className="hero">
            <h1>Professional digital help you can afford.</h1>
            <p>CVs, websites, data entry, social media and digital skills training for small businesses, students and entrepreneurs.</p>
            <div className="row">
              <a className="btn gold" href="#request">Request a service</a>
              <a className="btn line heroline" href="#learn">Join training</a>
              <a className="btn wa" href={`https://wa.me/${WA}`} target="_blank" rel="noopener">Chat on WhatsApp</a>
            </div>
            <svg viewBox="0 0 400 110" aria-hidden="true">
              <rect x="0" y="86" width="150" height="24" fill="#E9A820" /><rect x="250" y="86" width="150" height="24" fill="#E9A820" />
              <path d="M130 86C150 20 250 20 270 86" fill="none" stroke="#F1F5F3" strokeWidth="5" strokeLinecap="round" />
              <path d="M160 86v-34M200 86V36M240 86v-34" stroke="#F1F5F3" strokeWidth="3" opacity=".55" />
              <path d="M150 86h100" stroke="#F1F5F3" strokeWidth="5" />
            </svg>
          </div>
          <div className="stats">
            <div><b>Affordable</b>Fair prices for small budgets</div>
            <div><b>Remote</b>Work with us from anywhere</div>
            <div><b>Local</b>Training young people for jobs</div>
          </div>
          <h2>What we do</h2>
          <p className="lead">Tap a service to start a request.</p>
          <div className="list">{SERVICES.map((x) => <Card key={x.n} x={x} onClick={() => pickSvc(x.n)} />)}</div>
          <p className="foot">Many small organizations need professional digital support but can’t afford big agencies. SkillBridge closes that gap, and trains the next generation of digital workers along the way.</p>
        </section>

        <section className={view("services")}>
          <h2 className="first">Services</h2>
          <p className="lead">Tell us what you need and we’ll reply with a quote.</p>
          <div className="list">{SERVICES.map((x) => <Card key={x.n} x={x} onClick={() => pickSvc(x.n)} />)}</div>
        </section>

        <section className={view("request")}>
          <h2 className="first">Request a service</h2>
          <p className="lead">Fill this in and we’ll reply with a quote and timeline.</p>
          <Form kind="service" items={SERVICES} pick={svcPick} />
        </section>

        <section className={view("learn")}>
          <h2 className="first">Digital skills training</h2>
          <p className="lead">Practical, hands-on courses for young people. Pick a course and register your interest.</p>
          <p className="lead">Already registered? <a href="/learn"><b>Open your lessons</b></a> with your course code.</p>
          <div className="list gap">{list.map((x) => <Card key={x.n} x={x} onClick={() => x.left !== 0 && setCoPick(x.n)} />)}</div>
          {available.length ? (
            <Form kind="training" items={available} pick={coPick} />
          ) : (
            <div className="out on"><h3>All courses are full right now</h3><p className="lead">Message us on WhatsApp and we’ll add you to the waiting list for the next class.</p><a className="btn wa" href={`https://wa.me/${WA}`} target="_blank" rel="noopener">Message us on WhatsApp</a></div>
          )}
        </section>
      </main>

      <nav aria-label="Main">
        {TABS.map(([id, label, ic]) => (
          <a key={id} href={`#${id}`} className={tab === id ? "on" : ""} aria-current={tab === id ? "page" : undefined}>
            <Icon d={IC[ic]} />{label}
          </a>
        ))}
      </nav>
    </>
  );
}
