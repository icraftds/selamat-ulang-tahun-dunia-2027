import type { Metadata } from "next";
import { RouteLink as Link } from "@/components/RouteLink";
import { WishForm } from "@/components/WishForm";

export const metadata:Metadata = {title:"Tulis harapan"};

export default function CreateWishPage() {
  return <div className="form-page entry-animation"><section className="wishes" aria-labelledby="wish-title">
    <div className="detail-top"><Link className="nav-link" href="/">Beranda</Link><Link className="nav-link" href="/wishes">Semua harapan</Link></div>
    <h1 className="view-heading" id="wish-title">Sebuah surat untuk masa depan.</h1>
    <p className="wishes-intro">Simpan cerita, doa, dan hal-hal yang kamu harapkan tahun ini. Suatu hari, kamu bisa kembali membacanya.</p>
    <WishForm />
  </section></div>;
}
