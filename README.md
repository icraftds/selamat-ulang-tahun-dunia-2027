# Hello, World — Buku Kenangan Tahun Baru

Aplikasi Next.js App Router dengan Neon PostgreSQL, Drizzle ORM, dan Vercel Functions. Tampilan lama ada di `dist/index.html` sebagai referensi lokal, sedangkan versi Next.js menggunakan database bersama.

## Menjalankan lokal

1. Jalankan `npm install`.
2. Buat database Neon, salin `.env.example` ke `.env.local`, lalu isi `DATABASE_URL` dengan connection string Neon.
3. Jalankan `npm run db:migrate` untuk membuat tabel.
4. Jalankan `npm run dev` dan buka alamat yang ditampilkan Next.js.

## Deploy di Vercel

Impor repositori sebagai project Next.js. Hubungkan Neon melalui Vercel Marketplace atau atur `DATABASE_URL` pada project. Terapkan migration ke database tujuan sebelum menerima ucapan. Vercel menggunakan `npm run build`.

## Musik

Kontrol musik memutar file `public/audio/new-year.wav` secara loop sesudah interaksi pengguna. Masukkan file instrumental asli yang sudah disiapkan pada path tersebut. Browser memerlukan interaksi pengguna sebelum pemutaran audio.

## Penyimpanan

Ucapan disimpan di Neon dan bisa dibuka dari perangkat lain melalui URL detail. Ucapan lama yang dibuat versi HTML masih tersimpan dalam localStorage browser tersebut.
