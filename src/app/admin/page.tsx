import Link from "next/link";
import { CalendarRange, BedDouble, Globe2 } from "lucide-react";
import Login from "@/features/studio/Login";
import { Logo } from "@/features/studio/Doc";
import { locked, signedIn, teamOn } from "@/features/studio/server";
import SignOut from "./SignOut";
export const dynamic = "force-dynamic";
export default async function Admin() {
  const user = await signedIn();
  if (locked() && !user) return <Login title="Admin" />;
  return <div className="st adm"><header className="hm-h"><Logo w={170} /><span className="grow1" />{user && <span className="adm-u">Signed in as {user}</span>}{user && <SignOut />}</header>
    <main className="adm-m"><h1>Admin</h1>{!locked() && <p className="adm-warn" role="alert">This admin area is not password-protected yet. Add ADMIN_USERS in Vercel to lock it.</p>}
      <div className="adm-g">
        <Link className="adm-c" href="/admin/itineraries"><CalendarRange size={28} /><b>Itinerary builder</b><span>Make, edit and share client itineraries{teamOn() ? ", shared with the team" : ""}.</span></Link>
        <Link className="adm-c" href="/admin/itineraries#hotels"><BedDouble size={28} /><b>Hotels</b><span>Hotel library used by the builder.</span></Link>
        <a className="adm-c" href="/" target="_blank" rel="noreferrer"><Globe2 size={28} /><b>Website</b><span>Open travelbug.pk in a new tab.</span></a>
      </div></main></div>;
}
