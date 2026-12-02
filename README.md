# Rembulan v1.2.0

Aplikasi katalog bunga dan pencatatan penjualan. Tampilan skeuomorphism krem dan emas, dibuat untuk HP.

**Teknologi:** React, Vite, Tailwind CSS, shadcn/ui (Radix), Supabase.

## Fitur
- Login (email dan kata sandi)
- Katalog bunga: upload foto, nama, harga, keterangan
- Catat penjualan: pilih bunga, jumlah, nama pembeli, metode bayar (tunai/transfer)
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
