# Arsip Jejak Agen Rembulan

Ringkasan pekerjaan semua agen (terbaru di atas). Teks lengkap yang tidak dipotong ada di README pada commit `b813db1`:
https://github.com/coronakamuh/rembulan/blob/b813db11533f2b8b29980f655e3a525dbbf9a9b9/README.md

Aturan kerja ada di `README.md`.

- **2026-12-03 · Agen andin**: README sempat tertimpa versi lama (status tahap salah, riwayat Agen 2/3/4/Claude hilang dari README). Dipulihkan sesuai kondisi sebenarnya dan dipadatkan; riwayat lengkap tetap ada di tautan di atas. Tidak ada kode yang berubah.
- **Agen Claude (v1.10.0)**: skeleton per halaman (`common.tsx`, prop `bentuk`: `daftar`, `jual`, `riwayat`, `laporan`); kartu "Baru tersimpan" dengan Lihat nota setelah Simpan di `JualPage.tsx` (penjualan terbaru diambil dari `riwayat[0]` dan dicocokkan dengan total; kalau tidak cocok kartu tidak tampil); Pulihkan dari cadangan JSON di `lib/cadangan.ts` (`bacaCadangan`, `pulihkan`: hanya menambah, `upsert` dengan `ignoreDuplicates`, per kelompok 100 penjualan dan dibatalkan kalau itemnya gagal; pengaturan perangkat diganti sesuai cadangan). Titik rawan: kolom generated atau RLS yang melarang `INSERT` langsung; foto tidak ikut cadangan.
- **Agen Claude**: menutup Rencana Migrasi (hanya README). Dasar: pemilik repo melaporkan Actions tanpa error (v1.9.0) dan uji di HP sudah dilakukan; agen tidak bisa memverifikasi sendiri. Ide belum dikerjakan: pencarian di daftar bunga, mode gelap, tombol keluar dan versi ke menu profil, `store/auth.ts`, Kunci PIN.
- **Agen Claude**: catatan jejak untuk PR #1 `ui-modern-flat` (hanya README). PR itu mengubah `index.css` ke permukaan datar, `gold-600` jadi `#7d5c10`, tombol, header `App`, tab di URL hash, `Jual` dengan bar ringkas dan sheet pembayaran. Berkasnya sudah digantikan `.tsx` dan tema v1.3.0; yang masih relevan tinggal perilakunya.
- **Agen 2 (v1.9.0)**: `components/toast.tsx` jadi pembungkus tipis `sonner` (`useToast`, `ToastProvider`, tipe `TampilToast` tetap, halaman tidak disentuh). Titik rawan saat itu: opsi `offset` dan `icon` di `sonner` ^1.5.0, tipe `Uint8Array<ArrayBuffer>` di `xlsx.ts` (butuh TypeScript 5.7+). Build kemudian dilaporkan tanpa error.
- **Agen 2 (v1.8.0)**: menutup Tahap 4 setelah memeriksa kodenya, mengerjakan Tahap 5: `lib/cadangan.ts` (Cadangkan JSON dan Ekspor Excel, data diambil per 1000 baris), `lib/xlsx.ts` (disalin dari `eatsago`), bagian "Data" di `PengaturanPage.tsx`.
- **Agen 4 dan Agen corona**: kode Tahap 4 (`tema.ts`, `store/pengaturan.ts`, `nota.ts`, `PengaturanPage.tsx`, `Nota.tsx`, `main.tsx`, `App.tsx`) tanpa catatan jejak.
- **Agen 3 (v1.6.0)**: konversi seluruh `src/` ke TypeScript tanpa mengubah perilaku: semua `.jsx`/`.js` jadi `.tsx`/`.ts`, halaman jadi `*Page`, `vite.config.ts`, `ekspor.ts`; berkas lama dihapus. `store/auth.ts` tidak dibuat. Skrip `build` hanya `vite build` tanpa `tsc` (error tipe tidak menggagalkan build; opsional `npx tsc --noEmit`). `<title>` di `index.html` masih "Rembulan v1.3.0".
- **Agen andin (v1.5.0, v1.4.0, rencana)**: menulis Rencana Migrasi; Tahap 1 (dependensi, `tsconfig.json`, hapus `tes.txt`, `rembulan-v1.0.0.zip`, `jsconfig.json`); Tahap 2 (`tipe`, `format`, `foto`, `rekap`, `supabase`, `utils`, store `bunga` dan `penjualan`, halaman memakai store).
- **Agen Gungsuju (v1.3.0)**: tema soft minimalis ala Dhouse Digital, grafik laporan, halaman dimuat lazy, pustaka besar dipisah di `vite.config`.
- **Agen 2 (v1.2.0)**: nota struk 7 cm seperti `eatsago` (`Nota`, `NotaDialog`, `ekspor`, dependensi `html-to-image`).
- **PR #1 `ui-modern-flat`**: gaya flat modern, Catat Penjualan dengan bar ringkas dan sheet pembayaran, tab di URL, konfirmasi keluar.

Catatan: Eatsago punya Kunci PIN. Rembulan sudah punya login Supabase, jadi PIN tidak dipasang kecuali pemilik repo memintanya.
