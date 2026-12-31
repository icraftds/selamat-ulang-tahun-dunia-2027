export default function Loading() {
  return <div className="form-page" aria-busy="true" aria-label="Memuat form ucapan"><section className="wishes">
    <div className="skeleton skeleton-title" /><div className="skeleton skeleton-line skeleton-short" />
    <div className="form-names"><div className="skeleton" style={{height:52}}/><div className="skeleton" style={{height:52}}/></div>
    <div className="skeleton skeleton-line skeleton-short"/><div className="skeleton" style={{height:220}}/>
    <div className="skeleton skeleton-line"/><div className="skeleton" style={{height:52}}/>
  </section></div>;
}
