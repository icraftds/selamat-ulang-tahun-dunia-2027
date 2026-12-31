import { RouteLink as Link } from "@/components/RouteLink";
import type { CSSProperties } from "react";
import type { WishCardData } from "@/lib/inspirations";

export function WishCards({items}: {items: WishCardData[]}) {
  return <ul className="wish-grid">{items.map((wish,index) =>
    <li className="wish-entry" key={wish.id} style={{"--card-index":Math.min(index,5)} as CSSProperties}>
      <Link className="card-link" href={"/wish/"+wish.id}>
        <div className="wish-recipient"><span className="wish-label">To</span><strong>{wish.to}</strong></div>
        <p>{wish.message}</p>
        <div className="wish-sender"><span className="wish-label">From</span><strong>{wish.from}</strong></div>
        <div className="card-footer"><span className="card-more">Baca selengkapnya</span>{wish.createdAt ? <time className="card-date" dateTime={wish.createdAt}>{new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"}).format(new Date(wish.createdAt))}</time> : <span className="example-label">Inspirasi</span>}</div>
      </Link>
    </li>)}</ul>;
}
