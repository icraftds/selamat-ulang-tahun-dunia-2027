"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DateLabel } from "./DateLabel";
import { Music } from "./Music";

export function Nav({initial, musicAvailable}: {initial:string; musicAvailable:boolean}) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const updateVisibility = () => setScrolled(window.scrollY > 24);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, {passive: true});
    return () => window.removeEventListener("scroll", updateVisibility);
  }, [path]);
  const hidden = path === "/" && !scrolled;
  return <header className={hidden ? "site-header site-header--hidden" : "site-header"} aria-hidden={hidden || undefined} inert={hidden}>
    <Link className="mark" href="/"><span>✧</span> Hello, World</Link>
    <nav className="page-nav" aria-label="Navigasi utama">
      <Link className="nav-pill" aria-current={path === "/" ? "page" : undefined} href="/">Beranda</Link>
      <Link className="nav-pill primary-nav" aria-current={path === "/wish/create" ? "page" : undefined} href="/wish/create">Tulis harapan</Link>
      <Link className="nav-pill" aria-current={path === "/wishes" || (path.startsWith("/wish/") && path !== "/wish/create") ? "page" : undefined} href="/wishes">Semua harapan</Link>
    </nav>
    <div className="date"><DateLabel initial={initial} /></div>
    <Music available={musicAvailable} />
  </header>;
}
