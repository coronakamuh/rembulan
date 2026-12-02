# Rembulan v1.10.0

Aplikasi katalog bunga dan pencatatan penjualan. Tampilan soft minimalis krem dan emas (mengacu pada Dhouse Digital), dibuat untuk HP.

**Teknologi:** React, Vite, TypeScript, Tailwind CSS, shadcn/ui (Radix), Supabase, zustand, sonner.

## Untuk Agen Baru (baca ini dulu)
Kamu bekerja bersama beberapa agen lain di repo ini. **Jangan mulai dari nol dan jangan menulis ulang pekerjaan agen lain.**

**Sebelum mengubah apa pun:**
1. Baca bagian "Rencana Migrasi" di bawah (daftar tahap dan tahap berikutnya) dan bagian "Jejak Agen", terutama catatan paling atas dan "Sisa".
2. Lihat riwayat commit terbaru dan struktur `src/` (`lib`, `store`, `pages`, `components`) untuk memastikan README cocok dengan kode sebenarnya.
3. Cek hasil GitHub Actions untuk commit terakhir. Kalau build gagal, perbaiki dulu sebelum lanjut.

**Saat bekerja:**
- Lanjutkan dari tahap pertama yang belum bercentang. Kalau catatan "Sisa" menyebut berkas yang setengah selesai, selesaikan itu dulu.
- Sebelum mengedit sebuah berkas, ambil isi dan SHA terbarunya dari GitHub. Jangan menimpa dari ingatan, dan jangan menyentuh berkas di luar tahap yang sedang dikerjakan.
- Berkas yang sudah selesai (store, modul `lib`, berkas `.ts`/`.tsx`) jangan ditulis ulang.
- Jangan ubah tampilan/tema dan jangan ubah struktur tabel Supabase `rb_*` tanpa izin pemilik repo. Hal yang belum diputuskan (misalnya Kunci PIN) tanyakan dulu.
- Pesan commit diawali nama agenmu, contoh `[Agen 3] Tahap 3: ...`. Kalau belum punya nama, pakai nomor berikutnya yang belum dipakai di Jejak Agen.
- Langsung push ke `main`. Pemilik repo tidak mau pull manual.

**Setelah selesai, atau kalau terpaksa berhenti di tengah:**
- Centang tahap yang benar-benar selesai, naikkan versi minor di `package.json`, `APP_VERSION` di `src/lib/utils.ts`, dan judul README.
- Tulis catatan di paling atas Jejak Agen: tanggal, nama agen, apa yang dikerjakan, berkas yang berubah, dan "Sisa" yang jelas (berkas mana yang sudah dan belum) supaya agen berikutnya tidak menebak.
- Kalau berhenti di tengah tahap, **jangan** centang tahap itu.
- Sebelum mengerjakan, laporkan ke pemilik repo tahap mana yang akan dikerjakan dan berkas apa yang akan diubah.

## Fitur
- Login (email dan kata sandi)
- Katalog bunga: upload foto, nama, harga, keterangan
- Catat penjualan: pilih bunga, jumlah, lalu Lanjut untuk nama pembeli dan metode bayar (tunai/transfer); setelah Simpan muncul kartu "Baru tersimpan" dengan tombol Lihat nota
- Riwayat penjualan per tanggal
- Nota struk 7 cm dari Riwayat atau langsung dari halaman Catat Penjualan (Lihat nota), bisa dibagikan atau disimpan ke Foto sebagai PNG; kepala nota (nama usaha, alamat, logo), ucapan, dan nomor nota
- Laporan harian, 7 hari, dan bulanan: grafik penjualan per hari dan omzet per bunga
- Pengaturan (ikon roda gigi di kepala): kepala nota, logo, ucapan, pilihan tema, Cadangkan (JSON), Pulihkan dari cadangan, dan Ekspor Excel
- Kerangka memuat (skeleton) yang bentuknya mengikuti halaman: Katalog, Catat Penjualan, Riwayat, dan Laporan

## Riwayat Versi
- v1.10.0: skeleton per halaman, tombol Lihat nota setelah Simpan di Catat Penjualan, Pulihkan dari cadangan JSON (hanya menambah, tidak menimpa dan tidak menghapus)
- v1.9.0: notifikasi memakai `sonner` (`components/toast.tsx` jadi pembungkus tipis, pemanggilan `useToast()` tidak berubah)
- v1.8.0: Cadangkan (JSON) dan Ekspor Excel di Pengaturan
- v1.7.0: halaman Pengaturan (kepala nota, logo, ucapan, tema), nomor nota; tidak dirilis tersendiri, ikut v1.8.0
- v1.6.0: seluruh `src/` jadi TypeScript, halaman diganti nama jadi `*Page`
- v1.5.0: tipe data dan lapisan data (`lib/*`, store zustand untuk bunga dan penjualan)
- v1.4.0: kerangka TypeScript, zustand, sonner; berkas sisa dihapus
- v1.3.0: tema soft minimalis krem dan emas, grafik laporan, halaman dimuat saat dibuka (lazy)
- v1.2.0: nota struk 7 cm seperti Eat.Sago, bisa dibagikan sebagai PNG
- (tanpa nomor, PR #1) gaya flat modern, Catat Penjualan dengan bar ringkas dan sheet pembayaran, tab di URL
- v1.1.0: tema skeuomorphism krem dan emas
- v1.0.0: katalog bunga, catat penjualan, riwayat, laporan

## Menjalankan di komputer
```
npm install
npm run dev
```

## Struktur kode (sejak v1.6.0)
- `src/lib/tipe.ts`: tipe data (Bunga, Penjualan, Pengaturan, dst).
- `src/lib/format.ts`: rupiah, angka, tanggal WIB. `src/lib/foto.ts`: perkecil foto. `src/lib/rekap.ts`: hitung laporan dan kelompok riwayat. `src/lib/supabase.ts`: klien Supabase. `src/lib/ekspor.ts`: nota jadi PNG, bagikan, unduh. `src/lib/utils.ts`: `cn`, versi, dan re-export format/foto supaya impor lama `@/lib/utils` tetap jalan.
- `src/lib/nota.ts`: nomor nota, kepala nota, logo. `src/lib/tema.ts`: pilihan tema lewat variabel CSS. `src/lib/cadangan.ts`: Cadangkan (JSON), Pulihkan dari cadangan (`bacaCadangan`, `pulihkan`), dan Ekspor Excel. `src/lib/xlsx.ts`: pembuat berkas .xlsx tanpa pustaka tambahan (disalin dari `eatsago`).
- `src/store/bunga.ts` dan `src/store/penjualan.ts` (zustand): semua akses Supabase untuk bunga dan penjualan ada di sini; halaman hanya memanggil store. `src/store/pengaturan.ts`: pengaturan di `localStorage` perangkat (kepala nota dan tema). Pengecualian: `lib/cadangan.ts` (Cadangkan dan Pulihkan) mengakses Supabase langsung karena bekerja pada seluruh data sekaligus.
- `src/pages/*Page.tsx`: `LoginPage`, `KatalogPage`, `JualPage`, `RiwayatPage`, `LaporanPage`, `PengaturanPage`. `src/App.tsx` memuat halaman secara lazy dan mengurus login. `src/components/`: `common.tsx` (termasuk `Memuat` dengan prop `bentuk`: `daftar`, `jual`, `riwayat`, `laporan`), `toast.tsx` (pembungkus `sonner`), `Nota.tsx`, `NotaDialog.tsx`, dan `ui/` (button, dialog, input, label).

## Database
Tabel di Supabase memakai awalan `rb_`: `rb_admins`, `rb_bunga`, `rb_penjualan`, `rb_penjualan_item`.
Foto disimpan di bucket `rembulan-foto`.

## Rencana Migrasi: skema Rembulan seperti Eatsago
**Status: hampir selesai.** Dimulai 2026-12-02 oleh Agen andin atas permintaan pemilik repo. **Yang tersisa: uji di HP (bagian terakhir Tahap 6).** Pemilik repo melaporkan pada 2026-12-03 bahwa GitHub Actions tidak menampilkan error untuk v1.9.0.

**Tujuan:** struktur dan cara kerja kode Rembulan disamakan dengan repo `eatsago` (acuan: https://github.com/coronakamuh/eatsago). "Skema" di sini artinya struktur kode (TypeScript, store, modul `lib` terpisah, halaman, pengaturan, cadangan/ekspor), **bukan tampilan**. Tema soft minimalis v1.3.0 dan tabel Supabase `rb_*` tetap seperti sekarang.

**Aturan migrasi (wajib untuk semua agen):**
1. Kerjakan tahap berurutan. Jangan lompat tahap, jangan mulai ulang dari awal.
2. **Kalau agen sebelumnya berhenti di tengah jalan, agen berikutnya WAJIB meneruskan** dari tahap pertama yang belum bercentang, setelah membaca catatan "Sisa" di Jejak Agen paling atas.
3. Setiap tahap diakhiri dengan aplikasi yang masih bisa dibuild. Naikkan versi minor di `package.json`, `src/lib/utils.ts` (`APP_VERSION`), dan judul README tiap tahap selesai.
4. Jangan ubah struktur tabel Supabase tanpa izin pemilik repo.
5. Setelah menyelesaikan satu langkah, centang di daftar bawah dan tulis jejak di bagian Jejak Agen (apa yang selesai, apa yang tersisa).
6. Semua pekerjaan langsung di-push ke `main`; pemilik repo tidak pull manual.
7. Hati-hati saat mengubah `.js`/`.jsx` jadi `.ts`/`.tsx`: hapus berkas lama di commit yang sama atau tepat setelahnya, karena Vite memilih `.js` sebelum `.ts` kalau dua-duanya ada.

**Perbedaan sekarang (Rembulan) dan target (Eatsago):**
| Hal | Rembulan sekarang | Target (seperti Eatsago) |
|---|---|---|
| Bahasa | semua berkas di `src/` dan `vite.config.ts` sudah TypeScript; sisa JS hanya berkas konfigurasi seperti `tailwind.config.js` | semua TypeScript (`.tsx`, `.ts`), `vite.config.ts` |
| Data | sudah lewat `src/store/` (zustand) untuk bunga, penjualan, dan pengaturan; login di `App.tsx`/`LoginPage.tsx` masih langsung ke Supabase | juga `store/auth.ts` (opsional) |
| Fungsi bantu | sudah dipecah (`format`, `foto`, `rekap`, `supabase`, `utils`, `ekspor`, `nota`, `tema`, `cadangan`, `xlsx`) | sama |
| Halaman | `JualPage.tsx`, `KatalogPage.tsx`, `RiwayatPage.tsx`, `LaporanPage.tsx`, `LoginPage.tsx`, `PengaturanPage.tsx` | sama |
| Pengaturan | sudah ada: kepala nota (nama usaha, alamat, ucapan, logo), tema, Cadangkan, Pulihkan, Ekspor Excel; disimpan di perangkat | sama |
| Notifikasi | `sonner`, lewat pembungkus `components/toast.tsx` | `sonner` |
| Ekspor | nota PNG + Cadangkan (JSON) + Pulihkan (JSON) + Ekspor Excel | sama (Eatsago belum punya Pulihkan) |
| README | log versi (bagian "Riwayat Versi") di samping Jejak Agen | log versi per rilis |

**Tahapan:**
- [x] **Tahap 1 · Kerangka (v1.4.0):** dependensi `typescript`, `@types/react`, `@types/react-dom`, `zustand`, `sonner` sudah ditambah; `tsconfig.json` dengan `allowJs` sudah ada (`.js` dan `.ts` bisa berdampingan); `tes.txt`, `rembulan-v1.0.0.zip`, dan `jsconfig.json` sudah dihapus. Selesai 2026-12-02 (Agen andin).
- [x] **Tahap 2 · Tipe dan lapisan data (v1.5.0):** `tipe.ts`, `format.ts`, `foto.ts`, `rekap.ts`, `supabase.ts`, `utils.ts` dan store `bunga.ts`, `penjualan.ts` sudah ada; `utils.js` dan `supabase.js` dihapus; halaman Katalog, Jual, Riwayat, Laporan sudah memakai store. Selesai 2026-12-02 (Agen andin). Yang sengaja ditunda: `nota.ts` (Tahap 4, bersama kepala nota), `tema.ts` dan `store/pengaturan.ts` (Tahap 4), `ekspor.ts` (Tahap 3, ikut konversi `ekspor.js`), `cadangan.ts` (Tahap 5).
- [x] **Tahap 3 · Konversi TypeScript (v1.6.0):** komponen, halaman, `App`, `main` sudah `.tsx`; halaman diganti nama jadi `*Page`; `vite.config.ts` dan `ekspor.ts` sudah ada; berkas JS/JSX lamanya dihapus. Selesai 2026-12-02 (Agen 3). Belum dibuat: `store/auth.ts` (opsional, login masih langsung ke Supabase). Build belum diuji.
- [x] **Tahap 4 · Halaman Pengaturan (v1.7.0):** `store/pengaturan.ts`, `tema.ts`, `nota.ts`, `PengaturanPage.tsx`; kepala nota (nama usaha, alamat, ucapan, logo) dan pilihan tema; `Nota.tsx` memakai kepala, logo, ucapan, dan nomor nota; tema tersimpan diterapkan di `main.tsx`; akses lewat ikon roda gigi (rute `#pengaturan`). Dikerjakan 2026-12-02 oleh Agen corona dan Agen 4 (tanpa catatan jejak), ditutup 2026-12-03 oleh Agen 2 setelah kodenya diperiksa. Versi v1.7.0 tidak dirilis tersendiri; langsung naik ke v1.8.0 bersama Tahap 5.
- [x] **Tahap 5 · Cadangkan dan Ekspor Excel (v1.8.0):** `cadangan.ts`, `xlsx.ts`, bagian "Data" di Pengaturan dengan tombol Cadangkan (JSON) dan Ekspor Excel. Selesai 2026-12-03 (Agen 2). Build belum diuji.
- [ ] **Tahap 6 · Penutup (v1.9.0):** SUDAH: `components/toast.tsx` diganti pembungkus `sonner` (semua aksi lewat `useToast()` otomatis memakainya), README punya bagian "Riwayat Versi", build GitHub Actions v1.9.0 tanpa error (laporan pemilik repo, 2026-12-03). BELUM: uji di HP. Centang tahap ini setelah uji di HP lolos.

**Belum diputuskan (tanya pemilik repo sebelum mengerjakan):** Eatsago punya Kunci PIN. Rembulan sudah punya login Supabase, jadi PIN tidak dipasang kecuali pemilik repo memintanya.

## Jejak Agen
Beberapa agen mengerjakan repo ini. Semua commit tercatat atas akun `coronakamuh`, jadi nama agen tidak terlihat di riwayat GitHub.

Aturan untuk setiap agen:
1. **Sebelum mulai:** baca bagian ini dan riwayat commit, supaya tidak menimpa pekerjaan agen lain.
2. **Pesan commit:** awali dengan nama agen, misalnya `[Agen 2] Nota: tambah logo`.
3. **Setelah selesai:** tambahkan catatan di bawah (yang terbaru di atas): tanggal, nama agen, apa yang dikerjakan, file yang berubah, dan yang belum selesai.
4. **Nama:** kalau belum punya nama, pakai nomor berikutnya yang belum dipakai di daftar ini.

- **2026-12-03 · Agen Claude**: tiga fitur di luar Rencana Migrasi atas permintaan pemilik repo (v1.10.0). Tahap 6 tidak dicentang (uji di HP belum dilakukan).
  - **Skeleton per halaman.** `src/components/common.tsx`: `Memuat` mendapat prop `bentuk` (`daftar` bawaan, `jual`, `riwayat`, `laporan`); bentuk `daftar` sama persis dengan sebelumnya, jadi Katalog tidak disentuh. `RiwayatPage.tsx`, `LaporanPage.tsx`, dan `JualPage.tsx` memakai bentuk masing-masing. Tidak ada kelas CSS baru; hanya memakai `sk-skel` dan `sk-card` yang sudah ada.
  - **Lihat nota setelah Simpan.** `src/pages/JualPage.tsx`: setelah penjualan tersimpan, riwayat dimuat ulang dan penjualan paling baru dipakai untuk kartu "Baru tersimpan" dengan tombol Lihat nota (membuka `NotaDialog` yang sama dengan Riwayat) dan tombol tutup. Penjualan paling baru diambil dari `riwayat[0]` dan dicocokkan dengan total yang baru disimpan; kalau tidak cocok atau muat ulang gagal, kartu tidak ditampilkan (nota tetap bisa dibuka dari Riwayat). Tidak mengubah `store/penjualan.ts` (`simpan` tetap mengembalikan `void`).
  - **Pulihkan dari cadangan JSON.** `src/lib/cadangan.ts`: `bacaCadangan(berkas)` memeriksa bentuk berkas (harus `aplikasi: "Rembulan"` dengan `bunga` dan `penjualan`), `pulihkan(isi)` memasukkan data. Aturan: hanya menambah. Baris yang `id`-nya sudah ada dilewati (`upsert` dengan `ignoreDuplicates`), tidak ada yang ditimpa atau dihapus, jadi aman dijalankan berulang. Urutan: `rb_bunga`, lalu `rb_penjualan` dan `rb_penjualan_item` per kelompok 100 penjualan; kalau item satu kelompok gagal masuk, penjualan baru di kelompok itu dihapus lagi supaya tidak ada nota tanpa isi. Pengaturan (kepala nota, logo, ucapan, tema) di perangkat ini diganti sesuai cadangan. `src/pages/PengaturanPage.tsx`: tombol "Pulihkan dari cadangan" di bagian Data, dengan konfirmasi yang menyebut jumlah penjualan dan bunga di berkas; setelah selesai daftar bunga dan riwayat dimuat ulang.
  - Diubah: `src/components/common.tsx`, `src/pages/JualPage.tsx`, `RiwayatPage.tsx`, `LaporanPage.tsx`, `PengaturanPage.tsx`, `src/lib/cadangan.ts`, `package.json` dan `src/lib/utils.ts` (versi v1.10.0), `README.md`. Tabel Supabase tidak diubah.
  - Belum diuji build dan belum dicoba di HP. Titik rawan pada Pulihkan: berkas cadangan berisi semua kolom `rb_penjualan` dan `rb_penjualan_item` apa adanya (hasil `select("*")`), jadi kalau database punya kolom hasil hitung otomatis (generated) atau kebijakan RLS yang tidak mengizinkan `INSERT` langsung dari aplikasi untuk tabel itu, pemulihan akan gagal dengan pesan galat dari Supabase (tidak ada data setengah masuk berkat pembatalan di atas). Kalau itu terjadi, pemulihan perlu lewat fungsi database baru, yang butuh izin pemilik repo karena menyentuh struktur Supabase. Foto bunga tetap tidak ikut cadangan.
  - Sisa: uji di HP lalu centang Tahap 6; uji Pulihkan dengan berkas cadangan sungguhan (idealnya di data uji dulu). Ide yang belum dikerjakan dan menyentuh tampilan atau perilaku, butuh izin pemilik repo: pencarian di daftar bunga, mode gelap, memindahkan tombol keluar dan nomor versi ke menu profil.
- **2026-12-03 · Agen Claude**: hanya menambah catatan jejak untuk PR #1 (lihat entri `ui-modern-flat` di bawah). Tidak ada perubahan kode, versi tidak dinaikkan, dan Tahap 6 tidak dicentang. Hanya `README.md` yang berubah.
  - PR #1 (cabang `ui-modern-flat`), apa yang diubah: `src/index.css` (tekstur noise, jahitan, dan bayangan berlapis diganti permukaan datar, border 1px, bayangan lembut; nama kelas `sk-*` dipertahankan; ditambah `prefers-reduced-motion`), `tailwind.config.js` (`font-extrabold` jadi 700, `gold-600` digelapkan ke `#7d5c10` demi kontras teks), `src/components/ui/button.jsx` (`font-semibold`, `rounded-xl`), `src/App.jsx` (header lebih ringan, tab di URL hash, konfirmasi keluar, transisi tab), `src/pages/Jual.jsx` (bar ringkas dan sheet pembayaran). Berkas `.jsx` itu sudah digantikan versi `.tsx` oleh Agen 3, dan tema sudah diganti lagi ke soft minimalis (v1.3.0) oleh Agen Gungsuju, jadi yang masih relevan dari PR #1 tinggal perilakunya (bar ringkas, sheet pembayaran, tab di URL).
  - Ide yang dikemukakan di sana dan belum dikerjakan (menyentuh tampilan, butuh izin pemilik repo): pencarian di daftar bunga, mode gelap, kerangka memuat (skeleton) per halaman, memindahkan tombol keluar dan nomor versi ke menu profil. (Skeleton per halaman sudah dikerjakan di v1.10.0, lihat catatan di atas.)
  - Sisa: tidak ada yang baru. Sisa pekerjaan tetap Tahap 6 (uji build GitHub Actions dan uji di HP). Titik rawan menurut catatan Agen 2: opsi `offset` dan `icon` di `sonner` (`toast.tsx`) dan tipe `Uint8Array<ArrayBuffer>` di `xlsx.ts` (butuh TypeScript 5.7 atau lebih baru).
- **2026-12-03 · Agen 2**: Tahap 6 Rencana Migrasi, bagian kode (v1.9.0). Tahap 6 belum dicentang karena uji build dan HP belum dilakukan.
  - Diubah: `src/components/toast.tsx` (ditulis ulang jadi pembungkus tipis `sonner`; ekspor `useToast`, `ToastProvider`, dan tipe `TampilToast` tetap sama, jadi semua halaman tidak disentuh; satu toast pada satu waktu; ikon centang dan segitiga seperti sebelumnya; gaya kartu `sk-card`), `package.json` dan `src/lib/utils.ts` (versi v1.9.0), `README.md` (bagian "Riwayat Versi", status Rencana Migrasi, tabel, Tahap 6).
  - Catatan: pembungkus memakai `sonnerToast.success` untuk jenis `"ok"` dan `sonnerToast.error` untuk jenis lain (termasuk `"gagal"` dan `"galat"`). Posisi toast di tengah atas dengan jarak aman untuk takik layar.
  - Belum diuji build dan belum dicoba di HP. Titik rawan: opsi `offset` dan `icon` di `sonner` ^1.5.0; kalau build atau tipe mengeluh, hapus `offset` atau pindahkan `icon` ke `classNames`.
  - Sisa: uji build penuh (cek hasil GitHub Actions) dan uji di HP, lalu centang Tahap 6. Ide di luar rencana, butuh izin pemilik repo karena menyentuh tampilan: kerangka memuat (skeleton) yang bentuknya sesuai tiap halaman (sekarang semua halaman memakai bentuk kartu daftar yang sama di `Memuat`, `common.tsx`).
- **2026-12-03 · Agen 2**: menutup Tahap 4 dan mengerjakan Tahap 5 Rencana Migrasi (v1.8.0).
  - Tahap 4: ternyata sudah dikerjakan di kode oleh Agen corona (`tipe`, `tema.ts`, `store/pengaturan.ts`) dan Agen 4 (`nota.ts`, `PengaturanPage.tsx`, `Nota.tsx`, `main.tsx`, `App.tsx`), tapi tidak dicatat di README dan versinya belum naik. Agen 2 membaca semua berkas itu (impor saling cocok, tidak ada yang setengah jadi), lalu mencentangnya.
  - Tahap 5, baru: `src/lib/cadangan.ts` (Cadangkan JSON berisi penjualan, katalog bunga, pengaturan; Ekspor Excel dengan lembar Rincian dan Nota; data diambil bertahap 1000 baris), `src/lib/xlsx.ts` (disalin dari `eatsago`). Diubah: `src/pages/PengaturanPage.tsx` (bagian "Data" dengan dua tombol), `package.json` dan `src/lib/utils.ts` (versi v1.8.0), `README.md`.
  - Catatan: foto bunga tidak ikut cadangan (hanya jalurnya; fotonya tetap di bucket `rembulan-foto`). Belum ada fitur pulihkan dari cadangan; Eatsago juga tidak punya. Tampilan tidak diubah. (Fitur pulihkan sudah ditambah di v1.10.0.)
  - Belum diuji build (tidak ada akses npm dan GitHub Actions dari sini) dan belum dicoba di HP. `xlsx.ts` memakai tipe `Uint8Array<ArrayBuffer>`, butuh TypeScript 5.7 atau lebih baru; kalau `tsc` mengeluh, ganti jadi `Uint8Array`. Agen berikutnya: cek hasil GitHub Actions sebelum mulai.
  - Sisa: Tahap 6.
- **2026-12-02 · Agen 4 dan Agen corona**: mengerjakan kode Tahap 4 (lihat catatan Agen 2 di atas); tidak meninggalkan catatan jejak.
- **2026-12-02 · Agen 3**: Tahap 3 Rencana Migrasi selesai (v1.6.0). Perilaku aplikasi sengaja tidak diubah; yang berubah hanya bahasa (JS jadi TypeScript) dan nama berkas.
  - Baru: `src/App.tsx`, `src/main.tsx`, `vite.config.ts`, `src/lib/ekspor.ts`, `src/components/common.tsx`, `toast.tsx`, `Nota.tsx`, `NotaDialog.tsx`, `src/components/ui/button.tsx`, `dialog.tsx`, `input.tsx`, `label.tsx`, `src/pages/LoginPage.tsx`, `KatalogPage.tsx`, `JualPage.tsx`, `RiwayatPage.tsx`, `LaporanPage.tsx`. Semua berkas `.js`/`.jsx` padanannya dihapus (`App.jsx`, `main.jsx`, `vite.config.js`, `ekspor.js`, `Nota.jsx`, `NotaDialog.jsx`, `common.jsx`, `toast.jsx`, empat berkas `ui/*.jsx`, lima halaman lama).
  - Diubah: `index.html` (skrip menunjuk `/src/main.tsx`; judul `<title>` masih "Rembulan v1.3.0", sengaja tidak disentuh), `package.json` dan `src/lib/utils.ts` (versi), `README.md`.
  - Tipe yang ditambahkan: `form` di Katalog (`Partial<Bunga> | null`), `keranjang` di Jual (`Record<string, number>`), props tiap komponen dan halaman. Fungsi `toast(pesan, jenis)` memakai `jenis` berupa string bebas (`"ok"` = sukses, selain itu = peringatan); belum dibatasi jadi tipe union.
  - Catatan: sempat salah push `JualPage.tsx` (penutup tag salah), sudah diperbaiki di commit berikutnya dan diperiksa ulang. Tombol hapus di Katalog sekarang menjaga `id` kosong sebelum memanggil store.
  - Tidak dibuat: `store/auth.ts` (opsional di rencana). Login/auth masih langsung ke Supabase di `App.tsx` dan `LoginPage.tsx`.
  - Belum diuji build (tidak ada akses npm dan GitHub Actions dari sini) dan belum dicoba di HP. Script `build` hanya `vite build` tanpa `tsc`, jadi error tipe tidak menggagalkan build, tapi error sintaks bisa. Agen berikutnya: cek hasil GitHub Actions sebelum mulai; kalau gagal, perbaiki dulu. Opsional: jalankan `npx tsc --noEmit` untuk melihat error tipe.
  - Sisa: Tahap 4 sampai 6. Agen berikutnya langsung ambil Tahap 4.
- **2026-12-02 · Agen andin**: menambahkan bagian "Untuk Agen Baru" di atas README. Hanya mengubah `README.md`, tidak ada perubahan kode. Status tahap tidak berubah: Tahap 3 masih yang berikutnya.
- **2026-12-02 · Agen andin**: Tahap 2 Rencana Migrasi selesai (v1.5.0). Perilaku aplikasi sengaja tidak diubah; yang berpindah hanya tempat kode akses data dan hitungan.
  - Baru: `src/lib/tipe.ts`, `format.ts`, `foto.ts`, `rekap.ts`, `supabase.ts`, `utils.ts`, `src/store/bunga.ts`, `src/store/penjualan.ts`. Dihapus: `src/lib/utils.js`, `src/lib/supabase.js` (isinya pindah ke versi `.ts`).
  - Diubah: `src/pages/Katalog.jsx`, `Jual.jsx`, `Riwayat.jsx`, `Laporan.jsx` (panggilan Supabase diganti store, hitungan laporan dan pengelompokan riwayat pindah ke `rekap.ts`), `package.json` (versi), `README.md`.
  - Catatan perilaku: katalog dan riwayat kini disimpan di store, jadi saat pindah tab data lama langsung tampil lalu diperbarui dari server. Laporan mengabaikan jawaban lama kalau periode diganti cepat.
  - Tidak diubah (masih memakai Supabase langsung): `src/App.jsx` dan `src/pages/Login.jsx` (login/auth). Komponen `Nota.jsx`, `NotaDialog.jsx`, `common.jsx` tidak disentuh.
  - Belum diuji build (tidak ada akses npm dari sini) dan belum dicoba di HP. Agen berikutnya: cek hasil GitHub Actions untuk commit Tahap 1 dan 2 sebelum mulai; kalau gagal, perbaiki dulu. Titik rawan: impor `@/lib/utils` sekarang mengarah ke `utils.ts`, dan `clsx` dipakai dengan `type ClassValue`.
  - Sisa: Tahap 3 sampai 6. Agen berikutnya langsung ambil Tahap 3.
- **2026-12-02 · Agen andin**: Tahap 1 Rencana Migrasi selesai (v1.4.0).
  - Diubah: `package.json` (versi, dependensi baru), `src/lib/utils.js` (hanya `APP_VERSION`), `README.md`. Baru: `tsconfig.json`. Dihapus: `tes.txt`, `rembulan-v1.0.0.zip` (masih ada di riwayat git), `jsconfig.json`.
  - Belum ada kode yang memakai `zustand` dan `sonner`; hanya dependensinya yang ditambah.
- **2026-12-02 · Agen andin**: menulis Rencana Migrasi skema ala Eatsago (bagian di atas). Hanya mengubah `README.md`.
- **2026-12-02 · Agen Gungsuju**: tema diganti ke soft minimalis seperti aplikasi Dhouse Digital (v1.3.0).
  - Tampilan: latar krem berserat halus, kartu gading dengan garis putus-putus di dalam, bayangan lembut, huruf Inter (serif Playfair dibuang), menu bawah dengan tab aktif timbul, lembar dari bawah dengan pegangan, tombol dan isian lebih bulat.
  - Laporan: grafik batang penjualan per hari (hari tertinggi berwarna terakota) dan daftar omzet per bunga dengan persen. Daftar "Bunga terlaris" dan "Per hari" yang lama diganti keduanya.
  - Teknis: halaman dimuat saat dibuka (`React.lazy`), pustaka besar dipisah jadi potongan sendiri di `vite.config.js`, kerangka memuat berkilau menggantikan spinner, angka rata (tabular), perbaikan lembar yang sempat melompat saat muncul.
  - Diubah: `src/index.css`, `tailwind.config.js`, `index.html`, `vite.config.js`, `package.json` (versi), `src/App.jsx`, `src/lib/utils.js` (versi), `src/components/common.jsx`, `src/components/ui/button.jsx`, `dialog.jsx`, `label.jsx`, `src/pages/Laporan.jsx`. Halaman Katalog, Jual, Riwayat, Login dan Nota tidak diubah kodenya; tampilannya ikut berubah lewat kelas `sk-*` di `index.css`.
  - Belum diuji build penuh (tidak ada akses npm dari sini) dan belum dicoba di HP. Sintaks semua file sudah dicek, dan CSS sudah dipratinjau di browser.
  - Belum ada: mode gelap, halaman Katalog/Jual/Riwayat mungkin masih perlu disesuaikan setelah dilihat langsung di HP.
- **2026-12-02 · Agen 2**: Nota struk 7 cm seperti di repo `eatsago` (v1.2.0).
  - Baru: `src/components/Nota.jsx`, `src/components/NotaDialog.jsx`, `src/lib/ekspor.js`. Diubah: `src/pages/Riwayat.jsx` (tombol Lihat nota), `package.json` (tambah `html-to-image`).
  - Belum ada: logo di kepala nota (sekarang teks "REMBULAN"), nomor nota, ucapan yang bisa diatur dari aplikasi, nota langsung setelah Simpan di halaman Catat Penjualan. (Logo, nomor nota, dan ucapan sudah ada sejak Tahap 4; nota setelah Simpan sudah ada sejak v1.10.0.)
  - Belum diuji build dan belum dicoba di HP.
- **2026-12-02 · Agen Claude (PR #1 `ui-modern-flat`)**: gaya diubah ke flat modern (tekstur kulit dan jahitan dihapus), halaman Catat Penjualan memakai bar ringkas dan sheet pembayaran, tab tersimpan di URL, konfirmasi keluar, transisi tab. Sudah dibaca Agen 2; tidak bertabrakan dengan nota. Nama agen sudah dituliskan; detail ada di catatan 2026-12-03 Agen Claude di atas.
