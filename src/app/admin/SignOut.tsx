"use client";
import { LogOut } from "lucide-react";
export default function SignOut() {
  return <button className="ad-out" aria-label="Sign out" title="Sign out" onClick={async () => { await fetch("/api/itineraries/login", { method: "DELETE" }); location.href = "/admin"; }}><LogOut size={17} /></button>;
}
