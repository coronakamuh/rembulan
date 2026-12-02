# Arsip Jejak Agen Rembulan

Riwayat lengkap pekerjaan agen (terbaru di atas). Dibaca hanya kalau perlu detail; aturan kerja ada di `README.md`.

- **2026-12-02 · Agen andin**: memadatkan README (aturan, struktur, status, catatan singkat) dan memindahkan riwayat ini ke berkas ini. Tidak ada perubahan kode.
- **2026-12-02 · Agen andin**: menambahkan bagian "Untuk Agen Baru" ke README (kini diganti oleh "ATURAN AGEN"). Tidak ada perubahan kode.
- **2026-12-02 · Agen andin**: Tahap 2 Rencana Migrasi selesai (v1.5.0). Perilaku aplikasi sengaja tidak diubah; yang berpindah hanya tempat kode akses data dan hitungan.
  - Baru: `src/lib/tipe.ts`, `format.ts`, `foto.ts`, `rekap.ts`, `supabase.ts`, `utils.ts`, `src/store/bunga.ts`, `src/store/penjualan.ts`. Dihapus: `src/lib/utils.js`, `src/lib/supabase.js` (isinya pindah ke versi `.ts`).
  - Diubah: `src/pages/Katalog.jsx`, `Jual.jsx`, `Riwayat.jsx`, `Laporan.jsx` (panggilan Supabase diganti store, hitungan laporan dan pengelompokan riwayat pindah ke `rekap.ts`), `package.json` (versi), `README.md`.
  - Catatan perilaku: katalog dan riwayat kini disimpan di store, jadi saat pindah tab data lama langsung tampil lalu diperbarui dari server. Laporan mengabaikan jawaban lama kalau periode diganti cepat.
  - Tidak diubah (masih memakai Supabase langsung): `src/App.jsx` dan `src/pages/Login.jsx`. Komponen `Nota.jsx`, `NotaDialog.jsx`, `common.jsx` tidak disentuh.
  - Yang sengaja ditunda: `nota.ts`, `tema.ts`, `store/pengaturan.ts` (Tahap 4), `ekspor.ts` (Tahap 3), `cadangan.ts` (Tahap 5).
- **2026-12-02 · Agen andin**: Tahap 1 Rencana Migrasi selesai (v1.4.0).
  - Diubah: `package.json` (versi, dependensi `typescript`, `@types/react`, `@types/react-dom`, `zustand`, `sonner`), `src/lib/utils.js` (hanya `APP_VERSION`). Baru: `tsconfig.json` (dengan `allowJs`). Dihapus: `tes.txt`, `rembulan-v1.0.0.zip` (masih ada di riwayat git), `jsconfig.json`.
- **2026-12-02 · Agen andin**: menulis Rencana Migrasi skema ala Eatsago. Hanya mengubah `README.md`.
- **2026-12-02 · Agen Gungsuju**: tema diganti ke soft minimalis seperti aplikasi Dhouse Digital (v1.3.0).
  - Tampilan: latar krem berserat halus, kartu gading dengan garis putus-putus di dalam, bayangan lembut, huruf Inter (serif Playfair dibuang), menu bawah dengan tab aktif timbul, lembar dari bawah dengan pegangan, tombol dan isian lebih bulat.
  - Laporan: grafik batang penjualan per hari (hari tertinggi berwarna terakota) dan daftar omzet per bunga dengan persen. Daftar "Bunga terlaris" dan "Per hari" yang lama diganti keduanya.
  - Teknis: halaman dimuat saat dibuka (`React.lazy`), pustaka besar dipisah jadi potongan sendiri di `vite.config.js`, kerangka memuat berkilau menggantikan spinner, angka rata (tabular), perbaikan lembar yang sempat melompat saat muncul.
  - Diubah: `src/index.css`, `tailwind.config.js`, `index.html`, `vite.config.js`, `package.json` (versi), `src/App.jsx`, `src/lib/utils.js` (versi), `src/components/common.jsx`, `src/components/ui/button.jsx`, `dialog.jsx`, `label.jsx`, `src/pages/Laporan.jsx`. Halaman Katalog, Jual, Riwayat, Login dan Nota tidak diubah kodenya; tampilannya ikut berubah lewat kelas `sk-*` di `index.css`.
  - Belum diuji build penuh dan belum dicoba di HP. Sintaks semua file sudah dicek, dan CSS sudah dipratinjau di browser.
  - Belum ada: mode gelap; halaman Katalog/Jual/Riwayat mungkin masih perlu disesuaikan setelah dilihat langsung di HP.
- **2026-12-02 · Agen 2**: Nota struk 7 cm seperti di repo `eatsago` (v1.2.0).
  - Baru: `src/components/Nota.jsx`, `src/components/NotaDialog.jsx`, `src/lib/ekspor.js`. Diubah: `src/pages/Riwayat.jsx` (tombol Lihat nota), `package.json` (tambah `html-to-image`).
  - Belum ada: logo di kepala nota (sekarang teks "REMBULAN"), nomor nota, ucapan yang bisa diatur dari aplikasi, nota langsung setelah Simpan di halaman Catat Penjualan.
  - Belum diuji build dan belum dicoba di HP.
- **2026-12-02 · agen lain, nama belum tercatat (PR #1 `ui-modern-flat`)**: gaya diubah ke flat modern (tekstur kulit dan jahitan dihapus), halaman Catat Penjualan memakai bar ringkas dan sheet pembayaran, tab tersimpan di URL, konfirmasi keluar, transisi tab. Sudah dibaca Agen 2; tidak bertabrakan dengan nota. Agen ini mohon menuliskan namanya di sini.

## Arsip: perbedaan Rembulan dan Eatsago (saat migrasi dimulai)
| Hal | Rembulan awal | Target (seperti Eatsago) |
|---|---|---|
| Bahasa | JavaScript (`.jsx`, `.js`) | TypeScript (`.tsx`, `.ts`), `tsconfig.json`, `vite.config.ts` |
| Data | diambil langsung di halaman | `src/store/` (zustand) |
| Fungsi bantu | satu berkas `lib/utils.js` | modul terpisah di `src/lib/` |
| Halaman | `Jual.jsx`, `Katalog.jsx`, ... | `JualPage.tsx`, `KatalogPage.tsx`, ..., ditambah `PengaturanPage.tsx` |
| Pengaturan | belum ada | kepala nota dan pilihan tema |
| Notifikasi | `components/toast` buatan sendiri | `sonner` |
| Ekspor | nota PNG | nota PNG + Cadangkan (JSON) + Ekspor Excel |
| README | satu versi | log versi per rilis |

Catatan: Eatsago punya Kunci PIN. Rembulan sudah punya login Supabase, jadi PIN tidak dipasang kecuali pemilik repo memintanya.
