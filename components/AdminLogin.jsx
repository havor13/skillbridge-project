"use client";
import { useState } from "react";

export default function AdminLogin() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  async function go(e) {
    e.preventDefault();
    const r = await fetch("/api/admin/login", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }),
    });
    if (r.ok) location.reload();
    else setErr("Wrong password. Try again.");
  }
  return (
    <main className="wrap narrow">
      <h1 className="h2">Admin sign in</h1>
      <form onSubmit={go}>
        <label>Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus /></label>
        <p className="err" role="alert">{err}</p>
        <button className="btn main" type="submit">Sign in</button>
      </form>
    </main>
  );
}
