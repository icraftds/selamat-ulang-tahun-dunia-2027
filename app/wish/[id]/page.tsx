import Link from "next/link";
import { notFound } from "next/navigation";
import { findWish,listWishes } from "@/lib/db";
import { inspirations } from "@/lib/inspirations";
import { WishCards } from "@/components/WishCards";
import { ShareLink } from "@/components/ShareLink";
import { AfterSave } from "@/components/AfterSave";

export const dynamic = "force-dynamic";

type Props = {params:Promise<{id:string}>;searchParams:Promise<{saved?:string}>};

export default async function WishDetail({params,searchParams}:Props) {
  const {id} = await params;
  const {saved} = await searchParams;
  const wish = inspirations.find(item=>item.id===id) ?? await findWish(id);
  if (!wish) notFound();
  const related = [...await listWishes(),...inspirations].filter(item=>item.id!==id).slice(0,3);
  return <section className="wish-page detail-page entry-animation">
    <div className="detail-top"><Link className="nav-link" href="/wishes">Semua harapan</Link><Link className="secondary-link" href="/wish/create">✧ Tulis ucapan baru</Link></div>
    <AfterSave saved={saved==="1"} />
    <article className="letter">
      <div className="letter-meta"><span>{wish.createdAt?"Surat untuk masa depan":"Inspirasi harapan"}</span>{wish.createdAt && <time dateTime={wish.createdAt.toISOString()}>{new Intl.DateTimeFormat("id-ID",{dateStyle:"long",timeZone:"Asia/Jakarta"}).format(wish.createdAt)}</time>}</div>
      <span className="wish-label">To</span><h1 className="view-heading">{wish.to}</h1>
      <span className="wish-label">Message</span><div className="letter-message">{wish.message}</div>
      {wish.goals.length>0 && <section className="letter-goals"><h2>Daftar Harapan</h2><ul id="detail-goals">{wish.goals.map((goal,i)=><li key={i}>{goal}</li>)}</ul></section>}
      <div className="letter-signature"><span className="wish-label">From</span><strong>{wish.from}</strong></div>
    </article>
    <ShareLink />
    {!!related.length && <section className="related"><h2 className="section-heading">Harapan lainnya</h2><WishCards items={related}/></section>}
  </section>;
}
