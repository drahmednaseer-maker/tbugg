import Link from "next/link";
import { BedDouble, CalendarRange, ExternalLink, LayoutDashboard, Plus } from "lucide-react";
import Login from "@/features/studio/Login";
import { Logo } from "@/features/studio/Doc";
import { locked, signedIn, teamOn } from "@/features/studio/server";
import SignOut from "./SignOut";
import Overview from "./Overview";
export const dynamic = "force-dynamic";
export default async function Admin() {
  const user = await signedIn();
  if (locked() && !user) return <Login title="Admin" />;
  const ini = (user || "TB").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return <div className="st ad">
    <nav className="ad-nav" aria-label="Admin"><div className="ad-brand"><Logo w={132} /><span>Admin</span></div>
      <Link className="ad-l on" href="/admin" aria-current="page"><LayoutDashboard size={18} />Dashboard</Link>
      <Link className="ad-l" href="/admin/itineraries"><CalendarRange size={18} />Itineraries</Link>
      <Link className="ad-l" href="/admin/itineraries#hotels"><BedDouble size={18} />Hotels</Link>
      <a className="ad-l" href="/" target="_blank" rel="noreferrer"><ExternalLink size={18} />View website</a>
      <div className="ad-me"><i>{ini}</i><div><b>{user || "Not signed in"}</b><span>{teamOn() ? "Team sharing on" : "Saved on this device"}</span></div>{user && <SignOut />}</div></nav>
    <main className="ad-main">
      <header className="ad-top"><div><p className="ad-k">Travel Bug Pakistan</p><h1>{user ? `Welcome back, ${user.split(/\s+/)[0]}` : "Dashboard"}</h1></div><Link className="ad-new" href="/admin/itineraries#new"><Plus size={18} />New itinerary</Link></header>
      {!locked() && <p className="ad-warn" role="status"><b>Not password-protected yet.</b> Anyone with this address can open it. Add ADMIN_USERS in Vercel to lock it.</p>}
      <Overview /></main></div>;
}
