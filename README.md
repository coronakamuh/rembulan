# Rembulan v1.10.0

Aplikasi katalog bunga dan catat penjualan. React, Vite, TypeScript, Tailwind, shadcn/ui, Supabase, zustand, sonner. Tema soft minimalis krem-emas, mobile-first.

## ATURAN AGEN (wajib, baca ini saja dulu)
1. Jangan mulai dari nol dan jangan menulis ulang pekerjaan agen lain. `docs/JEJAK.md` (arsip riwayat) dibaca hanya kalau perlu detail.
2. Rencana Migrasi (Tahap 1 sampai 6) sudah **selesai**. Kerjakan hanya yang diminta pemilik repo atau yang tertulis di "Sisa" pada Catatan Terakhir.
3. Sebelum mengedit berkas, ambil isi dan SHA **terbarunya** dari GitHub, lalu edit dengan SHA itu. Jangan menimpa dari salinan lama atau ingatan, dan jangan memakai `push_files` untuk berkas yang sudah ada tanpa membacanya dulu (ini pernah menimpa README agen lain). Jangan menyentuh berkas di luar yang dikerjakan.
4. Jangan ubah tampilan/tema atau tabel Supabase `rb_*` tanpa izin pemilik repo. Hal yang belum diputuskan (Kunci PIN) tanyakan dulu.
5. Commit langsung ke `main` (pemilik tidak pull manual). Pesan commit diawali nama agen, contoh `[Agen 5] Katalog: tambah pencarian`. Nama baru = "Agen N" berikutnya di `docs/JEJAK.md`.
6. Cek GitHub Actions commit terakhir. Kalau build gagal, perbaiki dulu.
7. Selesai atau terpaksa berhenti: perbarui Catatan Terakhir (maksimal 5 baris per agen) dan Riwayat Versi kalau versi naik (`package.json`, `APP_VERSION` di `src/lib/utils.ts`, judul README). Kalau berhenti di tengah, tulis "Sisa" (berkas mana yang sudah/belum). Catatan lama dipindah ke `docs/JEJAK.md`.

## Fitur
- Login (email dan kata sandi)
- Katalog bunga: foto, nama, harga, keterangan
- Catat penjualan (tunai/transfer); setelah Simpan muncul kartu "Baru tersimpan" dengan tombol Lihat nota
- Riwayat penjualan per tanggal; Laporan harian, 7 hari, bulanan
- Nota struk 7 cm (kepala nota, logo, ucapan, nomor nota), bisa dibagikan atau disimpan PNG
- Pengaturan (ikon roda gigi): kepala nota, logo, ucapan, tema, Cadangkan (JSON), Pulihkan dari cadangan, Ekspor Excel
- Skeleton memuat yang mengikuti bentuk tiap halaman

## Struktur `src/`
- `lib/`: `tipe`, `format` (rupiah, angka, tanggal WIB), `foto`, `rekap` (hitung laporan/riwayat), `supabase`, `ekspor` (nota PNG), `nota`, `tema`, `cadangan` (Cadangkan/Pulihkan/Excel), `xlsx`, `utils` (`cn`, versi, re-export format/foto)
- `store/` (zustand): `bunga`, `penjualan`, `pengaturan` (disimpan di `localStorage` perangkat). Semua akses Supabase lewat store, kecuali `lib/cadangan.ts` dan login (`App.tsx`, `LoginPage.tsx`).
- `pages/`: `LoginPage`, `KatalogPage`, `JualPage`, `RiwayatPage`, `LaporanPage`, `PengaturanPage` (`.tsx`, dimuat lazy oleh `App.tsx`)
- `components/`: `common` (termasuk `Memuat` dengan prop `bentuk`), `toast` (pembungkus `sonner`), `Nota`, `NotaDialog`, `ui/*`
- DB Supabase: `rb_admins`, `rb_bunga`, `rb_penjualan`, `rb_penjualan_item`; bucket foto `rembulan-foto`.
- Acuan skema: repo `coronakamuh/eatsago`.

## Riwayat Versi
- v1.10.0: skeleton per halaman, Lihat nota setelah Simpan, Pulihkan dari cadangan JSON (hanya menambah)
- v1.9.0: toast memakai `sonner`
- v1.8.0: Cadangkan (JSON) dan Ekspor Excel di Pengaturan (v1.7.0 tidak dirilis, ikut v1.8.0)
- v1.7.0: halaman Pengaturan, nomor nota
- v1.6.0: seluruh `src/` jadi TypeScript, halaman `*Page`
- v1.5.0: tipe data, `lib/*`, store zustand
- v1.4.0: kerangka TypeScript, zustand, sonner
- v1.3.0: tema soft minimalis, grafik laporan, lazy load
- v1.2.0: nota struk 7 cm; v1.1.0: tema skeuomorphism; v1.0.0: versi pertama

## Catatan Terakhir
- Rencana Migrasi skema ala Eatsago **selesai** (Tahap 1 sampai 6, ditutup 2026-12-03). Pemilik repo melaporkan build Actions tanpa error dan uji di HP sudah dilakukan.
- Titik rawan Pulihkan: kalau tabel punya kolom generated atau RLS melarang `INSERT` langsung, pemulihan gagal dengan pesan Supabase (tanpa data setengah masuk). Foto bunga tidak ikut cadangan.
- Sisa/ide (butuh izin pemilik repo karena menyentuh tampilan atau perilaku): pencarian di daftar bunga, mode gelap, tombol keluar dan versi ke menu profil, `store/auth.ts` (opsional). Belum diputuskan: Kunci PIN.
- 2026-12-03 Agen andin: README sempat tertimpa versi lama oleh agen ini (status tahap salah). Sudah dipulihkan sesuai kondisi sebenarnya dan dipadatkan; tidak ada kode yang berubah.
