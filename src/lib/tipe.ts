/** Tipe data Rembulan. Bentuknya mengikuti tabel Supabase `rb_*`. */

/** Kolom numeric dari Supabase bisa datang sebagai angka atau teks. */
export type Uang = number | string;

export type Metode = "tunai" | "transfer";

/** Status pembayaran satu penjualan, dihitung dari total dan jumlah dibayar (lihat `lib/bayar.ts`). */
export type StatusBayar = "belum" | "dp" | "lunas";

/** Baris tabel `rb_bunga`. */
export interface Bunga {
  id: string;
  nama: string;
  harga: Uang;
  keterangan: string | null;
  foto_path: string | null;
}

/** Baris tabel `rb_penjualan_item`. `catatan` baru ada sejak v1.11.0. `bunga_id` kosong untuk bouquet bebas. */
export interface PenjualanItem {
  id: string;
  bunga_id?: string | null;
  nama_bunga: string;
  jumlah: number;
  harga: Uang;
  subtotal: Uang;
  catatan?: string | null;
}

/**
 * Baris tabel `rb_penjualan` beserta item-nya. `no_hp` baru ada sejak v1.11.0, `dibayar` sejak v1.14.0 (kosong = lunas),
 * `diubah_at` sejak v1.15.0 (kosong = belum pernah diubah).
 */
export interface Penjualan {
  id: string;
  tanggal: string; // YYYY-MM-DD (WIB)
  created_at: string;
  diubah_at?: string | null;
  pembeli: string | null;
  no_hp?: string | null;
  metode: Metode;
  total: Uang;
  dibayar?: Uang | null;
  rb_penjualan_item: PenjualanItem[];
}

/** Bentuk ringkas penjualan yang dipakai Laporan. */
export interface LaporanItem {
  nama_bunga: string;
  jumlah: number;
  subtotal: Uang;
}

export interface LaporanRow {
  id: string;
  tanggal: string;
  metode: Metode;
  total: Uang;
  dibayar?: Uang | null;
  rb_penjualan_item: LaporanItem[];
}

/** Item yang dikirim ke fungsi database `rb_simpan_penjualan` (lama, berbasis katalog). */
export interface ItemKeranjang {
  bunga_id: string;
  jumlah: number;
}

/** Masukan untuk menyimpan bunga (baru jika `id` kosong). */
export interface InputBunga {
  id?: string;
  nama: string;
  harga: number;
  keterangan: string | null;
  fotoLama: string | null;
  fotoBaru: Blob | null;
  hapusFoto: boolean;
}

/** Satu bouquet dalam pesanan (bebas, tidak harus ada di katalog). `harga` per satuan; subtotal = harga x jumlah. */
export interface InputBouquet {
  nama: string;
  harga: number;
  jumlah: number;
  catatan: string | null;
  /** Hanya dipakai saat mengubah nota: bunga katalog asal item (dipertahankan kalau masih ada). */
  bungaId?: string | null;
}

/** Masukan untuk menyimpan satu pesanan: satu pembeli, satu atau lebih bouquet. `dibayar` = jumlah yang sudah dibayar (0 = belum lunas). */
export interface InputPenjualan {
  pembeli: string;
  noHp: string;
  metode: Metode;
  dibayar: number;
  items: InputBouquet[];
}

/** Masukan untuk mengubah nota yang sudah tersimpan. Id, tanggal, dan jam nota tidak berubah. */
export interface InputUbahPenjualan extends InputPenjualan {
  id: string;
}

/** Penjualan dikelompokkan per tanggal (halaman Riwayat). */
export interface KelompokTanggal {
  tanggal: string;
  daftar: Penjualan[];
  total: number;
}

/** Hasil hitung Laporan. */
export interface HariLaporan {
  tanggal: string;
  nota: number;
  total: number;
}

export interface BungaLaporan {
  nama: string;
  jumlah: number;
  total: number;
}

/** `tunai` dan `transfer` = uang yang sudah diterima; `belum` = sisa yang belum dibayar. */
export interface Ringkasan {
  omzet: number;
  tunai: number;
  transfer: number;
  belum: number;
  qty: number;
  nota: number;
  bunga: BungaLaporan[];
  perHari: Record<string, HariLaporan>;
}

export interface Grafik {
  deret: HariLaporan[];
  maks: number;
  hariTop: HariLaporan;
}

/** Pilihan tema tampilan. `krem` adalah tema bawaan (krem dan emas); `lembut` = Biru Lembut (lihat `src/styles/lembut.css`). */
export type TemaId = "krem" | "sage" | "mawar" | "lembut";

/** Pengaturan aplikasi (disimpan di perangkat, bukan di Supabase). */
export interface Pengaturan {
  namaUsaha: string;
  alamat: string;
  ucapan: string;
  /** Logo nota sebagai data URL (JPEG kecil), atau null jika tidak ada. */
  logo: string | null;
  tema: TemaId;
}
