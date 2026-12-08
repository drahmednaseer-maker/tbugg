"use client";
import { useState } from "react";
import { Lock } from "lucide-react";
import { Logo } from "./Doc";
export default function Login({ title = "Admin" }: { title?: string }) {
  const [name, setName] = useState(""), [code, setCode] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  return <div className="st lg">
    <aside className="lg-art" aria-hidden="true"><img src="/destinations/hunza/passu_hunza_spring.jpg" alt="" /><div className="lg-cap"><span>Travel Bug Pakistan</span><b>Plan, price and share every journey from one place.</b></div></aside>
    <main className="lg-side"><form className="lg-f" onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(""); try { const r = await fetch("/api/itineraries/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, code }) }); if (r.ok) { location.reload(); return; } setErr("That name or password is not right."); } catch { setErr("No connection. Check your internet and try again."); } setBusy(false); }}>
      <Logo w={176} /><div className="lg-h"><p className="lg-k"><Lock size={13} />Team only</p><h1>Sign in to {title}</h1><p>Use the name and password set up for you.</p></div>
      <label className="lg-in">Name<input autoFocus value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" /></label>
      <label className="lg-in">Password<input type="password" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="current-password" /></label>
      {err && <p className="err lg-err">{err}</p>}<button className="lg-b" disabled={busy || !code}>{busy ? "Signing in…" : "Sign in"}</button>
      <p className="lg-ft">Forgot your password? Ask the account owner to reset it in Vercel.</p></form></main></div>;
}
