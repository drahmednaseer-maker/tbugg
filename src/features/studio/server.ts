import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "tb_studio";
export const passcode = () => process.env.ITINERARY_PASSCODE?.trim() ?? "";
/** Admin logins, set in Vercel as ADMIN_USERS="Name:password, Name2:password2". */
export const users = () => (process.env.ADMIN_USERS ?? "").split(",").map((x) => { const i = x.indexOf(":"); return i > 0 ? { name: x.slice(0, i).trim(), pass: x.slice(i + 1).trim() } : null; }).filter((u): u is { name: string; pass: string } => !!u && !!u.name && !!u.pass);
/** Protection is on once either admin logins or the old team passcode is set. */
export const locked = () => users().length > 0 || !!passcode();
const secret = () => process.env.ADMIN_SECRET?.trim() || passcode() || process.env.ADMIN_USERS?.trim() || "";
export const hmac = (purpose: string, v: string) => createHmac("sha256", `${secret()}:${purpose}`).update(v).digest("base64url");
export const same = (a: string, b: string) => { const x = Buffer.from(hmac("cmp", a)), y = Buffer.from(hmac("cmp", b)); return timingSafeEqual(x, y); };
/** Returns the admin's name, or "" when signed out. */
export function checkLogin(name: string, pass: string) {
  const n = name.trim(), p = pass.trim(); if (!p) return "";
  const u = users().find((x) => x.name.toLowerCase() === n.toLowerCase()); if (u && same(p, u.pass)) return u.name;
  if (passcode() && same(p, passcode())) return n || "Team";
  return "";
}
export const sessionValue = (name: string) => `${Buffer.from(name).toString("base64url")}.${hmac("session", `v2:${name}`)}`;
export async function signedIn() {
  if (!locked()) return "";
  const [n, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split("."); if (!n || !sig) return "";
  const name = Buffer.from(n, "base64url").toString(); if (!same(sig, hmac("session", `v2:${name}`))) return "";
  return users().some((u) => u.name === name) || passcode() ? name : "";
}
export const MAX_SHARE = 200_000;

/* Team storage: an Upstash Redis database connected in Vercel. Off unless admin logins are also set, because it holds client data. */
const env = (...k: string[]) => k.map((x) => process.env[x]?.trim()).find(Boolean) ?? "";
const dbUrl = () => env("KV_REST_API_URL", "UPSTASH_REDIS_REST_URL"), dbToken = () => env("KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN");
export const teamOn = () => !!(locked() && dbUrl() && dbToken());
export async function redis<T>(...cmd: (string | number)[]): Promise<T> {
  const r = await fetch(dbUrl(), { method: "POST", headers: { Authorization: `Bearer ${dbToken()}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd), cache: "no-store" });
  const o = await r.json(); if (!r.ok || o.error) throw new Error(o.error ?? `storage ${r.status}`); return o.result as T;
}
