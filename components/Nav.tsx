"use client";
import { RouteLink as Link } from "@/components/RouteLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DateLabel } from "./DateLabel";
import { HardokiIcon } from "./HardokiIcon";

export function Nav({initial}: {initial:string}) {
  const path = usePathname();
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen,setMenuOpen] = useState(false);
  useEffect(() => {
    setMenuOpen(false);
    const updateVisibility = () => setScrolled(window.scrollY > 24);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, {passive: true});
    return () => window.removeEventListener("scroll", updateVisibility);
  }, [path]);

  useEffect(() => {
    if (!menuOpen) return;
    const dismissOutside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const dismissEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    const media = window.matchMedia("(min-width: 781px)");
    const dismissDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    document.addEventListener("pointerdown",dismissOutside);
    document.addEventListener("keydown",dismissEscape);
    media.addEventListener("change",dismissDesktop);
    return () => {
      document.removeEventListener("pointerdown",dismissOutside);
      document.removeEventListener("keydown",dismissEscape);
      media.removeEventListener("change",dismissDesktop);
    };
  }, [menuOpen]);

  const atTop = path === "/" && !scrolled;
  const closeMenu = () => setMenuOpen(false);
  return <header ref={header} className={atTop ? "site-header site-header--at-top" : "site-header"}>
    <Link className="mark" href="/" onClick={closeMenu}>
      <HardokiIcon size={34} />
      <span className="mark-text">
        <strong className="mark-title">Hardoki</strong>
        <small className="mark-sub">Harapan &amp; Doa Kita</small>
      </span>
    </Link>
    <nav id="main-navigation" className={"page-nav"+(menuOpen?" page-nav--open":"")} aria-label="Navigasi utama">
      <Link className="nav-pill" aria-current={path === "/" ? "page" : undefined} href="/" onClick={closeMenu}>Beranda</Link>
      <Link className="nav-pill" aria-current={path === "/wish/create" ? "page" : undefined} href="/wish/create" onClick={closeMenu}>Tulis harapan</Link>
      <Link className="nav-pill" aria-current={path === "/wishes" || (path.startsWith("/wish/") && path !== "/wish/create") ? "page" : undefined} href="/wishes" onClick={closeMenu}>Semua harapan</Link>
    </nav>
    <div className="date"><DateLabel initial={initial} /></div>
    <button ref={menuButton} className="menu-toggle" type="button" aria-label={menuOpen?"Tutup menu":"Buka menu"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={()=>setMenuOpen(open=>!open)}>
      <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
    </button>
  </header>;
}
