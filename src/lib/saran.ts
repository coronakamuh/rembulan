import type { Bunga, Penjualan } from "@/lib/tipe";

/** Satu saran nama bunga untuk kolom nama di halaman Jual. */
export interface SaranNama {
  nama: string;
  /** Harga satuan; 0 kalau tidak diketahui. */
  harga: number;
  asal: "katalog" | "riwayat";
}

const MAKS_SARAN = 6;

/**
 * Saran nama bunga dari katalog dan dari penjualan sebelumnya (riwayat, terurut dari yang terbaru).
 * Nama yang sama (tanpa peduli huruf besar/kecil) hanya muncul sekali; yang pertama ditemukan menang.
 *  - Kolom kosong: yang terakhir dijual dulu, lalu katalog.
 *  - Ada ketikan: katalog dulu (harganya yang resmi), lalu riwayat. Nama yang diawali ketikan ditaruh di atas
 *    nama yang hanya mengandungnya.
 */
export function saranNama(ketik: string, katalog: Bunga[] | null, riwayat: Penjualan[] | null): SaranNama[] {
  const q = ketik.trim().toLowerCase();
  const sudah = new Set<string>();
  const kumpul: SaranNama[] = [];

  const tambah = (nama: string, harga: unknown, asal: SaranNama["asal"]) => {
    const bersih = nama.trim();
    const kunci = bersih.toLowerCase();
    if (bersih === "" || sudah.has(kunci)) return;
    sudah.add(kunci);
    kumpul.push({ nama: bersih, harga: Number(harga) || 0, asal });
  };
  const dariKatalog = () => (katalog ?? []).forEach((b) => tambah(b.nama, b.harga, "katalog"));
  const dariRiwayat = () =>
    (riwayat ?? []).forEach((p) => p.rb_penjualan_item.forEach((i) => tambah(i.nama_bunga, i.harga, "riwayat")));

  if (q === "") {
    dariRiwayat();
    dariKatalog();
    return kumpul.slice(0, MAKS_SARAN);
  }

  dariKatalog();
  dariRiwayat();
  const cocok = kumpul.filter((s) => s.nama.toLowerCase().includes(q));
  const diawali = cocok.filter((s) => s.nama.toLowerCase().startsWith(q));
  const lainnya = cocok.filter((s) => !s.nama.toLowerCase().startsWith(q));
  return [...diawali, ...lainnya].slice(0, MAKS_SARAN);
}
