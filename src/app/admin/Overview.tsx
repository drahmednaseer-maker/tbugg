"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, dateRange, duration } from "@/features/studio/util";
import type { Trip } from "@/features/studio/types";
const ago = (ms: number) => { const m = Math.round((Date.now() - ms) / 6e4); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
const until = (iso: string) => Math.round((Date.parse(iso) - Date.now()) / 864e5);
export default function Overview() {
  const [list, setList] = useState<Trip[] | null>(null);
  useEffect(() => { db.list().then((l) => setList(l.sort((a, b) => (b.updated ?? 0) - (a.updated ?? 0)))).catch(() => setList([])); }, []);
  if (!list) return <div className="ad-load" aria-busy="true" />;
  const conf = list.filter((t) => t.status === "Confirmed"), work = list.length - conf.length;
  const next = list.filter((t) => t.start && until(t.start) >= 0).sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  const soon = next.filter((t) => until(t.start) <= 60).length;
  const pill = (s: string) => <span className={`ad-pill ${s === "Confirmed" ? "ok" : s === "Draft" ? "dr" : ""}`}>{s || "Draft"}</span>;
  return <>
    <section className="ad-stats" aria-label="Summary">
      <div><span>Itineraries</span><b>{list.length}</b></div><div><span>Working</span><b>{work}</b></div>
      <div><span>Confirmed</span><b>{conf.length}</b></div><div><span>Departing in 60 days</span><b>{soon}</b></div></section>
    <div className="ad-cols">
      <section className="ad-card"><header><h2>Recent itineraries</h2><Link href="/admin/itineraries">View all</Link></header>
        {list.length ? <table className="ad-t"><thead><tr><th>Itinerary</th><th>Dates</th><th>Status</th><th>Updated</th></tr></thead><tbody>
          {list.slice(0, 8).map((t) => <tr key={t.id}><td><Link href={`/admin/itineraries#open=${t.id}`}><b>{t.client || t.name}</b><span>{t.title || t.name}</span></Link></td><td>{dateRange(t) || "No dates"}<span>{duration(t)}</span></td><td>{pill(t.status)}</td><td className="mut">{t.updated ? ago(t.updated) : ""}</td></tr>)}
        </tbody></table> : <p className="ad-empty">No itineraries on this device yet. <Link href="/admin/itineraries#new">Create the first one</Link>.</p>}</section>
      <section className="ad-card"><header><h2>Next departures</h2></header>
        {next.length ? <ul className="ad-dep">{next.slice(0, 6).map((t) => { const d = until(t.start); return <li key={t.id}><Link href={`/admin/itineraries#open=${t.id}`}><time><b>{new Date(t.start + "T00:00:00Z").getUTCDate()}</b>{new Date(t.start + "T00:00:00Z").toLocaleString("en-GB", { month: "short", timeZone: "UTC" })}</time><div><b>{t.client || t.name}</b><span>{t.title} · {d === 0 ? "today" : `in ${d} days`}</span></div></Link></li>; })}</ul> : <p className="ad-empty">No upcoming trips with dates.</p>}</section>
    </div><p className="ad-note">Figures come from itineraries saved in this browser.</p></>;
}
