# MusicVerse (situs web)

Situs informasi MusicVerse: landing untuk mengunduh aplikasi Android native, Kebijakan Privasi (`/privacy`), dan Ketentuan Layanan (`/terms`).
React + Vite + TypeScript + Tailwind CSS. Tidak ada Capacitor, pemutar, atau kode APK di repo ini.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + build produksi (dist/)
```

## Struktur

```
src/
  site/      landing, layout, pengumuman
  legal/     isi Kebijakan Privasi dan Ketentuan Layanan
  config/    apk.ts (repo rilis, tombol unduh), site.ts (nama, email kontak)
```

## Env (opsional, lihat `.env.example`)
`VITE_GITHUB_REPO`, `VITE_CONTACT_EMAIL`, `VITE_DISTRIBUTION_PAUSED`.
Server (Vercel, tanpa awalan VITE_), untuk halaman tautan bagikan `/p/<kode>` (`api/p.mjs`):
- `SUPABASE_SHARE_URL`, `SUPABASE_SHARE_KEY`: tautan tanpa akun (kode `a...`).
- `FIREBASE_API_KEY` (wajib untuk kode `u...`), `FIREBASE_PROJECT_ID` (bawaan `musicverse-app`): tautan akun di Firestore.

## Tautan bagikan `/p/<kode>` + poster pratinjau
- `api/_share.mjs`: ambil data (Supabase untuk `a...`, Firestore untuk `u...`), dipakai bersama.
- `api/p.mjs`: halaman tautan (Node). Tag `og:image` menunjuk ke `/api/og?code=<kode>`.
- `api/og.mjs`: poster 1200x630 (edge, `@vercel/og`): sampul + judul + artis/jumlah lagu + merek. Muncul saat tautan ditempel
  di WhatsApp/Telegram/Discord. Uji: buka `/api/og?code=<kode asli>` di browser.
- `npm test`: tes tanpa jaringan untuk data + halaman (poster tidak ikut diuji).

## Tautan gabung Listen Together `/t/<kode>`
- `api/t.mjs`: halaman kecil tanpa basis data dan tanpa env: menampilkan kode room (6 karakter, tanpa i/l/o/0/1), tombol "Buka di MusicVerse"
  (`musicverse://t/<kode>`, di Chrome Android lewat `intent://`) dan cadangan unduh. Kode salah bentuk = 404. Rewrite `/t/:code` di `vercel.json`.
- `assetlinks.json` TIDAK berubah: App Links berlaku per host, jadi `/t/` ikut terverifikasi bersama `/p/` (intent-filter app memuat kedua jalur).
- Tautan hanya membuka lembar Dengar bareng di app dengan kode terisi; bergabung tetap ketukan pengguna.

## Letak di repo
Folder ini = `web/` di repo utama (app Android native ada di luarnya). Vercel: Settings > General > **Root Directory = `web`**.
Aturan Firestore untuk tautan akun ada di `../firestore.rules` (deploy: `firebase deploy --only firestore:rules`).

## Listen Together (web)

- `/together` menampilkan direktori room publik dari Cloudflare Worker.
- `/together/:code` menampilkan detail room publik yang masih aktif.
- `/t/:code` tetap memakai halaman undangan server-rendered yang sudah ada.
- Web hanya untuk discovery/detail/undangan; pemutaran dan kontrol musik tetap di Android.
- Atur `VITE_TOGETHER_API_URL` ke URL Worker. Default aplikasi mengarah ke Worker MusicVerse.
- Worker harus mengizinkan CORS untuk origin domain web pada endpoint `GET /v1/together/rooms`; tanpa CORS, browser akan memblokir fetch lintas origin.
- Room privat tidak disertakan dalam directory Worker dan tidak ditampilkan di web.
