import type { Metadata } from "next";
import { Suspense } from "react";
import { RouteLink as Link } from "@/components/RouteLink";
import { WishCards } from "@/components/WishCards";
import { CardsSkeleton } from "@/components/Skeleton";
import { DataLoadError } from "@/components/DataLoadError";
import { countWishes,databaseConfigured,listWishes,WISH_PAGE_SIZE } from "@/lib/db";
import { inspirations } from "@/lib/inspirations";

export const metadata:Metadata = {title:"Semua Harapan Kita"};
export const dynamic = "force-dynamic";

async function AllWishes({page}: {page:number}) {
  let wishes;
  let total: number;
  try {
    [wishes,total] = await Promise.all([listWishes(WISH_PAGE_SIZE,(page-1)*WISH_PAGE_SIZE),countWishes()]);
  } catch {
    return <DataLoadError message="Daftar ucapan belum dapat dimuat. Coba lagi sebentar." />;
  }
  const pages = Math.max(1,Math.ceil(total/WISH_PAGE_SIZE));
  return <>
    <div className="wall-heading"><h2 className="section-heading">Ucapan tersimpan</h2><span id="wish-total">{total} harapan tersimpan</span></div>
    {!databaseConfigured() && <p className="setup-note">Database belum terhubung. Koneksi Neon diperlukan untuk menyimpan ucapan bersama.</p>}
    {wishes.length ? <WishCards items={wishes}/> : <p className="empty-state">{total ? "Tidak ada ucapan pada halaman ini." : "Belum ada ucapan tersimpan."} <Link className="nav-link" href={total?"/wishes":"/wish/create"}>{total?"Kembali ke awal":"Tulis ucapan pertama"}</Link></p>}
    {pages > 1 && <nav className="pagination" aria-label="Halaman ucapan">
      {page > 1 && <Link className="secondary-link" href={page===2?"/wishes":"/wishes?page="+(page-1)}>Sebelumnya</Link>}
      <span>Halaman {page} dari {pages}</span>
      {page < pages && <Link className="secondary-link" href={"/wishes?page="+(page+1)}>Berikutnya</Link>}
    </nav>}
  </>;
}

export default async function WishesPage({searchParams}: {searchParams:Promise<{page?:string}>}) {
  const {page:rawPage} = await searchParams;
  const parsed = Number(rawPage ?? "1");
  const page = Number.isSafeInteger(parsed) && parsed > 0 && parsed <= 1_000_000 ? parsed : 1;
  return <section className="wish-page entry-animation">
    <div className="detail-top"><Link className="nav-link" href="/">Beranda</Link><Link className="primary-link" href="/wish/create">✧ Tulis harapan</Link></div>
    <h1 className="view-heading">Semua Harapan Kita</h1>
    <p className="wish-page-intro">Kumpulan cerita, ucapan, dan doa untuk tahun yang baru.</p>
    <Suspense key={page} fallback={<CardsSkeleton />}><AllWishes page={page} /></Suspense>
    <section className="related"><h2 className="section-heading">Inspirasi harapan</h2><WishCards items={inspirations}/></section>
  </section>;
}
