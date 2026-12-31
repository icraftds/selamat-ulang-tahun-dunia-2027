"use client";
import { RouteLink as Link } from "@/components/RouteLink";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DateLabel } from "./DateLabel";

export function Nav({initial}: {initial:string}) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const updateVisibility = () => setScrolled(window.scrollY > 24);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, {passive: true});
    return () => window.removeEventListener("scroll", updateVisibility);
  }, [path]);
  const atTop = path === "/" && !scrolled;
  return <header className={atTop ? "site-header site-header--at-top" : "site-header"}>
    <Link className="mark" href="/"><span>✧</span> Hello, World</Link>
    <nav className="page-nav" aria-label="Navigasi utama">
      <Link className="nav-pill" aria-current={path === "/" ? "page" : undefined} href="/">Beranda</Link>
      <Link className="nav-pill" aria-current={path === "/wish/create" ? "page" : undefined} href="/wish/create">Tulis harapan</Link>
      <Link className="nav-pill" aria-current={path === "/wishes" || (path.startsWith("/wish/") && path !== "/wish/create") ? "page" : undefined} href="/wishes">Semua harapan</Link>
    </nav>
    <div className="date"><DateLabel initial={initial} /></div>
  </header>;
}
