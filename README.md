# Rembulan v1.13.0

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
- **Jual = halaman utama.** Catat pesanan bouquet bebas, satu bouquet per layar: nama, harga satuan, catatan maks 200 karakter, dan jumlah dengan tombol + / -. "Masukkan ke pesanan" menyimpan bouquet itu ke daftar (tampil sebagai chip yang bisa diketuk untuk diubah atau dihapus). Nama pembeli (opsional), No. HP (opsional), dan metode tunai/transfer ada langsung di halaman. Bar total dan tombol Simpan menempel di bawah (disembunyikan saat keyboard terbuka). Pesanan yang sedang dicatat tersimpan di perangkat, jadi tidak hilang saat pindah tab; tombol Kosongkan menghapusnya. Setelah Simpan muncul kartu "Baru tersimpan" dengan tombol Lihat nota
- Katalog bunga: foto, nama, harga, keterangan, pencarian. Tombol **Jual** di tiap bunga memasukkannya ke pesanan (jumlah 1, naik satu kalau sudah ada) lalu pindah ke Jual
- Riwayat penjualan per tanggal (menampilkan No. HP dan catatan); Laporan harian, 7 hari, bulanan
- Nota struk 7 cm (kepala nota, logo, ucapan, nomor nota), bisa dibagikan atau disimpan PNG
- Pengaturan (ikon roda gigi): kepala nota, logo, ucapan, tema, Cadangkan (JSON), Pulihkan dari cadangan, Ekspor Excel. Logo yang diatur di sini juga tampil di kepala aplikasi (kalau kosong, ikon bulan)
- Skeleton memuat yang mengikuti bentuk tiap halaman
- APK Android (WebView "Catatan Rembulan"): lihat `android/README.md`

## Struktur `src/`
- `lib/`: `tipe`, `format` (rupiah, angka, `hurufAwalKata`, tanggal WIB), `foto`, `rekap` (hitung laporan/riwayat), `supabase`, `ekspor` (nota PNG), `nota`, `tema`, `cadangan` (Cadangkan/Pulihkan/Excel), `xlsx`, `keyboard` (`useKeyboardTerbuka`), `utils` (`cn`, versi, re-export format/foto)
- `store/` (zustand): `bunga`, `penjualan`, `pengaturan` dan `pesanan` (pesanan Jual yang sedang dicatat), keduanya disimpan di `localStorage` perangkat. Semua akses Supabase lewat store, kecuali `lib/cadangan.ts` dan login (`App.tsx`, `LoginPage.tsx`).
- `pages/`: `LoginPage`, `KatalogPage`, `JualPage`, `RiwayatPage`, `LaporanPage`, `PengaturanPage` (`.tsx`, dimuat lazy oleh `App.tsx`)
- `components/`: `common` (termasuk `Memuat` dengan prop `bentuk`), `toast` (pembungkus `sonner`), `Nota`, `NotaDialog`, `ui/*`
- `android/`: cangkang WebView untuk APK (bukan bagian build web)
- `supabase/pesanan.sql`: SQL untuk v1.11.0 dan v1.12.0 (dijalankan manual di Supabase SQL Editor; aman diulang)
- DB Supabase: `rb_admins`, `rb_bunga`, `rb_penjualan`, `rb_penjualan_item`; bucket foto `rembulan-foto`.
- Acuan skema: repo `coronakamuh/eatsago`.

## Riwayat Versi
- v1.13.0: pesanan Jual tersimpan di store (tidak hilang saat pindah tab), tombol Jual di Katalog, bar total dan menu bawah disembunyikan saat keyboard terbuka, tombol Kosongkan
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
- Penjualan lama tetap tampil. Fungsi lama `rb_simpan_penjualan` tidak dipakai lagi (tidak dihapus). Nota belum menampilkan catatan dan No. HP; Riwayat sudah.
- Titik rawan Pulihkan: kalau tabel punya kolom generated atau RLS melarang `INSERT` langsung, pemulihan gagal dengan pesan Supabase. Foto bunga tidak ikut cadangan. (Diperiksa Agen 2: tidak ada kolom generated dan tidak ada trigger di tabel `rb_*`, dan policy `ALL` untuk admin mengizinkan INSERT langsung.)
- Sisa/ide (butuh izin pemilik repo): bouquet terakhir sebagai tombol cepat di Jual, tombol kirim nota lewat WhatsApp (No. HP sudah dicatat), pesan salah di bawah kolom isian, pencarian dan ubah di Riwayat, mode gelap, tombol keluar dan versi ke menu profil, logo di LoginPage, `store/auth.ts`. Belum diputuskan: Kunci PIN.
- 2026-12-03 Agen Claude: v1.13.0 (revisi UX prioritas tinggi). Baru `store/pesanan.ts` dan `lib/keyboard.ts`; diubah `JualPage`, `KatalogPage`, `App.tsx`. Pesanan Jual memakai persist `localStorage` kunci `rembulan-pesanan`. Hook keyboard: dianggap terbuka kalau ada kolom isian fokus dan tinggi layar menyusut di bawah 80% tinggi terbesar; belum diuji di HP, jadi cek bar total dan menu bawah muncul kembali setelah keyboard ditutup. Build belum diuji dari sini.
- 2026-12-03 Agen Claude: folder `android/` (WebView "Catatan Rembulan", ikon dari `logo.png`, URL di `android/app/src/main/res/values/strings.xml`). Sisa: workflow `.github/workflows/android-apk.yml` belum ada di repo (konektor tidak punya izin `workflow`); salinannya diberikan ke pemilik untuk ditempel manual. Tanpa berkas itu APK belum bisa dibangun.
- 2026-12-04 Agen Gungsuju: workflow `.github/workflows/android-apk.yml` ditambahkan (build otomatis saat `android/`, `logo.png`, atau workflow berubah; APK terbit di Releases `apk-terbaru`). Tanda tangan memakai kunci tetap dari 2 rahasia repo: `ANDROID_KEYSTORE_BASE64` dan `ANDROID_KEYSTORE_PASSWORD` (alias `rembulan`). Sebelum rahasia diisi, build memakai kunci debug. Rahasia sudah diisi pemilik (2026-12-04); build bertanda tangan tetap dipicu lewat push ke `android/`.
- 2026-12-04 Agen 2: workflow APK juga mengunggah APK sebagai artifact `CatatanRembulan-apk` (zip dari halaman run di tab Actions); kalau build dengan kunci tetap gagal, otomatis diulang dengan kunci debug; langkah Releases tidak lagi menggagalkan run. Run #5 gagal di langkah `android-actions/setup-android@v3` (unduh lisensi SDK), jadi langkah itu dibuang dan diganti SDK bawaan runner ubuntu-latest. Hasil run berikutnya perlu dicek.
- 2026-12-04 Agen 2: huruf besar di depan tiap kata (`hurufAwalKata` di `lib/format.ts`) untuk Nama bunga (`KatalogPage`), Nama bouquet dan Nama pembeli (`JualPage`), diterapkan saat mengetik dan saat simpan. Data lama tidak diubah. Belum diuji di HP.
