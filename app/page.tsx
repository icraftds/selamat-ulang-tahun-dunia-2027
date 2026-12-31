import Link from "next/link";
import { Suspense } from "react";
import { DateLabel } from "@/components/DateLabel";
import { Celebrate } from "@/components/Celebrate";
import { WishCards } from "@/components/WishCards";
import { CardsSkeleton } from "@/components/Skeleton";
import { listWishes } from "@/lib/db";
import { inspirations } from "@/lib/inspirations";

export const dynamic = "force-dynamic";

async function RecentWishes() {
  const wishes = await listWishes();
  return <WishCards items={[...wishes,...inspirations].slice(0,6)} />;
}

export default function Home() {
  const now = new Date().toISOString();
  return <>
    <section className="hero">
      <div className="eyebrow">Selamat Tahun Baru</div>
      <div className="year"><DateLabel initial={now} yearOnly /></div>
      <h1>Selamat ulang tahun, <em>Dunia!</em></h1>
      <p className="message">Untuk semua mimpi yang belum terwujud, cerita yang belum ditulis, dan hari-hari indah yang menanti kita.</p>
      <div className="action">
        <Celebrate />
        <p className="hint">Klik atau sentuh langit untuk menyalakan kembang api.</p>
        <div className="hero-links"><Link className="primary-link" href="/wish/create">✧ Tulis harapanmu</Link><Link className="secondary-link" href="/wishes">Semua harapan kita</Link></div>
      </div>
    </section>
    <section className="wish-wall" aria-labelledby="wall-title">
      <div className="wall-heading"><div><h2 id="wall-title">Dinding Harapan</h2><p>Setiap harapan adalah cahaya kecil di langit malam.</p></div><Link className="nav-link" href="/wishes">Lihat semua harapan</Link></div>
      <Suspense fallback={<CardsSkeleton />}><RecentWishes /></Suspense>
    </section>
  </>;
}
