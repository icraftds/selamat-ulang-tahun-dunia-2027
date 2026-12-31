import { RouteLink as Link } from "@/components/RouteLink";
export default function NotFound() {
  return <section className="wish-page"><h1 className="view-heading">Ucapan belum ditemukan.</h1><p className="wish-page-intro">Mungkin link yang kamu buka sudah berbeda.</p><Link className="primary-link" href="/wishes">Semua harapan</Link></section>;
}
