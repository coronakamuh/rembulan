# Rembulan v1.19.2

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
- **Jual = halaman utama.** Catat pesanan bouquet bebas, satu bouquet per layar: nama, harga satuan, catatan maks 200 karakter, dan jumlah dengan tombol + / -. Form bouquet dibungkus satu kartu (dengan label "Belum dimasukkan" selama ada isian). "Masukkan ke pesanan" menyimpan bouquet itu ke daftar "Dalam pesanan" di bawah form (daftar ke bawah, satu baris per bouquet dengan subtotalnya; ketuk baris untuk mengubah atau menghapus). Nama pembeli (opsional), No. HP (opsional), **status bayar** (Belum lunas = bawaan, DP, Lunas) dan metode tunai/transfer ada langsung di halaman. DP meminta nominal (lebih dari 0 dan kurang dari total); metode bayar muncul untuk DP dan Lunas. Bar total dan tombol Simpan menempel di bawah (disembunyikan saat keyboard terbuka). Pesanan yang sedang dicatat tersimpan di perangkat, jadi tidak hilang saat pindah tab; tombol Kosongkan menghapusnya. Setelah Simpan, bouquet yang namanya belum ada di Katalog otomatis ditambahkan ke Katalog (tanpa foto, harga dari pesanan; nama dicocokkan tanpa peduli huruf besar/kecil, bunga yang sudah ada tidak diubah), lalu muncul kartu "Baru tersimpan" dengan tombol Lihat nota
- Katalog bunga: foto, nama, harga, keterangan, pencarian. Tombol **Jual** di tiap bunga memasukkannya ke pesanan (jumlah 1, naik satu kalau sudah ada) lalu pindah ke Jual
- Riwayat penjualan per tanggal (kartu tertutup menampilkan label berwarna Belum lunas atau DP di sebelah nama; kartu terbuka menampilkan No. HP yang bisa diketuk untuk membuka WhatsApp, catatan, dan status bayar; penjualan belum lunas/DP punya tombol **Lunasi** dengan pilihan Tunai/Transfer). Tombol **Ubah** membuka lembar untuk mengubah nama pembeli, No. HP, bouquet (tambah, hapus, ganti nama, harga, jumlah, catatan), status bayar, DP dan metode; nomor nota, tanggal, dan jam tidak berubah, dan Riwayat menampilkan "Terakhir diubah". Laporan harian, 7 hari, bulanan (Tunai/Transfer = uang yang sudah diterima, "Belum dibayar" tampil kalau ada sisa; tanpa persentase omzet per bunga)
- Nota struk 7 cm (kepala nota, logo, ucapan, nomor nota, status LUNAS atau BELUM LUNAS dengan DP dan sisa), bisa dibagikan atau disimpan PNG
- Pengaturan (ikon roda gigi): kepala nota, logo, ucapan, tema, Cadangkan (JSON), Pulihkan dari cadangan, Ekspor Excel (lembar Nota memuat Dibayar dan Status). Logo yang diatur di sini juga tampil di kepala aplikasi (kalau kosong, ikon bulan)
- Skeleton memuat yang mengikuti bentuk tiap halaman
- APK Android (WebView "Catatan Rembulan"): lihat `android/README.md`

## Struktur `src/`
- `lib/`: `tipe`, `format` (rupiah, angka, `hurufAwalKata`, tanggal WIB), `foto`, `rekap` (hitung laporan/riwayat), `bayar` (jumlah dibayar, sisa, status; `dibayar` kosong = lunas), `supabase`, `ekspor` (nota PNG), `nota`, `tema`, `cadangan` (Cadangkan/Pulihkan/Excel), `xlsx`, `keyboard` (`useKeyboardTerbuka`), `utils` (`cn`, versi, re-export format/foto)
- `store/` (zustand): `bunga`, `penjualan`, `pengaturan` dan `pesanan` (pesanan Jual yang sedang dicatat), keduanya disimpan di `localStorage` perangkat. Semua akses Supabase lewat store, kecuali `lib/cadangan.ts` dan login (`App.tsx`, `LoginPage.tsx`).
- `pages/`: `LoginPage`, `KatalogPage`, `JualPage`, `RiwayatPage`, `LaporanPage`, `PengaturanPage` (`.tsx`, dimuat lazy oleh `App.tsx`)
- `components/`: `common` (termasuk `Memuat` dengan prop `bentuk`), `toast` (pembungkus `sonner`), `Nota`, `NotaDialog`, `UbahNotaDialog`, `ui/*`
- `android/`: cangkang WebView untuk APK (bukan bagian build web)
- `supabase/`: `pesanan.sql` (v1.11.0 dan v1.12.0), `pembayaran.sql` (v1.14.0), `ubah-nota.sql` (v1.15.0). Dijalankan manual di Supabase SQL Editor, urut seperti itu; aman diulang.
- DB Supabase: `rb_admins`, `rb_bunga`, `rb_penjualan`, `rb_penjualan_item`; bucket foto `rembulan-foto`.
- Acuan skema: repo `coronakamuh/eatsago`.

## Riwayat Versi
- v1.19.2: Jual: form bouquet dibungkus kartu krem bergaris tipis (sudut `rounded-2xl`), dengan label "Belum dimasukkan" di pojok kanan atas selama ada isian dan belum dimasukkan; daftar "Dalam pesanan" tetap di luar kartu
- v1.19.1: Jual: bouquet yang sudah masuk pesanan tampil sebagai daftar ke bawah ("Dalam pesanan", nama x jumlah dan subtotal per baris) di bawah tombol Masukkan ke pesanan, bukan chip yang harus digeser ke kanan
- v1.19.0: Riwayat: label status berwarna (Belum lunas merah, DP emas) di sebelah nama pada kartu tertutup; No. HP membuka WhatsApp (`wa.me`, nomor 08xx/+62 diubah ke 62) dengan ikon chat
- v1.18.0: kartu Riwayat lebih ringkas: tanpa garis putus-putus, satu tombol Lunasi (pilih Tunai/Transfer di tempat), baris Sisa disatukan (Dibayar hanya tampil untuk DP), Nota dan Ubah bergaris tipis, tombol Hapus pindah ke dialog Ubah nota
- v1.17.2: penangkap galat tampilan (`components/BatasGalat.tsx`) membungkus halaman di `App.tsx`: galat halaman tidak lagi membuat layar kosong, dan kalau berkas halaman tidak ditemukan (HP masih memegang versi lama setelah deploy) aplikasi memuat ulang sendiri satu kali
- v1.17.1: nomor nota tidak lagi tampil di nota dan di dialog Ubah nota (fungsi `nomorNota` tetap ada dan masih dipakai kolom nomor di Ekspor Excel)
- v1.17.0: tampilan awal Jual dirapikan (kolom Pembeli menempel ke bawah dekat jempol, "Masukkan ke pesanan" jadi tombol garis emas, bar bawah menampilkan petunjuk saat kosong, tombol kurang berbingkai tipis); kepala aplikasi diperkecil tanpa garis pemisah
- v1.16.1: lembar/dialog (Ubah nota dan lainnya) tanpa garis putus-putus karena ikut tergulung saat scroll dan terlihat terpotong di atas
- v1.16.0: halaman Jual dibuat lebih minimalis (tanpa judul dan kartu, harga dan jumlah satu baris, No. HP muncul lewat "+ No. HP", pilihan status dan metode datar); logika dan penyimpanan tidak berubah
- v1.15.0: tombol Ubah nota di Riwayat (pembeli, No. HP, bouquet, status bayar), kolom `diubah_at`
- v1.14.0: status bayar (Belum lunas, DP, Lunas) di Jual, Riwayat (Lunasi), Nota, Laporan dan Excel; bouquet baru otomatis masuk Katalog; persentase omzet per bunga dihapus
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
- **SQL v1.14.0 dan v1.15.0 sudah dijalankan** (Agen 5, 2026-12-04, lewat konektor Supabase atas izin pemilik): kolom `rb_penjualan.dibayar` dan `diubah_at`, fungsi `rb_simpan_pesanan` (5 parameter, versi 4 parameter dihapus) dan `rb_ubah_pesanan`. Penjualan lama tidak diubah: `dibayar` kosong dianggap LUNAS. Kalau database dipasang ulang, jalankan `pesanan.sql`, `pembayaran.sql`, `ubah-nota.sql` berurutan.
- **v1.12.0 butuh SQL ulang**: jalankan lagi `supabase/pesanan.sql` di Supabase SQL Editor (aman diulang). Yang berubah hanya fungsi `rb_simpan_pesanan`: sekarang menyimpan `jumlah` per bouquet dan subtotal = harga x jumlah. Sebelum itu, jumlah di atas 1 tersimpan sebagai 1 dan total salah. (Diperiksa Agen 2 pada 2026-12-03: fungsi di database sudah versi baru, jadi SQL-nya sudah dijalankan.)
- Penjualan lama tetap tampil. Fungsi lama `rb_simpan_penjualan` tidak dipakai lagi (tidak dihapus). Nota belum menampilkan catatan dan No. HP; Riwayat sudah.
- Titik rawan Pulihkan: kalau tabel punya kolom generated atau RLS melarang `INSERT` langsung, pemulihan gagal dengan pesan Supabase. Foto bunga tidak ikut cadangan. (Diperiksa Agen 2: tidak ada kolom generated dan tidak ada trigger di tabel `rb_*`, dan policy `ALL` untuk admin mengizinkan INSERT langsung.)
- Sisa/ide (butuh izin pemilik repo): bouquet terakhir sebagai tombol cepat di Jual, tombol kirim nota lewat WhatsApp (No. HP sudah dicatat), pesan salah di bawah kolom isian, pencarian di Riwayat, mode gelap, tombol keluar dan versi ke menu profil, logo di LoginPage, `store/auth.ts`. Belum diputuskan: Kunci PIN.
- 2026-12-03 Agen Claude: v1.13.0 (revisi UX prioritas tinggi). Baru `store/pesanan.ts` dan `lib/keyboard.ts`; diubah `JualPage`, `KatalogPage`, `App.tsx`. Pesanan Jual memakai persist `localStorage` kunci `rembulan-pesanan`. Hook keyboard: dianggap terbuka kalau ada kolom isian fokus dan tinggi layar menyusut di bawah 80% tinggi terbesar; belum diuji di HP, jadi cek bar total dan menu bawah muncul kembali setelah keyboard ditutup. Build belum diuji dari sini.
- 2026-12-03 Agen Claude: folder `android/` (WebView "Catatan Rembulan", ikon dari `logo.png`, URL di `android/app/src/main/res/values/strings.xml`). Sisa: workflow `.github/workflows/android-apk.yml` belum ada di repo (konektor tidak punya izin `workflow`); salinannya diberikan ke pemilik untuk ditempel manual. Tanpa berkas itu APK belum bisa dibangun.
- 2026-12-04 Agen Gungsuju: workflow `.github/workflows/android-apk.yml` ditambahkan (build otomatis saat `android/`, `logo.png`, atau workflow berubah; APK terbit di Releases `apk-terbaru`). Tanda tangan memakai kunci tetap dari 2 rahasia repo: `ANDROID_KEYSTORE_BASE64` dan `ANDROID_KEYSTORE_PASSWORD` (alias `rembulan`). Sebelum rahasia diisi, build memakai kunci debug. Rahasia sudah diisi pemilik (2026-12-04); build bertanda tangan tetap dipicu lewat push ke `android/`.
- 2026-12-04 Agen 2: workflow APK juga mengunggah APK sebagai artifact `CatatanRembulan-apk` (zip dari halaman run di tab Actions); kalau build dengan kunci tetap gagal, otomatis diulang dengan kunci debug; langkah Releases tidak lagi menggagalkan run. Run #5 gagal di langkah `android-actions/setup-android@v3` (unduh lisensi SDK), jadi langkah itu dibuang dan diganti SDK bawaan runner ubuntu-latest. Hasil run berikutnya perlu dicek.
- 2026-12-04 Agen 2: huruf besar di depan tiap kata (`hurufAwalKata` di `lib/format.ts`) untuk Nama bunga (`KatalogPage`), Nama bouquet dan Nama pembeli (`JualPage`), diterapkan saat mengetik dan saat simpan. Data lama tidak diubah. Belum diuji di HP.
- 2026-12-04 Agen 5: v1.14.0 (status bayar, bunga baru ke Katalog, hapus persen omzet) dan v1.15.0 (ubah nota). Baru `lib/bayar.ts`, `components/UbahNotaDialog.tsx`, `supabase/pembayaran.sql`, `supabase/ubah-nota.sql`; diubah `JualPage`, `RiwayatPage`, `LaporanPage`, `Nota`, `lib/rekap`, `lib/tipe`, `lib/cadangan` (Excel), `store/penjualan`, `store/pesanan`. Lunasi mengganti metode seluruh penjualan dengan metode pelunasan (DP dan pelunasan beda metode tidak dipisah di Laporan). Ubah nota tidak menambahkan bouquet baru ke Katalog (hanya Simpan di Jual yang melakukannya). Build dan tampilan belum diuji dari sini; fungsi `rb_ubah_pesanan` belum dicoba karena butuh login admin.
- 2026-12-05 Agen Gungsuju: v1.16.0, hanya tampilan `pages/JualPage.tsx` (JSX di akhir berkas + komponen kecil `Pilihan`, state lokal `bukaHp`); `store/pesanan.ts` dan logika simpan tidak disentuh. Build belum diuji dari sini (tanpa npm), cek tampilan Jual di HP.
- 2026-12-05 Agen Gungsuju: v1.16.1, hanya `index.css` (`.sk-sheet::after { display: none }`). Penyebab: `::after` absolut di dalam lembar yang overflow-y-auto ikut tergulung. Kalau garis putus-putus mau dikembalikan, bungkus isi lembar dengan pembungkus scroll terpisah.
- 2026-12-05 Agen Gungsuju: v1.17.0 (tampilan saja). Diubah `pages/JualPage.tsx` (tata letak flex, tinggi minimal `calc(100dvh-13.25rem)` = tinggi layar dikurangi kepala dan menu, perlu dicek di HP lain) dan `App.tsx` (kepala: logo `h-9`, tombol roda gigi `h-9`, garis pemisah dihapus, berlaku di semua tab). Logika tidak disentuh. Build belum diuji dari sini.
- 2026-12-05 Agen Gungsuju: v1.17.1, hanya `components/Nota.tsx` (baris No dihapus) dan `UbahNotaDialog.tsx` (teks). `lib/nota.ts` dan Ekspor Excel tidak diubah.
- 2026-12-05 Agen Gungsuju: v1.17.2. Laporan dilaporkan kosong; data dan kueri Supabase normal (semua 200) dan render `LaporanPage` diuji dengan data contoh (hari, 7 hari, bulan) tanpa galat. Dugaan: berkas halaman versi lama hilang setelah deploy. Ditambah `BatasGalat` supaya penyebab nyata terlihat kalau berulang.
- 2026-12-05 Agen Gungsuju: v1.18.0 (tampilan Riwayat saja). Diubah `pages/RiwayatPage.tsx`; `UbahNotaDialog.tsx` dapat prop opsional `onHapus` (tombol Hapus nota ini). Logika lunasi/hapus/ubah tidak diubah. Build belum diuji dari sini.
- 2026-12-05 Agen Claude: v1.19.0 (tampilan Riwayat saja). Diubah `pages/RiwayatPage.tsx` (fungsi `nomorWa`, label status dekat nama; ikon `Phone` diganti `MessageCircle`), `lib/utils.ts`, `package.json`. Logika data tidak diubah. Sisa: cek di APK apakah tautan `wa.me` terbuka dari WebView (kalau tidak, perlu penanganan di `android/`). Build belum diuji dari sini.
- 2026-12-05 Agen Claude: v1.19.1 dan v1.19.2 (tampilan Jual saja), hanya `pages/JualPage.tsx`: chip geser diganti daftar "Dalam pesanan" di bawah form, form bouquet dibungkus kartu `rounded-2xl border-cream-300 bg-cream-50` dengan label "Belum dimasukkan"; padding bawah halaman `pb-10` jadi `pb-36` supaya baris terakhir tidak tertutup bar Simpan. Logika tidak diubah. Build belum diuji dari sini; cek di HP dengan 5 bouquet atau lebih bahwa bagian Pembeli masih bisa digulung penuh di atas bar Simpan.
