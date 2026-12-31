"use client";
export default function ErrorPage({reset}:{reset:()=>void}) {
  return <section className="wish-page"><h1 className="view-heading">Langit sedang beristirahat.</h1><p className="wish-page-intro">Halaman belum dapat dimuat. Coba lagi sebentar.</p><button onClick={reset}>Coba lagi</button></section>;
}
