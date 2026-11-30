"use client";
/* eslint-disable @next/next/no-img-element -- pages are exported to PDF, so they need plain images */
import { createContext, Fragment, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Backpack, Camera, Car, Check, Clock, Compass, Flame, MapPin, Mountain, Moon, Phone, Globe, Mail, Tent, Utensils, X, BedDouble, Route, Landmark, Waves, Users, Flower2, Trees, Sparkles, Heart, Sun, Plane, Snowflake, ShoppingBag, Leaf, type LucideIcon } from "lucide-react";
import { PLACES, RATES, THEMES } from "./data";
import type { Company, Day, SectionId, Stay, Trip } from "./types";
import { guestDue, paid, sorted, startOf, stayDates } from "./hotels";
import { stops as routeStops, startCity } from "./route";
import { addDays, dateRange, duration, fmtDay, fmtFull, fmtShort, metres, money, num, photo } from "./util";

interface Ctx { t: Trip; c: Company; edit: boolean; set: (path: string, v: unknown) => void; pick: (path: string) => void }
const C = createContext<Ctx>(null!);
const get = (o: unknown, p: string): string => String(p.split(".").reduce<unknown>((a, k) => (a as Record<string, unknown>)?.[k], o) ?? "");

/** The original logo file, only cropped to its artwork. Never recoloured or redrawn. */
export function Logo({ w }: { w: number }) {
  const s = w / 2721;
  return <div style={{ width: w, height: 623 * s, overflow: "hidden", position: "relative", flex: "none" }}>
    <img src="/brand/travelbug-logo-original.png" alt="Travel Bug" style={{ position: "absolute", width: 2925 * s, height: 1950 * s, maxWidth: "none", left: -72 * s, top: -654 * s }} /></div>;
}
function Tx({ p, as: Tag = "div", className, style, ph, fb = "" }: { fb?: string; p: string; as?: "div" | "span" | "h1" | "h2" | "h3" | "p"; className?: string; style?: CSSProperties; ph?: string }) {
  const { t, edit, set } = useContext(C);
  const ref = useRef<HTMLElement>(null);
  const v = get(t, p) || fb;
  useLayoutEffect(() => { const e = ref.current; if (e && document.activeElement !== e && e.textContent !== v) e.textContent = v; });
  if (!edit && !v) return null;
  return <Tag ref={ref as never} className={`${className ?? ""} ${edit ? "ed" : ""}`} style={{ whiteSpace: "pre-line", ...style }} data-ph={ph ?? "Type here"}
    contentEditable={edit ? "plaintext-only" : undefined} suppressContentEditableWarning spellCheck={edit} role={edit ? "textbox" : undefined} aria-label={edit ? ph ?? p : undefined}
    onKeyDown={(e: React.KeyboardEvent) => { e.stopPropagation(); if (e.key === "Escape") ref.current?.blur(); }}
    onBlur={() => { const n = (ref.current!.textContent ?? "").trim(); if (n !== v) set(p, fb && n === fb ? "" : n); }} />;
}
function Ph({ p, fb = "", className, style, children }: { p: string; fb?: string; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const { t, edit, pick } = useContext(C);
  const v = get(t, p) || fb; const { src, pos } = photo(v);
  if (!src && !(edit && (p === "cover" || p === "backImage"))) return null;
  return <div className={`ph ${className ?? ""}`} style={style}>
    {src && <img src={src} alt="" style={{ objectPosition: pos }} />}{children}
    {edit && <button type="button" className="ph-btn noprint" onClick={() => pick(p)} aria-label="Change photo"><span>{src ? "Change photo" : "Add photo"}</span></button>}
  </div>;
}
/** A photo that takes up spare space at the foot of a page. Chosen from the trip's own photos; can be changed like any other. */
function Fill({ id, className = "" }: { id: string; className?: string }) {
  const { t } = useContext(C); const path = (s: string) => photo(s).src;
  const avoid = new Set([t.cover, t.backImage, ...t.highlightImages].map(path)); const seen = new Set<string>();
  const pool = [...t.days.map((x) => x.image), ...t.gallery, ...t.highlightImages].filter((s) => s && !/portrait|_kid/.test(path(s)) && !seen.has(path(s)) && seen.add(path(s)));
  const best = pool.filter((s) => !avoid.has(path(s))); const list = best.length > 5 ? best : [...best, ...pool.filter((s) => !best.includes(s))];
  const n = ["intro", "price", "why", "travel", "inclusions", "stays", "glance", "elevation", "packing", "collection", "days"].indexOf(id.replace(/\d+$/, "")); const pg = Number(id.match(/\d+$/)?.[0] ?? 0);
  return <Ph p={`fill.${id}`} fb={t.fill?.[id] === "" ? "" : list[(Math.max(0, n) + pg) % Math.max(1, list.length)] ?? ""} className={`fill ${className}`} />;
}
const themeVars = (t: Trip) => { const th = THEMES.find((x) => x.id === t.theme) ?? THEMES[0]; return { "--paper": th.paper, "--ink": th.ink, "--head": th.head, "--acc": th.accent, "--bar": th.bar, "--line": th.line, "--disp": th.display, "--scr": th.script, "--up": th.upper ? "uppercase" : "none", "--ds": `${th.size}px` } as CSSProperties; };
function Page({ sec, children, bare }: { sec: SectionId; children: ReactNode; bare?: boolean }) {
  const { t } = useContext(C); const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!; el.closest(".doc")?.querySelectorAll(".pg").forEach((pg, i) => { const n = pg.querySelector(".pgno"); if (n) n.textContent = String(i + 1); });
    const b = el.querySelector<HTMLElement>(".pg-b"); el.dataset.over = b && b.scrollHeight > b.clientHeight + 3 ? "1" : "";
  });
  return <section ref={ref} className={`pg ${bare ? "bare" : ""}`} data-sec={sec} style={themeVars(t)}>
    {!bare && <header className="pg-h"><Logo w={128} /><span>{t.title}</span></header>}
    {bare ? children : <div className="pg-b">{children}</div>}
    {!bare && <Bar />}
  </section>;
}
const Bar = () => <footer className="bar"><div className="bar-i">{[Car, Backpack, Mountain, Compass, Tent, Flame, Camera].map((I, i) => <I key={i} size={22} strokeWidth={1.5} />)}</div><span className="pgno" /></footer>;
const H = ({ children, sub }: { children: ReactNode; sub?: ReactNode }) => <div className="hd"><h2>{children}</h2>{sub && <p>{sub}</p>}</div>;

/** Measures blocks off-screen and flows them onto as many pages as they need. */
function Flow({ sec, head, blocks, cols = 1, grow = 0 }: { sec: SectionId; head: ReactNode; blocks: { k: string; n: ReactNode }[]; cols?: 1 | 2; grow?: number }) {
  const ref = useRef<HTMLDivElement>(null); const [cut, setCut] = useState<{ out: number[][]; hs: number[]; hh: number }>({ out: [blocks.map((_, i) => i)], hs: [], hh: 0 }); const [, bump] = useState(0);
  useEffect(() => { let on = true; document.fonts.ready.then(() => on && bump((x) => x + 1)); return () => { on = false; }; }, []);
  // Runs after every render on purpose: content height changes with any edit, and setCut only fires on a real change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const box = ref.current; if (!box) return;
    const hh = (box.querySelector("[data-head]") as HTMLElement).offsetHeight; const avail = 844;
    const out: number[][] = [[]]; let y = 0;
    const hs = [...box.querySelectorAll<HTMLElement>("[data-b]")].map((e) => Math.ceil(e.getBoundingClientRect().height / (box.getBoundingClientRect().width / 690)));
    hs.forEach((h, i) => {
      const first = out.length <= cols; const room = avail - (first ? hh : 0);
      if (y + h > room && out[out.length - 1].length) { out.push([]); y = 0; }
      out[out.length - 1].push(i); y += h;
    });
    if (cols === 2) { // balance the last page's two columns
      const at = out.length - 1 - ((out.length - 1) % 2); const all = out.slice(at).flat(); const sum = (a: number[]) => a.reduce((q, i) => q + hs[i], 0);
      let k = all.length; for (let j = 1; j < all.length; j++) if (Math.max(sum(all.slice(0, j)), sum(all.slice(j))) < Math.max(sum(all.slice(0, k)), sum(all.slice(k)))) k = j;
      out.splice(at, 2, all.slice(0, k), ...(k < all.length ? [all.slice(k)] : []));
    }
    const nx = { out, hs, hh };
    if (JSON.stringify(nx) !== JSON.stringify(cut)) setCut(nx);
  });
  const pages: number[][][] = []; for (let i = 0; i < cut.out.length; i += cols) pages.push(cut.out.slice(i, i + cols));
  const rest = (pg: number[][], i: number) => 844 - (i ? 0 : cut.hh) - Math.max(...pg.map((col) => col.reduce((a, x) => a + (cut.hs[x] ?? 0) + grow, 0)));
  return <>
    <div ref={ref} className="measure noprint" aria-hidden inert><div data-head>{head}</div><div style={{ width: cols === 2 ? 331 : 690 }}>{blocks.map((b) => <div data-b key={b.k}>{b.n}</div>)}</div></div>
    {pages.map((pg, i) => <Page sec={sec} key={i}>{i === 0 && head}<div className={cols === 2 ? "cols" : grow ? "grow" : ""} style={grow && cut.hh ? { height: 844 - (i ? 0 : cut.hh) - Math.max(0, rest(pg, i)) } : undefined}>{pg.map((col, j) => <div key={j}>{col.map((x) => blocks[x] && (grow ? <div key={blocks[x].k} className="gb" style={{ maxHeight: (cut.hs[x] ?? 0) + grow }}>{blocks[x].n}</div> : <Fragment key={blocks[x].k}>{blocks[x].n}</Fragment>))}</div>)}</div>{cut.hh > 0 && rest(pg, i) > 180 && <Fill id={`${sec}${i || ""}`} />}</Page>)}
  </>;
}

const sizeTitle = (s: string, base: number) => base * Math.min(1, Math.sqrt(15 / Math.max(15, s.length)), 13 / Math.max(13, ...s.split(/\s/).map((w) => w.length)) + 0.08);
function Cover() {
  const { t, c } = useContext(C); const th = THEMES.find((x) => x.id === t.theme) ?? THEMES[0];
  const facts = [duration(t), dateRange(t), t.pax && t.days.length ? `${t.pax} guest${t.pax === "1" ? "" : "s"}` : ""].filter(Boolean);
  const title = <><Tx p="title" as="h1" className="cv-t" style={{ fontSize: sizeTitle(t.title, t.coverLayout === "classic" ? th.size : th.size * 0.86) }} ph="Title" /><Tx p="subtitle" className="cv-s" ph="Subtitle" /></>;
  const meta = <div className="cv-m">{facts.map((x) => <span key={x}>{x}</span>)}</div>;
  const who = <div className="cv-w">{t.client && <span>Prepared for <b>{t.client}</b></span>}{t.partner && <span>In partnership with <b>{t.partner}</b></span>}</div>;
  return <Page sec="cover" bare><div className={`cv cv-${t.coverLayout}`}>
    {t.coverLayout === "full" ? <><Ph p="cover" className="cv-p" /><div className="cv-logo"><Logo w={300} /><i>{c.tagline}</i></div><div className="cv-x"><Tx p="kicker" className="cv-k" ph="Kicker" />{title}{meta}{who}</div></>
      : <><div className="cv-top"><Logo w={t.coverLayout === "classic" ? 410 : 300} /><i>{c.tagline}</i></div><Ph p="cover" className="cv-p" /><div className="cv-x"><Tx p="kicker" className="cv-k" ph="Kicker" />{title}{meta}{who}</div></>}
  </div><Bar /></Page>;
}
/* ── Trip overview: a one-page poster of the whole journey ── */
const ICONS: [RegExp, LucideIcon][] = [[/k2|peak|mountain|glacier|trek|base ?camp|summit|pass\b/i, Mountain], [/lake|river|sea|coast|boat|beach|island|water/i, Waves], [/fort|palace|heritage|mosque|mughal|unesco|stupa|history|museum|gandhara|buddh/i, Landmark],
  [/food|cuisine|halal|dining|tea/i, Utensils], [/photo|portrait|golden|sunrise|sunset|light/i, Camera], [/camp|wilderness|tent/i, Tent], [/star|night|astro|milky/i, Sparkles], [/culture|people|village|hospitality|local|balti|kalash/i, Users],
  [/blossom|flower|spring/i, Flower2], [/autumn|forest|meadow|valley|garden|poplar/i, Trees], [/drive|road|highway|jeep|safari/i, Car], [/comfort|hotel|stay|luxury|resort/i, BedDouble], [/family|kids|honeymoon/i, Heart], [/flight|fly/i, Plane],
  [/snow|winter|ski/i, Snowflake], [/bazaar|shop|market/i, ShoppingBag], [/desert|dune|sun/i, Sun], [/nature|green|wildlife/i, Leaf]];
const iconFor = (title: string, more = "") => (ICONS.find(([r]) => r.test(title)) ?? ICONS.find(([r]) => r.test(more)))?.[1] ?? Compass;
const firstWords = (s: string, n: number) => { const p = s.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+/); let o = ""; for (const x of p) { if (o && (o + " " + x).length > n) break; o = o ? `${o} ${x}` : x; } return o.length > n ? `${o.slice(0, n - 1).replace(/\s+\S*$/, "")}…` : o; };
function OverviewMap() {
  const { t } = useContext(C); const all = routeStops(t.days).filter((s) => PLACES[s.place]); const s0 = startCity(t);
  const W = 370, Hh = 262, pad = 28; const GATE = /^(Islamabad|Lahore|Karachi)$/; const span = (l: string[]) => { const q = l.map((n) => PLACES[n]); return Math.max(Math.max(...q.map((x) => x[0])) - Math.min(...q.map((x) => x[0])), Math.max(...q.map((x) => x[1])) - Math.min(...q.map((x) => x[1])) * 1); };
  const inner = [...new Set(all.map((s) => s.place))].filter((n) => !GATE.test(n)); const away = [...new Set(all.map((s) => s.place))].filter((n) => GATE.test(n) && all.filter((s) => s.place === n).reduce((q, s) => q + s.n, 0) <= 2); const keepGate = [...new Set(all.map((s) => s.place))].filter((n) => GATE.test(n) && !away.includes(n));
  const drop = inner.length >= 2 && away.length > 0 && !keepGate.length && span(inner) < 0.45 * span([...inner, ...away]); const st = drop ? all.filter((s) => !away.includes(s.place)) : all; const names = [...new Set(st.map((s) => s.place))];
  if (names.length < 2) return <div className="ov-nomap"><MapPin size={28} /><b>{names[0] || s0 || "Pakistan"}</b><span>{duration(t)}</span></div>;
  const ll = names.map((n) => PLACES[n]); const mid = ll.reduce((a, b) => a + b[0], 0) / ll.length, k = Math.cos((mid * Math.PI) / 180);
  const xs = ll.map((p) => p[1] * k), ys = ll.map((p) => -p[0]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sc = Math.min((W - pad * 2 - 110) / Math.max(x1 - x0, 0.01), (Hh - pad * 2) / Math.max(y1 - y0, 0.01)); const ox = (W - (x1 - x0) * sc) / 2 - 20, oy = (Hh - (y1 - y0) * sc) / 2;
  const pt = (n: string) => ({ x: ox + (PLACES[n][1] * k - x0) * sc, y: oy + (-PLACES[n][0] - y0) * sc });
  const days = (n: string) => { const d = st.filter((s) => s.place === n).flatMap((s) => Array.from({ length: s.n }, (_, i) => s.from + i + 1)); const r: string[] = []; let a = d[0], b = d[0]; d.slice(1).concat(NaN).forEach((x) => { if (x === b + 1) b = x; else { r.push(a === b ? `${a}` : `${a}–${b}`); a = b = x; } }); return `${d.length > 1 ? "Days" : "Day"} ${r.join(", ")}`; };
  const taken: number[][] = names.map((n) => { const p = pt(n); return [p.x - 9, p.y - 9, p.x + 9, p.y + 9]; });
  const labels = names.map((n) => { const p = pt(n), w = Math.max(n.length * 7.4, days(n).length * 5.9) + 6, h = 30; const opts = [[13, -15], [-13 - w, -15], [-w / 2, 12], [-w / 2, -44], [13, -36], [13, 4], [-13 - w, -36], [-13 - w, 4], [20, 16], [-20 - w, 16], [20, -48], [-20 - w, -48]];
    const hit = (o: number[]) => taken.reduce((a, b) => a + (p.x + o[0] < b[2] && p.x + o[0] + w > b[0] && p.y + o[1] < b[3] && p.y + o[1] + h > b[1] ? 1 : 0), 0) + (p.x + o[0] < 2 || p.x + o[0] + w > W - 2 || p.y + o[1] < 2 || p.y + o[1] + h > Hh - 2 ? 9 : 0);
    const o = opts.reduce((a, b) => (hit(b) < hit(a) ? b : a)); taken.push([p.x + o[0], p.y + o[1], p.x + o[0] + w, p.y + o[1] + h]); return { n, x: p.x + o[0] + 3, y: p.y + o[1] + 12, far: Math.abs(o[1] + 15) > 30 || Math.abs(o[0]) > 30 && o[0] > 0 && o[0] !== 13 }; });
  const seq = st.map((s) => s.place).filter((p, i, a) => p !== a[i - 1]); const path = seq.map((n, i) => { const q = pt(n); if (!i) return `M${q.x},${q.y}`; const a = pt(seq[i - 1]); return `Q${(a.x + q.x) / 2 + (q.y - a.y) * 0.15},${(a.y + q.y) / 2 - (q.x - a.x) * 0.15} ${q.x},${q.y}`; }).join(" ");
  return <svg viewBox={`0 0 ${W} ${Hh}`} width={W} height={Hh} className="ov-map" role="img" aria-label={`Route: ${seq.join(", ")}`}>
    <defs><pattern id="ov-dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="var(--head)" opacity=".16" /></pattern></defs>
    <rect width={W} height={Hh} rx="6" fill="url(#ov-dots)" /><path d={path} fill="none" stroke="var(--head)" strokeWidth="2.2" strokeDasharray="6 5" strokeLinecap="round" />
    {names.map((n) => { const p = pt(n); return <circle key={n} cx={p.x} cy={p.y} r="6.5" fill="var(--paper)" stroke="var(--head)" strokeWidth="3" />; })}
    {labels.map((l) => <g key={l.n}><text x={l.x} y={l.y} fontSize="13.5" fontWeight="800" fill="var(--ink)" stroke="var(--paper)" strokeWidth="4" paintOrder="stroke">{l.n}</text><text x={l.x} y={l.y + 15} fontSize="11.5" fill="var(--ink)" stroke="var(--paper)" strokeWidth="4" paintOrder="stroke">{days(l.n)}</text></g>)}
    {drop && <text x="4" y="12" fontSize="11.5" fill="var(--ink)" opacity=".85">Starts and ends via {away.join(" / ")}</text>}
    <g transform={`translate(${W - 30},${Hh - 42})`} fill="none" stroke="var(--head)" strokeWidth="1.4"><circle r="17" /><path d="M0,-23L4,-4L0,0L-4,-4Z M0,23L4,4L0,0L-4,4Z" fill="var(--head)" /><path d="M-23,0L-4,3L0,0L-4,-3Z M23,0L4,3L0,0L4,-3Z" /><text y="-28" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--head)" stroke="none">N</text></g>
  </svg>;
}
function Overview() {
  const { t, c } = useContext(C); const n = t.days.length; const P = t.poster ?? {};
  const st = routeStops(t.days); const seq = [startCity(t), ...st.map((s) => s.place)].filter((p, i, a) => p && p !== a[i - 1]);
  const hrs = (d: Day) => Math.max(0, ...(d.time.match(/\d+(\.\d+)?/g) ?? []).map(Number)); const drive = t.days.reduce((a, d) => a + (/drive|jeep|motorway|road/i.test(d.time) ? hrs(d) : 0), 0); const trek = t.days.reduce((a, d) => a + (d.camp && !/drive|jeep|fly|flight|rest/i.test(d.time) && /h/i.test(d.time) ? hrs(d) : 0), 0);
  const flights = t.days.filter((d) => /fly|flight/i.test(`${d.time} ${d.title}`)).length;
  const hl = [...t.highlights.filter((g) => g.title.trim()).map((g) => ({ label: g.title, key: g.items.join(" ") }))];
  const want = hl.length >= 4 ? Math.min(8, hl.length) : 4;
  for (const d of t.days) { if (hl.length >= want) break; const x = d.place && !hl.some((h) => h.label.toLowerCase().includes(d.place.toLowerCase())) ? d.place : ""; if (x && !/islamabad|lahore|karachi/i.test(x)) hl.push({ label: x, key: `${d.title} ${d.bullets.join(" ")}` }); }
  const used = new Set([t.cover, t.backImage, P.hero].map((x) => photo(x ?? "").src)); const pool: { img: string; cap: string; place: string }[] = [];
  for (const d of t.days) if (d.image && !used.has(photo(d.image).src) && !pool.some((p) => photo(p.img).src === photo(d.image).src)) pool.push({ img: d.image, cap: d.title, place: d.place });
  for (const g of [...t.gallery, ...t.highlightImages]) if (g && !used.has(photo(g).src) && !pool.some((p) => photo(p.img).src === photo(g).src)) pool.push({ img: g, cap: "", place: "" });
  const gate = (x: { place: string }) => /^(Islamabad|Lahore|Karachi)$/.test(x.place); const key = new RegExp(t.highlights.map((g) => g.title).concat(t.subtitle.split(/[·&,]/)).map((w) => w.trim().split(/\s+/)[0]).filter((w) => w.length > 3).join("|") || "^$", "i");
  const ranked = [...pool.filter((x) => !gate(x) && key.test(`${x.cap} ${x.img}`)), ...pool.filter((x) => !gate(x) && !key.test(`${x.cap} ${x.img}`)), ...pool.filter(gate)];
  const hero = ranked[0]?.img ?? t.highlightImages[0] ?? ""; const strip = ranked.filter((x) => x.img !== hero).slice(0, 4).sort((a, b) => pool.indexOf(a) - pool.indexOf(b));
  const uniq = [...new Set(seq)]; const nights = (p: string) => st.filter((s) => s.place === p).reduce((a, s) => a + s.n, 0);
  const keep = uniq.length <= 6 ? uniq : [...new Set([uniq[0], ...uniq.slice(1).sort((a, b) => nights(b) - nights(a)).slice(0, 4), uniq[uniq.length - 1]])].sort((a, b) => uniq.indexOf(a) - uniq.indexOf(b));
  const line = keep.length > 1 ? keep.join("  •  ") : "";
  const facts = [n ? `${n}-Day` : "", t.kicker].filter(Boolean)[0] ?? "";
  return <Page sec="overview" bare><div className={`ov ${hl.length > 4 ? "two" : ""} ${line.length > 70 ? "" : ""}`}>
    <header className="ov-h"><div className="ov-k"><i /><Tx p="poster.top" fb={facts} ph="14-Day" /><i /></div><Tx p="title" as="h1" className="ov-t" style={{ fontSize: sizeTitle(t.title, 66) }} ph="Title" /><Tx p="subtitle" className="ov-s" ph="Subtitle" />
      <Tx p="poster.line" className="ov-l" fb={line || t.kicker} ph="Route or tagline" /></header>
    <div className="ov-m"><div className="ov-hero"><Ph p="poster.hero" fb={hero} className="ov-hp" /><div className="ov-q"><Tx p="poster.quote" className="ov-qs" fb={`${uniq.length > 1 ? `${uniq.length} places, ` : ""}${n ? `${n} day${n === 1 ? "" : "s"}.\n` : ""}One unforgettable journey.`} ph="A short quote" /><Tx p="poster.blurb" className="ov-qb" fb={firstWords(t.intro, 190)} ph="Two lines about the trip" /></div></div>
      <div className="ov-r"><div className="ov-badge">Route overview</div><OverviewMap /><div className="ov-drive"><Car size={26} strokeWidth={1.6} /><span><Tx p="poster.drive" fb={[drive ? `About ${Math.round(drive)} hrs by road` : "", trek ? `about ${Math.round(trek)} hrs on foot` : "", flights ? `${flights} domestic flight${flights > 1 ? "s" : ""}` : ""].filter(Boolean).join(", ").replace(/^a/, "A") || `${duration(t) || "Private journey"}`} ph="Travel time" /><Tx p="poster.driveNote" className="ov-dn" fb={drive || trek ? "Approximate, without stops" : "With our own team throughout"} ph="Note" /></span></div></div></div>
    {hl.length > 0 && <section className="ov-hl"><div className="ov-badge">Trip highlights</div><div className={`ov-ic n${Math.min(8, hl.length)}`}>{hl.slice(0, 8).map((h, i) => { const I = iconFor(h.label, h.key); return <div key={i}><I size={30} strokeWidth={1.4} /><Tx p={`poster.h${i}`} fb={h.label} as="span" /></div>; })}</div></section>}
    <div className="ov-b"><div className={`ov-panel ${strip.length ? "" : "wide"}`}><Tx p="poster.pScript" className="ov-ps" fb="A journey" /><Tx p="poster.pHead" className="ov-ph" fb="you'll never forget" /><Tx p="poster.pText" className="ov-pt" fb={c.tagline ? `Planned and run by our own team. ${c.tagline}.` : "Planned and run by our own team."} /></div>
      {strip.map((s, i) => { const cap = [s.cap, s.place && s.cap.length < 20 && !s.cap.toLowerCase().includes(s.place.toLowerCase()) ? s.place : ""].filter(Boolean).join("\n").toUpperCase(); return <figure key={i}><Ph p={`poster.s${i}`} fb={s.img} />{(cap || P[`c${i}`]) && <Tx p={`poster.c${i}`} as="span" fb={[s.cap, s.place && !s.cap.toLowerCase().includes(s.place.toLowerCase()) ? s.place : ""].filter(Boolean).join("\n").toUpperCase()} ph="Caption" />}</figure>; })}</div>
  </div><Bar /></Page>;
}
function Intro() {
  const { t } = useContext(C);
  const facts: [string, string][] = [["Duration", duration(t)], ["Dates", dateRange(t)], ["Group", t.pax ? `${t.pax} guests` : ""], ["Best season", t.season], ["Level", t.difficulty]];
  return <Page sec="intro"><div className="intro"><Fill id="intro" className="intro-p" /><div className="intro-x"><Tx p="introTitle" as="h2" className="big" /><Tx p="intro" className="body" style={t.intro.length > 1300 ? { fontSize: 14.5, lineHeight: 1.5 } : undefined} /></div>
    {t.days.length > 0 && <div className="facts">{facts.filter((f) => f[1]).map(([k, v]) => <div key={k}><b>{k}</b><span>{v}</span></div>)}</div>}</div></Page>;
}
export function RouteMap({ days, h = 330 }: { days: Day[]; h?: number }) {
  const stops: { name: string; n: number; x: number; y: number }[] = [];
  days.forEach((d, i) => { if (PLACES[d.place] && stops[stops.length - 1]?.name !== d.place) stops.push({ name: d.place, n: i + 1, x: 0, y: 0 }); });
  const names = [...new Set(stops.map((s) => s.name))]; if (names.length < 2) return null;
  const W = 690, Hh = h, pad = Math.min(58, h / 5); const ll = names.map((n) => PLACES[n]); const mid = ll.reduce((a, b) => a + b[0], 0) / ll.length; const k = Math.cos((mid * Math.PI) / 180);
  const xs = ll.map((p) => p[1] * k), ys = ll.map((p) => -p[0]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const s = Math.min((W - pad * 2 - 60) / Math.max(x1 - x0, 0.01), (Hh - pad * 2) / Math.max(y1 - y0, 0.01)); const ox = (W - (x1 - x0) * s) / 2, oy = (Hh - (y1 - y0) * s) / 2;
  const pt = (n: string) => ({ x: ox + (PLACES[n][1] * k - x0) * s, y: oy + (-PLACES[n][0] - y0) * s });
  stops.forEach((q) => Object.assign(q, pt(q.name)));
  const taken: number[][] = names.map((n) => { const p = pt(n); return [p.x - 13, p.y - 13, p.x + 13, p.y + 13]; });
  const labels = names.map((n) => { const p = pt(n), w = n.length * 7.6 + 8; const opts = [[17, -9], [-17 - w, -9], [-w / 2, -34], [-w / 2, 16], [14, -30], [14, 12], [-w - 12, -30], [-w - 12, 12], [-w / 2, 34], [-w / 2, -52], [22, 30], [-w - 18, 30], [22, -48], [-w - 18, -48], [-w / 2, 54], [-w / 2, -72], [30, 48], [-w - 26, 48]];
    const hit = (o: number[]) => taken.reduce((a, b) => a + (p.x + o[0] < b[2] && p.x + o[0] + w > b[0] && p.y + o[1] < b[3] && p.y + o[1] + 18 > b[1] ? 1 : 0), 0) + (p.x + o[0] < 4 || p.x + o[0] + w > W - 4 || p.y + o[1] < 4 || p.y + o[1] > Hh - 22 ? 5 : 0);
    const o = opts.reduce((a, b) => (hit(b) < hit(a) ? b : a)); taken.push([p.x + o[0], p.y + o[1], p.x + o[0] + w, p.y + o[1] + 18]); const far = Math.abs(o[1] + 9) > 30; return { n, x: p.x + o[0] + 4, y: p.y + o[1] + 14, line: far ? `M${p.x},${p.y}L${p.x + o[0] + w / 2},${p.y + o[1] + (o[1] < 0 ? 18 : 2)}` : "" }; });
  const path = stops.map((q, i) => { if (!i) return `M${q.x},${q.y}`; const a = stops[i - 1], mx = (a.x + q.x) / 2 + (q.y - a.y) * 0.12, my = (a.y + q.y) / 2 - (q.x - a.x) * 0.12; return `Q${mx},${my} ${q.x},${q.y}`; }).join(" ");
  const seen = new Set<string>();
  return <svg viewBox={`0 0 ${W} ${Hh}`} width={W} height={Hh} className="map" role="img" aria-label={`Route: ${stops.map((q) => q.name).join(", ")}`}>
    <rect width={W} height={Hh} rx="4" fill="var(--head)" opacity=".07" />{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 69},0V${Hh}M0,${(i * Hh) / 10}H${W}`} stroke="var(--head)" strokeWidth=".5" opacity=".1" />)}
    <path d={path} fill="none" stroke="var(--head)" strokeWidth="2.5" strokeDasharray="7 5" strokeLinecap="round" />
    {labels.map((l) => l.line && <path key={l.n} d={l.line} stroke="var(--ink)" strokeWidth="1" opacity=".55" />)}
    {stops.filter((q) => !seen.has(q.name) && seen.add(q.name)).map((q) => <g key={q.name}><circle cx={q.x} cy={q.y} r="12" fill="var(--bar)" stroke="var(--paper)" strokeWidth="2.5" /><text x={q.x} y={q.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">{q.n}</text></g>)}
    {labels.map((l) => <text key={l.n} x={l.x} y={l.y} fontSize="13.5" fontWeight="700" fill="var(--ink)" stroke="var(--paper)" strokeWidth="4" paintOrder="stroke">{l.n}</text>)}
    <g transform={`translate(${W - 26},34)`} fill="var(--head)"><path d="M0,-18L5,2L0,-2L-5,2Z" /><text y="16" textAnchor="middle" fontSize="11" fontWeight="700">N</text></g>
    <text x="12" y={Hh - 10} fontSize="10" fill="var(--ink)" opacity=".75">Numbers show the first day at each stop. Route lines are schematic.</text>
  </svg>;
}
function Glance() {
  const { t } = useContext(C);
  return <Flow sec="glance" head={<H sub={[duration(t), dateRange(t)].filter(Boolean).join("  ·  ")}>Your route at a glance</H>} blocks={[{ k: "m", n: <div style={{ paddingBottom: 16 }}><RouteMap days={t.days} h={Math.max(170, Math.min(430, 715 - t.days.length * 30.5))} /></div> },
    ...t.days.map((d, i) => ({ k: d.id, n: <div className="gl"><b>{String(i + 1).padStart(2, "0")}</b><span className="gl-d">{t.start ? fmtShort(addDays(t.start, i)) : ""}</span><span className="gl-t">{d.title}</span><span className="gl-s">{d.stay}</span></div> }))]} />;
}
function Highlights() {
  const { t } = useContext(C);
  return <Page sec="highlights"><H>Journey highlights</H><div className="mos"><Ph p="highlightImages.0" /><Ph p="highlightImages.1" /><Ph p="highlightImages.2" /></div>
    <div className="hl">{t.highlights.map((g, i) => <div key={i}><Tx p={`highlights.${i}.title`} as="h3" />{g.items.map((_, j) => <Tx key={j} p={`highlights.${i}.items.${j}`} as="p" />)}</div>)}</div></Page>;
}
const MEAL = { B: "Breakfast", L: "Lunch", D: "Dinner" };
function DayBlock({ i }: { i: number }) {
  const { t, edit } = useContext(C); const d = t.days[i]; const L = t.dayLayout; const pic = L !== "compact" && !!d.image;
  return <article className={`day day-${L} ${pic ? "" : "nopic"} ${i % 2 ? "odd" : ""}`}>
    {pic && <Ph p={`days.${i}.image`} className="day-p" />}
    <div className="day-x"><div className="day-h"><b>Day {String(i + 1).padStart(2, "0")}</b>{t.start && <span>{fmtDay(addDays(t.start, i))}</span>}</div>
      <Tx p={`days.${i}.title`} as="h3" ph="Day title" />
      {(d.altitude || d.distance || d.time) && <div className="day-s">{d.altitude && <span><Mountain size={14} />{d.altitude}</span>}{d.distance && <span><Route size={14} />{d.distance}</span>}{d.time && <span><Clock size={14} />{d.time}</span>}</div>}
      {(d.body || (edit && !d.bullets.length)) && <Tx p={`days.${i}.body`} className="day-t" ph="Describe the day" />}
      {d.bullets.length > 0 && <ul>{d.bullets.map((_, j) => <li key={j}><Tx p={`days.${i}.bullets.${j}`} as="span" /></li>)}</ul>}
      {(d.meals.length > 0 || d.stay) && <div className="day-f">{d.meals.length > 0 && <span><Utensils size={14} />{d.meals.map((m) => MEAL[m]).join(", ")}</span>}{d.stay && <span>{d.camp ? <Tent size={14} /> : <Moon size={14} />}{d.stay}</span>}</div>}
    </div></article>;
}
function Elevation() {
  const { t } = useContext(C); const p = t.days.map((d, i) => ({ d, i, m: metres(d) })).filter((x) => x.m); if (p.length < 3) return null;
  const W = 690, hh = Math.max(190, Math.min(420, 730 - p.length * 30.5)), lo = Math.min(...p.map((x) => x.m)), hi = Math.max(...p.map((x) => x.m)), X = (k: number) => 30 + (k * (W - 60)) / (p.length - 1), Y = (m: number) => hh - 60 - ((m - lo) / Math.max(1, hi - lo)) * (hh - 110);
  const line = p.map((x, k) => `${k ? "L" : "M"}${X(k)},${Y(x.m)}`).join(""); const top = p.findIndex((x) => x.m === hi);
  return <Flow sec="elevation" head={<H sub="Overnight or highest point of each day">Elevation and distances</H>} blocks={[{ k: "c", n: <svg viewBox={`0 0 ${W} ${hh}`} width={W} height={hh}>
    <path d={`${line}L${X(p.length - 1)},${hh - 50}L${X(0)},${hh - 50}Z`} fill="var(--head)" opacity=".14" /><path d={line} fill="none" stroke="var(--head)" strokeWidth="3" strokeLinejoin="round" />
    {p.map((x, k) => <g key={k}><circle cx={X(k)} cy={Y(x.m)} r="4.5" fill="var(--paper)" stroke="var(--head)" strokeWidth="2.5" /><text x={X(k)} y={hh - 28} textAnchor="middle" fontSize="11" fill="var(--ink)">D{x.i + 1}</text></g>)}
    <text x={X(top)} y={Y(hi) - 14} textAnchor="middle" fontWeight="700" fontSize="15" fill="var(--head)">{p[top].d.altitude}</text></svg> },
    ...p.map((x) => ({ k: x.d.id, n: <div className="gl el"><b>{String(x.i + 1).padStart(2, "0")}</b><span className="gl-t">{x.d.title}</span><span>{[x.d.distance, x.d.time].filter(Boolean).join(" / ")}</span><span className="r">{x.d.altitude}</span></div> }))]} />;
}
function StayCard({ s }: { s: Stay }) {
  const { t } = useContext(C); const k = t.stays.indexOf(s); const dt = stayDates(t, s);
  const pics = [...s.photos.map((_, j) => `stays.${k}.photos.${j}`).slice(0, s.rooms.some((r) => r.photos.length) ? 1 : 3), ...s.rooms.flatMap((r, i) => r.photos.map((_, j) => `stays.${k}.rooms.${i}.photos.${j}`))].slice(0, 3);
  const fac = [...new Set([...s.facilities, ...s.rooms.flatMap((r) => r.facilities)])].slice(0, 12);
  return <article className="hs">{pics.length > 0 && <div className={`hs-p n${pics.length}`}>{pics.map((p) => <Ph key={p} p={p} />)}</div>}
    <div className="hs-h"><div><h3>{s.name}{s.stars > 0 && <span className="hs-s" aria-label={`${s.stars} star`}>{"★".repeat(s.stars)}</span>}</h3>{s.city && <p>{s.city}</p>}</div><div className="r"><b>{s.nights} night{s.nights > 1 ? "s" : ""}</b>{t.showBooking && s.status === "Confirmed" && <p className="hs-c"><Check size={14} strokeWidth={3} />Booking confirmed</p>}</div></div>
    <div className="hs-d"><span><b>Check-in</b>{dt.in}</span><span><b>Check-out</b>{dt.out}</span>{s.meal && <span><b>Meals</b>{s.meal}</span>}</div>
    {s.rooms.map((r) => { const rate = num(r.rate), g = num(r.guests); return <div className="hs-r" key={r.id}><BedDouble size={17} /><span><b>{r.qty} x {r.name}</b><br />{[r.bed, g > 0 ? `${g} guest${g > 1 ? "s" : ""} per room` : ""].filter(Boolean).join(" · ")}</span>{t.showRates && rate > 0 && <span className="r"><b>{money(rate, t.hotelCurrency)}</b> per room per night{g > 1 && <><br />{money(rate / g, t.hotelCurrency)} per person</>}</span>}</div>; })}
    {fac.length > 0 && <ul className="hs-f">{fac.map((x) => <li key={x}>{x}</li>)}</ul>}</article>;
}
function Stays() {
  const { t } = useContext(C); const out: ReactNode[] = []; let plain: { stay: string; n: number; place: string; camp: boolean; from: number } | null = null;
  const flush = () => { const x = plain; if (x) out.push(<div className="stay"><div className="stay-i">{x.camp ? <Tent size={24} /> : <BedDouble size={24} />}</div><div><h3>{x.stay}</h3><p>{x.place}{t.start && `  ·  Check-in ${fmtShort(addDays(t.start, x.from))}`}</p></div><b>{x.n} night{x.n > 1 ? "s" : ""}</b></div>); plain = null; };
  const list = sorted(t).filter((s) => s.status !== "Cancelled" && startOf(t, s) >= 0);
  t.days.forEach((d, i) => {
    const here = list.filter((s) => startOf(t, s) === i);
    if (here.length) { flush(); here.forEach((s) => out.push(<StayCard s={s} />)); return; }
    if (list.some((s) => i > startOf(t, s) && i < startOf(t, s) + s.nights) || !d.stay || i === t.days.length - 1) { flush(); return; }
    if (plain?.stay === d.stay) plain.n++; else { flush(); plain = { stay: d.stay, n: 1, place: d.place, camp: d.camp, from: i }; }
  });
  flush(); if (!out.length) return null;
  return <Flow sec="stays" head={<H sub={list.length && t.showBooking ? undefined : "Or similar, subject to availability at the time of booking"}>Where you stay</H>} blocks={out.map((n, i) => ({ k: String(i), n }))} />;
}
function Gallery() { const { t } = useContext(C); return t.gallery.length ? <Page sec="gallery"><H>Moments from the road</H><div className={`gal g${Math.min(9, t.gallery.length)}`}>{t.gallery.slice(0, 9).map((_, i) => <Ph key={i} p={`gallery.${i}`} />)}</div></Page> : null; }
function Collection() {
  const { t } = useContext(C);
  return <Flow sec="collection" cols={2} head={<H sub="Every programme is private and can be customised">Tour collection</H>} blocks={t.collection.map((_, i) => ({ k: String(i), n: <div className="card"><Ph p={`collection.${i}.image`} /><Tx p={`collection.${i}.title`} as="h3" /><Tx p={`collection.${i}.meta`} className="card-m" /><Tx p={`collection.${i}.text`} as="p" /></div> }))} />;
}
function Inclusions() {
  const { t } = useContext(C); const li = (key: "included" | "excluded", n: ReactNode) => [{ k: key, n: <h3 className="inc-h">{n}</h3> }, ...t[key].map((_, i) => ({ k: key + i, n: <div className={`inc ${key}`}>{key === "included" ? <Check size={17} strokeWidth={3} /> : <X size={17} strokeWidth={3} />}<Tx p={`${key}.${i}`} as="span" /></div> }))];
  return <Flow sec="inclusions" head={<H>What your journey includes</H>} blocks={[...li("included", "Included"), ...li("excluded", "Not included")]} />;
}
export const quote = (t: Trip, amount: string) => { const n = num(amount); if (!n) return { main: "On request", local: "" }; const r = num(t.rate) || (t.showLocal && RATES[t.currency] ? RATES[t.showLocal] / RATES[t.currency] : 0); return { main: money(n, t.currency), local: t.showLocal && t.showLocal !== t.currency && r ? `approx. ${money(n * r, t.showLocal)}` : "" }; };
function Price() {
  const { t, c } = useContext(C); const dep = num(t.deposit), bal = t.start ? addDays(t.start, -num(t.balanceDays)) : null;
  return <Page sec="price"><H>Price and booking</H><div className={`pr ${t.prices.length > 3 ? "many" : ""}`}>{t.prices.map((p, i) => { const q = quote(t, p.amount); return <div key={i}><Tx p={`prices.${i}.label`} as="span" /><div><b>{q.main}</b>{q.local && <i>{q.local}</i>}</div></div>; })}</div>
    <Tx p="priceNote" as="p" className="note" />{t.prices.some((p) => quote(t, p.amount).local) && <p className="note">Local currency figures are indicative; the {t.currency} price applies.</p>}
    {t.showPaid && paid(t.payments) > 0 && <div className="paid"><span><b>Total</b>{money(guestDue(t), t.currency)}</span><span><b>Advance received</b>{money(paid(t.payments), t.currency)}</span><span><b>Balance</b>{money(Math.max(0, guestDue(t) - paid(t.payments)), t.currency)}</span></div>}
    <h3 className="inc-h">How to book</h3><ol className="steps"><li><b>Confirm</b>Tell us your dates and guest names. {t.validUntil && <>This offer is valid until {fmtFull(addDays(t.validUntil, 0))}.</>}</li>
      <li><b>{dep ? `${dep}% deposit` : "Deposit"}</b>Secures hotels, flights and vehicle for your group.</li><li><b>Balance</b>{num(t.balanceDays) ? <>{bal ? `By ${fmtFull(bal)}` : "Due"} ({t.balanceDays} days before departure).</> : "Payable before departure."}</li></ol>
    <div className="two"><div><h3 className="inc-h">Payment details</h3><Tx p="payInfo" as="p" className="pre" fb={c.bank || "Account details are sent by our team with your booking confirmation."} ph="Bank name, account title, account number, IBAN" /></div><div><h3 className="inc-h">Your contact</h3><p className="pre">{[c.contact, c.phone, c.email].filter(Boolean).join("\n")}</p></div></div><Fill id="price" /></Page>;
}
const Groups = ({ sec, p, title, sub }: { sec: SectionId; p: "travel" | "packing" | "why"; title: ReactNode; sub?: string }) => { const { t } = useContext(C); return <Flow sec={sec} cols={2} head={<H sub={sub}>{title}</H>} blocks={t[p].map((g, i) => ({ k: String(i), n: <div className="grp"><Tx p={`${p}.${i}.title`} as="h3" />{g.items.length > 1 ? <ul>{g.items.map((_, j) => <li key={j}><Tx p={`${p}.${i}.items.${j}`} as="span" /></li>)}</ul> : g.items.map((_, j) => <Tx key={j} p={`${p}.${i}.items.${j}`} as="p" />)}</div> }))} />; };
function Terms() {
  const { t, c } = useContext(C);
  return <Flow sec="terms" head={<H>Terms and conditions</H>} blocks={[...t.terms.map((_, i) => ({ k: String(i), n: <div className="term"><b>{i + 1}</b><Tx p={`terms.${i}`} as="p" /></div> })), ...(t.signature ? [{ k: "sig", n: <div className="sig"><p><i />I have read and agreed to the terms and conditions.</p><div>{["Name", "Email", "Mobile", "CNIC / Passport", "Signature", "Date"].map((x) => <span key={x}>{x}</span>)}</div><small>Please sign and send this page to {c.email} before booking.</small></div> }] : [])]} />;
}
function Back() {
  const { c } = useContext(C);
  return <Page sec="back" bare><div className="back"><Ph p="backImage" className="back-p" /><div className="back-x"><Logo w={340} /><i>{c.tagline}</i><div>{c.phone && <span><Phone size={17} />{c.phone}</span>}{c.email && <span><Mail size={17} />{c.email}</span>}{c.web && <span><Globe size={17} />{c.web}</span>}{c.address && <span><MapPin size={17} />{c.address}</span>}</div></div></div><Bar /></Page>;
}
export default function Doc({ t, c, edit = false, set = () => {}, pick = () => {} }: Partial<Ctx> & { t: Trip; c: Company }) {
  const R: Record<SectionId, () => ReactNode> = {
    cover: () => <Cover />, overview: () => <Overview />, intro: () => <Intro />, glance: () => t.days.length > 0 && <Glance />, highlights: () => <Highlights />, collection: () => t.collection.length > 0 && <Collection />,
    days: () => t.days.length > 0 && <Flow sec="days" grow={t.dayLayout === "compact" ? 0 : 110} head={<H sub={duration(t)}>Day by day</H>} blocks={t.days.map((d, i) => ({ k: d.id, n: <DayBlock i={i} /> }))} />,
    elevation: () => <Elevation />, stays: () => <Stays />, gallery: () => <Gallery />, inclusions: () => <Inclusions />, price: () => <Price />, travel: () => <Groups sec="travel" p="travel" title="Travel information" />,
    packing: () => t.packing.length > 0 && <Groups sec="packing" p="packing" title="Packing list" sub={t.packingNote} />, why: () => <Groups sec="why" p="why" title={<Tx p="whyTitle" as="span" />} />, terms: () => <Terms />, back: () => <Back />,
  };
  return <C.Provider value={{ t, c, edit, set, pick }}><div className="doc" style={themeVars(t)}>{t.order.filter((s) => !t.hidden.includes(s)).map((s) => <Fragment key={s}>{R[s]()}</Fragment>)}</div></C.Provider>;
}
