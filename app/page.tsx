import { RouteLink as Link } from "@/components/RouteLink";
import { Suspense } from "react";
import { DateLabel } from "@/components/DateLabel";
import { WishCards } from "@/components/WishCards";
import { WishFeed } from "@/components/WishFeed";
import { DataLoadError } from "@/components/DataLoadError";
import { CardsSkeleton } from "@/components/Skeleton";
import { countWishes, listWishes, WISH_PAGE_SIZE } from "@/lib/db";
import { inspirations } from "@/lib/inspirations";

export const dynamic = "force-dynamic";

async function RecentWishes() {
  try {
    const [wishes, total] = await Promise.all([listWishes(WISH_PAGE_SIZE, 0), countWishes()]);
    if (total === 0) {
      return <WishCards items={inspirations.slice(0, 6)} />;
    }
    return <WishFeed initialItems={wishes} total={total} initialPage={1} pageSize={WISH_PAGE_SIZE} />;
  } catch {
    return <><DataLoadError message="Ucapan terbaru belum dapat dimuat." /><WishCards items={inspirations} /></>;
  }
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
        <div className="hero-links"><Link className="primary-link" href="/wish/create">✧ Tulis harapanmu</Link><Link className="secondary-link" href="/wishes">Semua harapan kita</Link></div>
      </div>
    </section>
    <section className="wish-wall" aria-labelledby="wall-title">
      <div className="wall-heading"><div><h2 id="wall-title">Dinding Harapan</h2><p>Setiap harapan adalah cahaya kecil di langit malam.</p></div><Link className="nav-link" href="/wishes">Lihat semua harapan</Link></div>
      <Suspense fallback={<CardsSkeleton />}><RecentWishes /></Suspense>
    </section>
  </>;
}
