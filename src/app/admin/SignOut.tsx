"use client";
export default function SignOut() {
  return <button className="btn" onClick={async () => { await fetch("/api/itineraries/login", { method: "DELETE" }); location.href = "/admin"; }}>Sign out</button>;
}
