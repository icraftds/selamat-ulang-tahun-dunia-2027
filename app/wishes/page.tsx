import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { WishCards } from "@/components/WishCards";
import { CardsSkeleton } from "@/components/Skeleton";
import { databaseConfigured,listWishes } from "@/lib/db";
import { inspirations } from "@/lib/inspirations";

export const metadata:Metadata = {title:"Semua Harapan Kita"};
export const dynamic = "force-dynamic";

async function AllWishes() {
  const wishes = await listWishes();
  return <>
    <div className="wall-heading"><h2 className="section-heading">Ucapan tersimpan</h2><span id="wish-total">{wishes.length} harapan tersimpan</span></div>
    {!databaseConfigured() && <p className="setup-note">Database belum terhubung. Koneksi Neon diperlukan untuk menyimpan ucapan bersama.</p>}
    {wishes.length ? <WishCards items={wishes}/> : <p className="empty-state">Belum ada ucapan tersimpan. <Link className="nav-link" href="/wish/create">Tulis ucapan pertama</Link></p>}
  </>;
}

export default function WishesPage() {
  return <section className="wish-page entry-animation">
    <div className="detail-top"><Link className="nav-link" href="/">Beranda</Link><Link className="primary-link" href="/wish/create">✧ Tulis harapan</Link></div>
    <h1 className="view-heading">Semua Harapan Kita</h1>
    <p className="wish-page-intro">Kumpulan cerita, ucapan, dan doa untuk tahun yang baru.</p>
    <Suspense fallback={<CardsSkeleton />}><AllWishes /></Suspense>
    <section className="related"><h2 className="section-heading">Inspirasi harapan</h2><WishCards items={inspirations}/></section>
  </section>;
}
