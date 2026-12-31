import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Nav } from "@/components/Nav";
import { Music } from "@/components/Music";
import { LegacyStorageCleanup } from "@/components/LegacyStorageCleanup";
import { Fireworks } from "@/components/Fireworks";
import "./globals.css";

export const metadata: Metadata = {
  title: {default:"Hardoki — Harapan & Doa Kita",template:"%s · Hardoki — Harapan & Doa Kita"},
  description:"Simpan cerita, harapan, dan doa untuk bab baru. Nyalakan langit, kirim ucapan, dan baca kembali di kemudian hari.",
  openGraph: {
    title: "Hardoki — Harapan & Doa Kita",
    description: "Simpan cerita, harapan, dan doa untuk bab baru. Nyalakan langit malam dan baca kembali di kemudian hari.",
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hardoki — Harapan & Doa Kita",
    description: "Simpan cerita, harapan, dan doa untuk bab baru.",
  },
};

export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  const initial = new Date().toISOString();
  const audioCandidates = ["/audio/new-year.mp3", "/audio/new-year.m4a", "/audio/new-year.wav"];
  const audioSrc = audioCandidates.find((src) => existsSync(join(process.cwd(), "public", src.slice(1)))) ?? null;
  return <html lang="id"><body>
    <LegacyStorageCleanup />
    <Fireworks />
    <div className="page">
      <Nav initial={initial} />
      <main>{children}</main>
      <footer>
        <span>Bab baru, harapan baru.</span>
        <span className="footer-line" />
        <a
          className="footer-brand"
          href="https://icraftds.id"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Kunjungi icraftds.id"
        >
          <img src="/images/icraft-logo.png" alt="iCraft" width={110} height={36} />
        </a>
        <span className="footer-line" />
        <span>Ditulis untuk masa depan ✧</span>
      </footer>
    </div>
    <Music src={audioSrc} />
    <Analytics />
  </body></html>;
}
