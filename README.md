# Rembulan v1.5.0

Aplikasi katalog bunga dan catat penjualan. React, Vite, Tailwind, shadcn/ui, Supabase, zustand. Tema soft minimalis krem-emas, mobile-first.

## ATURAN AGEN (wajib, baca ini saja dulu)
1. Jangan mulai dari nol dan jangan menulis ulang pekerjaan agen lain. `docs/JEJAK.md` (arsip riwayat) dibaca hanya kalau perlu detail.
2. Kerjakan tahap pertama yang belum `[x]` di Status Migrasi. Kalau ada "Sisa" di Catatan Terakhir, selesaikan itu dulu.
3. Sebelum mengedit berkas, ambil isi dan SHA terbarunya dari GitHub. Jangan menimpa dari ingatan, jangan menyentuh berkas di luar tahap yang dikerjakan.
4. Jangan ubah tampilan/tema atau tabel Supabase `rb_*` tanpa izin pemilik repo. Hal yang belum diputuskan (Kunci PIN) tanyakan dulu.
5. Ubah `.js/.jsx` jadi `.ts/.tsx`: hapus berkas lama di commit yang sama (Vite memilih `.js` sebelum `.ts`).
6. Commit langsung ke `main` (pemilik tidak pull manual). Pesan commit diawali nama agen, contoh `[Agen 3] Tahap 3: ...`. Nama baru = "Agen N" berikutnya.
7. Cek GitHub Actions commit terakhir. Kalau build gagal, perbaiki dulu.
8. Selesai atau terpaksa berhenti: perbarui Status Migrasi dan Catatan Terakhir. Tahap hanya dicentang kalau benar-benar selesai; kalau berhenti di tengah tulis "Sisa" (berkas mana yang sudah/belum). Versi dinaikkan hanya saat tahap selesai: `package.json`, `APP_VERSION` di `src/lib/utils.ts`, judul README.
9. Jaga README tetap pendek: catatan maksimal 5 baris per agen. Catatan lama dipindah ke `docs/JEJAK.md`.

## Struktur `src/`
- `lib/`: `tipe.ts`, `format.ts`, `foto.ts`, `rekap.ts`, `supabase.ts`, `utils.ts` (re-export format/foto), `ekspor.js`
- `store/` (zustand, semua akses Supabase): `bunga.ts`, `penjualan.ts`
- `pages/`: Katalog, Jual, Riwayat, Laporan, Login (`.jsx`)
- `components/`: `common`, `toast`, `Nota`, `NotaDialog`, `ui/*` (`.jsx`)
- DB Supabase: `rb_admins`, `rb_bunga`, `rb_penjualan`, `rb_penjualan_item`; bucket foto `rembulan-foto`.
- Acuan skema: repo `coronakamuh/eatsago`.

## Status Migrasi (skema ala Eatsago = struktur kode, bukan tampilan)
- [x] 1 Kerangka (v1.4.0)
- [x] 2 Tipe dan store zustand (v1.5.0)
- [ ] 3 TypeScript (v1.6.0): komponen, halaman, `App`, `main` jadi `.tsx`; halaman diganti nama `*Page` (mis. `KatalogPage.tsx`); `vite.config.ts`; `ekspor.ts`; beri tipe pada props/state; login boleh dipindah ke `store/auth.ts`. Cicil per beberapa berkas.
- [ ] 4 Pengaturan (v1.7.0): `store/pengaturan.ts`, `tema.ts`, `nota.ts`, halaman Pengaturan: kepala nota (nama usaha, alamat, ucapan, logo) dan pilihan tema
- [ ] 5 Cadangkan JSON dan Ekspor Excel (v1.8.0): `cadangan.ts`, `xlsx.ts`, acuan `eatsago/src/lib`
- [ ] 6 Penutup (v1.9.0): `sonner` menggantikan `components/toast`, uji build penuh dan uji di HP

**Progres Tahap 3** (diisi agen):
- Selesai: belum ada
- Belum: semua

## Catatan Terakhir
- Build belum pernah diuji (tidak ada npm di agen sebelumnya). Titik rawan: `utils.ts` memakai `type ClassValue` dari `clsx`.
- `App.jsx` dan `Login.jsx` masih memanggil Supabase langsung.
- Belum ada di aplikasi: mode gelap, logo/nomor/ucapan di nota. Status PR #1 `ui-modern-flat` tidak jelas (agennya belum menulis nama).
- 2026-12-02 Agen andin: Tahap 1 dan 2 selesai; README dipadatkan, riwayat lengkap dipindah ke `docs/JEJAK.md`.
