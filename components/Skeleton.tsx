export function CardsSkeleton({count = 6}: {count?: number}) {
  return <ul className="wish-grid" aria-label="Memuat ucapan" aria-busy="true">
    {Array.from({length:count},(_,i)=><li className="wish-entry skeleton-card" key={i}>
      <div className="skeleton skeleton-label" /><div className="skeleton skeleton-line skeleton-short" />
      <div className="skeleton skeleton-line" /><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line skeleton-short" />
      <div className="skeleton skeleton-line skeleton-short" />
    </li>)}
  </ul>;
}

export function DetailSkeleton() {
  return <div className="wish-page detail-page" aria-busy="true" aria-label="Memuat detail ucapan">
    <div className="letter skeleton-detail">
      <div className="skeleton skeleton-label" /><div className="skeleton skeleton-title" />
      {Array.from({length:8},(_,i)=><div key={i} className={"skeleton skeleton-line "+(i%3===0?"skeleton-short":"")} />)}
    </div>
  </div>;
}
