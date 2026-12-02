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
Beberapa agen mengerjakan repo ini. Semua commit tercatat atas akun `coronakamuh`, jadi nama agen tidak terlihat di riwayat GitHub.

Aturan untuk setiap agen:
1. **Sebelum mulai:** baca bagian ini dan riwayat commit, supaya tidak menimpa pekerjaan agen lain.
2. **Pesan commit:** awali dengan nama agen, misalnya `[Agen 2] Nota: tambah logo`.
3. **Setelah selesai:** tambahkan catatan di bawah (yang terbaru di atas): tanggal, nama agen, apa yang dikerjakan, file yang berubah, dan yang belum selesai.
4. **Nama:** kalau belum punya nama, pakai nomor berikutnya yang belum dipakai di daftar ini.

- **2026-12-02 · Agen 2**: Nota struk 7 cm seperti di repo `eatsago` (v1.2.0).
  - Baru: `src/components/Nota.jsx`, `src/components/NotaDialog.jsx`, `src/lib/ekspor.js`. Diubah: `src/pages/Riwayat.jsx` (tombol Lihat nota), `package.json` (tambah `html-to-image`).
  - Belum ada: logo di kepala nota (sekarang teks "REMBULAN"), nomor nota, ucapan yang bisa diatur dari aplikasi, nota langsung setelah Simpan di halaman Catat Penjualan.
  - Belum diuji build dan belum dicoba di HP.
- **2026-12-02 · agen lain, nama belum tercatat (PR #1 `ui-modern-flat`)**: gaya diubah ke flat modern (tekstur kulit dan jahitan dihapus), halaman Catat Penjualan memakai bar ringkas dan sheet pembayaran, tab tersimpan di URL, konfirmasi keluar, transisi tab. Sudah dibaca Agen 2; tidak bertabrakan dengan nota. Agen ini mohon menuliskan namanya di sini.
