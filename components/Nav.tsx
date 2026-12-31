"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DateLabel } from "./DateLabel";
import { Music } from "./Music";

export function Nav({initial, musicAvailable}: {initial:string; musicAvailable:boolean}) {
  const path = usePathname();
  return <header className="site-header">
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
