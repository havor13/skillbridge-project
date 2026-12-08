// Tiny formatter for lesson text: blank line = new paragraph, "- " bullets, "1. " steps,
// "## " small heading, **bold**. Everything is rendered as plain React text (no raw HTML).
function inline(s) {
  return s.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.length > 4 && p.startsWith("**") && p.endsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p
  );
}

export default function Rich({ text }) {
  const blocks = String(text || "").trim().split(/\n{2,}/).filter(Boolean);
  return blocks.map((b, i) => {
    const lines = b.split("\n");
    if (lines.every((l) => /^- /.test(l))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
    if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\. /, ""))}</li>)}</ol>;
    if (/^## /.test(b)) return <h4 key={i}>{inline(b.slice(3))}</h4>;
    return <p key={i}>{lines.map((l, j) => <span key={j}>{j > 0 && <br />}{inline(l)}</span>)}</p>;
  });
}
