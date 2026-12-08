import Login from "@/features/studio/Login";
import Studio from "@/features/studio/Studio";
import { locked, signedIn, teamOn } from "@/features/studio/server";
export const dynamic = "force-dynamic";
export const metadata = { title: "Itinerary builder · Admin" };
export default async function Page() {
  const user = await signedIn();
  if (locked() && !user) return <Login title="Itinerary builder" />;
  return <Studio canShare={locked()} team={teamOn()} user={user} bank={locked() ? (process.env.ITINERARY_BANK ?? "").replace(/\\n/g, "\n") : ""} />;
}
