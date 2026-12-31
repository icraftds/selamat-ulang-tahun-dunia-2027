import type { Metadata } from "next";
import { Suspense } from "react";
import { RouteLink as Link } from "@/components/RouteLink";
import { notFound } from "next/navigation";
import { findWish,listWishes } from "@/lib/db";
import { inspirations } from "@/lib/inspirations";
import { WishCards } from "@/components/WishCards";
import { CardsSkeleton } from "@/components/Skeleton";
import { DataLoadError } from "@/components/DataLoadError";
import { ShareLink } from "@/components/ShareLink";
import { AfterSave } from "@/components/AfterSave";

export const dynamic = "force-dynamic";

type Props = {params:Promise<{id:string}>;searchParams:Promise<{saved?:string}>};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const wish = inspirations.find((item) => item.id === id) ?? (await findWish(id));
  if (!wish) return { title: "Ucapan belum ditemukan" };
  const excerpt = wish.message.slice(0, 140).replace(/\s+/g, " ").trim();
  const title = `Untuk ${wish.to} dari ${wish.from}`;
  return {
    title,
    description: excerpt,
    openGraph: {
      title: `${title} · Hardoki`,
      description: excerpt,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · Hardoki`,
      description: excerpt,
    },
  };
}

async function RelatedWishes({id}: {id:string}) {
  try {
    const related = [...await listWishes(3,0,id),...inspirations].filter(item=>item.id!==id).slice(0,3);
    return <WishCards items={related} />;
  } catch {
    return <DataLoadError message="Harapan lainnya belum dapat dimuat." />;
  }
}

export default async function WishDetail({params,searchParams}:Props) {
  const [{id},{saved}] = await Promise.all([params,searchParams]);
  const wish = inspirations.find(item=>item.id===id) ?? await findWish(id);
  if (!wish) notFound();
  return <section className="wish-page detail-page entry-animation">
    <div className="detail-top"><Link className="nav-link" href="/wishes">Semua harapan</Link><Link className="secondary-link" href="/wish/create">✧ Tulis ucapan baru</Link></div>
    <AfterSave saved={saved==="1"} />
    <article className="letter">
      <div className="letter-meta"><span>{wish.createdAt?"Surat untuk masa depan":"Inspirasi harapan"}</span>{wish.createdAt && <time dateTime={wish.createdAt}>{new Intl.DateTimeFormat("id-ID",{dateStyle:"long",timeZone:"Asia/Jakarta"}).format(new Date(wish.createdAt))}</time>}</div>
      <span className="wish-label">To</span><h1 className="view-heading">{wish.to}</h1>
      <span className="wish-label">Message</span><div className="letter-message">{wish.message}</div>
      {wish.goals.length>0 && <section className="letter-goals"><h2>Daftar Harapan</h2><ul id="detail-goals">{wish.goals.map((goal,i)=><li key={i}>{goal}</li>)}</ul></section>}
      <div className="letter-signature"><span className="wish-label">From</span><strong>{wish.from}</strong></div>
    </article>
    <ShareLink />
    <section className="related"><h2 className="section-heading">Harapan lainnya</h2><Suspense fallback={<CardsSkeleton count={3}/>}><RelatedWishes id={id}/></Suspense></section>
  </section>;
}
