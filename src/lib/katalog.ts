import { bacaAngka, hurufAwalKata } from "@/lib/format";
import { useBunga } from "@/store/bunga";

/** Bouquet dari sebuah pesanan atau nota. Harga berupa teks berformat titik ("12.500"). */
export interface BouquetUntukKatalog {
  nama: string;
  harga: string;
}

/**
 * Masukkan bouquet yang namanya belum ada ke katalog (tanpa foto, harga dari pesanan atau nota).
 * Nama dibandingkan tanpa peduli huruf besar/kecil; bunga yang sudah ada tidak diubah.
 * Gagal di sini tidak boleh menggagalkan penjualan atau perubahan nota, jadi semua error ditelan.
 * Mengembalikan jumlah bunga baru yang masuk katalog.
 */
export async function masukKeKatalog(items: BouquetUntukKatalog[]): Promise<number> {
  let baru = 0;
  try {
    const { muat, simpan } = useBunga.getState();
    // Muat ulang dulu supaya perbandingan memakai katalog terbaru; kalau gagal, jangan menambah (bisa dobel).
    if (!(await muat())) return 0;
    const kunci = (s: string) => s.trim().toLowerCase();
    const sudah = new Set((useBunga.getState().daftar ?? []).map((b) => kunci(b.nama)));
    for (const b of items) {
      const nama = hurufAwalKata(b.nama.trim());
      if (nama === "" || sudah.has(kunci(nama))) continue;
      sudah.add(kunci(nama));
      await simpan({
        nama,
        harga: bacaAngka(b.harga),
        keterangan: null,
        fotoLama: null,
        fotoBaru: null,
        hapusFoto: false,
      });
      baru += 1;
    }
  } catch {
    // sengaja diabaikan, lihat catatan di atas
  }
  return baru;
}
