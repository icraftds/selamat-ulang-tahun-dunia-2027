import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Nav } from "@/components/Nav";
import { Music } from "@/components/Music";
import { LegacyStorageCleanup } from "@/components/LegacyStorageCleanup";
import { Fireworks } from "@/components/Fireworks";
import "./globals.css";

export const metadata: Metadata = {
  title: {default:"Selamat ulang tahun, Dunia!",template:"%s · Hardoki — Harapan & Doa Kita"},
  description:"Simpan cerita dan harapan tahun baru. Nyalakan langit, kirim ucapan, dan baca kembali di kemudian hari.",
};

export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  const initial = new Date().toISOString();
  return <html lang="id"><body>
    <LegacyStorageCleanup />
    <Fireworks />
    <div className="page">
      <Nav initial={initial} />
      <main>{children}</main>
      <footer><span>Bab baru, harapan baru.</span><span className="footer-line" /><span>Ditulis untuk masa depan ✧</span></footer>
    </div>
    <Music available={existsSync(join(process.cwd(),"public/audio/new-year.wav"))} />
  </body></html>;
}
