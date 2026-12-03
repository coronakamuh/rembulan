# Rembulan v1.12.0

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
- **Jual = halaman utama.** Catat pesanan bouquet bebas (tidak harus dari katalog), satu bouquet per layar: nama, harga satuan, catatan maks 200 karakter, dan jumlah dengan tombol + / -. "Masukkan ke pesanan" menyimpan bouquet itu ke daftar (tampil sebagai chip yang bisa diketuk untuk diubah atau dihapus). Tombol Lanjut membuka sheet bayar: nama pembeli (opsional), No. HP (opsional), ringkasan, metode tunai/transfer. Setelah Simpan muncul kartu "Baru tersimpan" dengan tombol Lihat nota
- Katalog bunga: foto, nama, harga, keterangan
- Riwayat penjualan per tanggal (menampilkan No. HP dan catatan); Laporan harian, 7 hari, bulanan
- Nota struk 7 cm (kepala nota, logo, ucapan, nomor nota), bisa dibagikan atau disimpan PNG
- Pengaturan (ikon roda gigi): kepala nota, logo, ucapan, tema, Cadangkan (JSON), Pulihkan dari cadangan, Ekspor Excel. Logo yang diatur di sini juga tampil di kepala aplikasi (kalau kosong, ikon bulan)
- Skeleton memuat yang mengikuti bentuk tiap halaman

## Struktur `src/`
- `lib/`: `tipe`, `format` (rupiah, angka, tanggal WIB), `foto`, `rekap` (hitung laporan/riwayat), `supabase`, `ekspor` (nota PNG), `nota`, `tema`, `cadangan` (Cadangkan/Pulihkan/Excel), `xlsx`, `utils` (`cn`, versi, re-export format/foto)
- `store/` (zustand): `bunga`, `penjualan`, `pengaturan` (disimpan di `localStorage` perangkat). Semua akses Supabase lewat store, kecuali `lib/cadangan.ts` dan login (`App.tsx`, `LoginPage.tsx`).
- `pages/`: `LoginPage`, `KatalogPage`, `JualPage`, `RiwayatPage`, `LaporanPage`, `PengaturanPage` (`.tsx`, dimuat lazy oleh `App.tsx`)
- `components/`: `common` (termasuk `Memuat` dengan prop `bentuk`), `toast` (pembungkus `sonner`), `Nota`, `NotaDialog`, `ui/*`
- `supabase/pesanan.sql`: SQL untuk v1.11.0 dan v1.12.0 (dijalankan manual di Supabase SQL Editor; aman diulang)
- DB Supabase: `rb_admins`, `rb_bunga`, `rb_penjualan`, `rb_penjualan_item`; bucket foto `rembulan-foto`.
- Acuan skema: repo `coronakamuh/eatsago`.

## Riwayat Versi
- v1.12.0: Jual satu bouquet per layar, jumlah per bouquet (+/-), nama pembeli dan No. HP pindah ke sheet bayar
- v1.11.0: Jual jadi halaman utama, pesanan bouquet bebas (banyak bouquet per pembeli, No. HP, catatan), logo kepala dari Pengaturan, tagline dihapus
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
- **v1.12.0 butuh SQL ulang**: jalankan lagi `supabase/pesanan.sql` di Supabase SQL Editor (aman diulang). Yang berubah hanya fungsi `rb_simpan_pesanan`: sekarang menyimpan `jumlah` per bouquet dan subtotal = harga x jumlah. Sebelum itu, jumlah di atas 1 tersimpan sebagai 1 dan total salah. (Diperiksa Agen 2 pada 2026-12-03: fungsi di database sudah versi baru, jadi SQL-nya sudah dijalankan.)
- Penjualan lama tetap tampil. Fungsi lama `rb_simpan_penjualan` tidak dipakai lagi (tidak dihapus). Nota belum menampilkan catatan dan No. HP; Riwayat sudah. Halaman Katalog masih ada tapi tidak dipakai Jual.
- Titik rawan Pulihkan: kalau tabel punya kolom generated atau RLS melarang `INSERT` langsung, pemulihan gagal dengan pesan Supabase. Foto bunga tidak ikut cadangan. (Diperiksa Agen 2: tidak ada kolom generated dan tidak ada trigger di tabel `rb_*`, dan policy `ALL` untuk admin mengizinkan INSERT langsung.)
- Sisa/ide (butuh izin pemilik repo): pencarian di daftar bunga, mode gelap, tombol keluar dan versi ke menu profil, logo di LoginPage, `store/auth.ts`. Belum diputuskan: Kunci PIN.
- 2026-12-03 Agen 2: cadangan mengambil bunga dengan `select *` (kolom `aktif` dan `created_at` ikut tercadangkan dan terpulihkan; berkas cadangan lama tetap bisa dipulihkan). Hanya `src/lib/cadangan.ts`, versi tidak naik. Build belum diuji dari sini.
- 2026-12-03 Agen 4: v1.12.0 (JualPage ditulis ulang: satu bouquet per layar, jumlah +/-, pembeli dan No. HP di sheet bayar; `InputBouquet.jumlah`; SQL menyimpan jumlah). Gambaran desain disetujui pemilik. Build belum diuji dari sini; cek GitHub Actions.
- 2026-12-03 Agen andin: v1.11.0 (Jual utama, pesanan bouquet bebas, logo kepala).
