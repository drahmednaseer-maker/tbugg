import { NextResponse } from "next/server";
import { checkLogin, COOKIE, locked, sessionValue } from "@/features/studio/server";
export const runtime = "nodejs";
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  await new Promise((r) => setTimeout(r, 600));
  const name = locked() && typeof body?.code === "string" ? checkLogin(typeof body?.name === "string" ? body.name : "", body.code) : "";
  if (!name) return NextResponse.json({ ok: false }, { status: 401 });
  const res = NextResponse.json({ ok: true, name });
  res.cookies.set(COOKIE, sessionValue(name), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
export async function DELETE() {
  const res = NextResponse.json({ ok: true }); res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 }); return res;
}
