# Rembulan v1.2.0

Aplikasi katalog bunga dan pencatatan penjualan. Tampilan modern flat krem dan emas (sebelumnya skeuomorphism), dibuat untuk HP.

**Teknologi:** React, Vite, Tailwind CSS, shadcn/ui (Radix), Supabase.

## Fitur
- Login (email dan kata sandi)
- Katalog bunga: upload foto, nama, harga, keterangan
- Catat penjualan: pilih bunga, jumlah, lalu Lanjut untuk nama pembeli dan metode bayar (tunai/transfer)
- Riwayat penjualan per tanggal
- Nota struk 7 cm dari Riwayat (Lihat nota), bisa dibagikan atau disimpan ke Foto sebagai PNG
- Laporan harian, 7 hari, dan bulanan

## Menjalankan di komputer
```
npm install
npm run dev
```

## Database
Tabel di Supabase memakai awalan `rb_`: `rb_admins`, `rb_bunga`, `rb_penjualan`, `rb_penjualan_item`.
Foto disimpan di bucket `rembulan-foto`.

## Jejak Agen
Beberapa agen mengerjakan repo ini. Baca bagian ini dan riwayat commit sebelum mulai, lalu tambahkan catatan di sini setelah selesai (yang terbaru di atas).

- **2026-12-02 · Agen 2**: Nota struk 7 cm seperti di repo `eatsago` (v1.2.0).
  - Baru: `src/components/Nota.jsx`, `src/components/NotaDialog.jsx`, `src/lib/ekspor.js`. Diubah: `src/pages/Riwayat.jsx` (tombol Lihat nota), `package.json` (tambah `html-to-image`).
  - Belum ada: logo di kepala nota (sekarang teks "REMBULAN"), nomor nota, ucapan yang bisa diatur dari aplikasi, nota langsung setelah Simpan di halaman Catat Penjualan.
  - Belum diuji build dan belum dicoba di HP.
- **2026-12-02 · agen lain (PR #1 `ui-modern-flat`)**: gaya diubah ke flat modern (tekstur kulit dan jahitan dihapus), halaman Catat Penjualan memakai bar ringkas dan sheet pembayaran, tab tersimpan di URL, konfirmasi keluar, transisi tab. Sudah dibaca Agen 2; tidak bertabrakan dengan nota.
