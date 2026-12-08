"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import type { StudentIdentity } from "@/lib/config";
import { StorefrontMotion } from "@/components/StorefrontMotion";

export function SiteChrome({ children, identity }: { children: React.ReactNode; identity: StudentIdentity }) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  return <>
    <a href={pathname === "/admin" ? "#admin-content" : "#konten-utama"} className="skip-link">Lewati ke konten utama</a>
    {!isAdmin && <SiteHeader />}
    {!isAdmin && <StorefrontMotion />}
    <main id="konten-utama">{children}</main>
    {!isAdmin && <SiteFooter identity={identity} />}
  </>;
}
