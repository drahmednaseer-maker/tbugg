"use client";
import { usePathname } from "next/navigation";

/** Header, footer and WhatsApp button stay off the admin area and client itineraries. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return /^\/(itineraries|admin)(\/|$)/.test(usePathname()) ? null : <>{children}</>;
}
