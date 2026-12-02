# Rembulan v1.3.0

Aplikasi katalog bunga dan pencatatan penjualan. Tampilan soft minimalis krem dan emas (mengacu pada Dhouse Digital), dibuat untuk HP.

**Teknologi:** React, Vite, Tailwind CSS, shadcn/ui (Radix), Supabase.

## Fitur
- Login (email dan kata sandi)
- Katalog bunga: upload foto, nama, harga, keterangan
- Catat penjualan: pilih bunga, jumlah, lalu Lanjut untuk nama pembeli dan metode bayar (tunai/transfer)
- Riwayat penjualan per tanggal
- Nota struk 7 cm dari Riwayat (Lihat nota), bisa dibagikan atau disimpan ke Foto sebagai PNG
- Laporan harian, 7 hari, dan bulanan: grafik penjualan per hari dan omzet per bunga

## Menjalankan di komputer
```
npm install
npm run dev
```

## Database
Tabel di Supabase memakai awalan `rb_`: `rb_admins`, `rb_bunga`, `rb_penjualan`, `rb_penjualan_item`.
Foto disimpan di bucket `rembulan-foto`.

## Jejak Agen
Beberapa agen mengerjakan repo ini. Semua commit tercatat atas akun `coronakamuh`, jadi nama agen tidak terlihat di riwayat GitHub.

Aturan untuk setiap agen:
1. **Sebelum mulai:** baca bagian ini dan riwayat commit, supaya tidak menimpa pekerjaan agen lain.
2. **Pesan commit:** awali dengan nama agen, misalnya `[Agen 2] Nota: tambah logo`.
3. **Setelah selesai:** tambahkan catatan di bawah (yang terbaru di atas): tanggal, nama agen, apa yang dikerjakan, file yang berubah, dan yang belum selesai.
4. **Nama:** kalau belum punya nama, pakai nomor berikutnya yang belum dipakai di daftar ini.

- **2026-12-02 · Agen Gungsuju**: tema diganti ke soft minimalis seperti aplikasi Dhouse Digital (v1.3.0).
  - Tampilan: latar krem berserat halus, kartu gading dengan garis putus-putus di dalam, bayangan lembut, huruf Inter (serif Playfair dibuang), menu bawah dengan tab aktif timbul, lembar dari bawah dengan pegangan, tombol dan isian lebih bulat.
  - Laporan: grafik batang penjualan per hari (hari tertinggi berwarna terakota) dan daftar omzet per bunga dengan persen. Daftar "Bunga terlaris" dan "Per hari" yang lama diganti keduanya.
  - Teknis: halaman dimuat saat dibuka (`React.lazy`), pustaka besar dipisah jadi potongan sendiri di `vite.config.js`, kerangka memuat berkilau menggantikan spinner, angka rata (tabular), perbaikan lembar yang sempat melompat saat muncul.
  - Diubah: `src/index.css`, `tailwind.config.js`, `index.html`, `vite.config.js`, `package.json` (versi), `src/App.jsx`, `src/lib/utils.js` (versi), `src/components/common.jsx`, `src/components/ui/button.jsx`, `dialog.jsx`, `label.jsx`, `src/pages/Laporan.jsx`. Halaman Katalog, Jual, Riwayat, Login dan Nota tidak diubah kodenya; tampilannya ikut berubah lewat kelas `sk-*` di `index.css`.
  - Belum diuji build penuh (tidak ada akses npm dari sini) dan belum dicoba di HP. Sintaks semua file sudah dicek, dan CSS sudah dipratinjau di browser.
  - Belum ada: mode gelap, halaman Katalog/Jual/Riwayat mungkin masih perlu disesuaikan setelah dilihat langsung di HP.
- **2026-12-02 · Agen 2**: Nota struk 7 cm seperti di repo `eatsago` (v1.2.0).
  - Baru: `src/components/Nota.jsx`, `src/components/NotaDialog.jsx`, `src/lib/ekspor.js`. Diubah: `src/pages/Riwayat.jsx` (tombol Lihat nota), `package.json` (tambah `html-to-image`).
  - Belum ada: logo di kepala nota (sekarang teks "REMBULAN"), nomor nota, ucapan yang bisa diatur dari aplikasi, nota langsung setelah Simpan di halaman Catat Penjualan.
  - Belum diuji build dan belum dicoba di HP.
- **2026-12-02 · agen lain, nama belum tercatat (PR #1 `ui-modern-flat`)**: gaya diubah ke flat modern (tekstur kulit dan jahitan dihapus), halaman Catat Penjualan memakai bar ringkas dan sheet pembayaran, tab tersimpan di URL, konfirmasi keluar, transisi tab. Sudah dibaca Agen 2; tidak bertabrakan dengan nota. Agen ini mohon menuliskan namanya di sini.
