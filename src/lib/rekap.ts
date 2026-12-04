import { jumlahDibayar } from "./bayar";
import { tambahHari } from "./format";
import type { Grafik, KelompokTanggal, LaporanRow, Penjualan, Ringkasan } from "./tipe";

/** Semua tanggal dari awal sampai akhir (termasuk hari tanpa penjualan). */
export function deretTanggal(dari: string, sampai: string): string[] {
  const hasil: string[] = [];
  for (let t = dari; t <= sampai; t = tambahHari(t, 1)) hasil.push(t);
  return hasil;
}

/** Kelompokkan penjualan per tanggal. Data harus sudah terurut menurut tanggal. */
export function kelompokPerTanggal(data: Penjualan[]): KelompokTanggal[] {
  const kelompok: KelompokTanggal[] = [];
  data.forEach((p) => {
    let g = kelompok[kelompok.length - 1];
    if (!g || g.tanggal !== p.tanggal) {
      g = { tanggal: p.tanggal, daftar: [], total: 0 };
      kelompok.push(g);
    }
    g.daftar.push(p);
    g.total += Number(p.total);
  });
  return kelompok;
}

/**
 * Hitung omzet (total semua penjualan), uang yang sudah diterima per metode (tunai/transfer),
 * sisa yang belum dibayar, jumlah terjual, per hari dan per bunga.
 */
export function ringkasLaporan(rows: LaporanRow[]): Ringkasan {
  let omzet = 0;
  let tunai = 0;
  let transfer = 0;
  let belum = 0;
  let qty = 0;
  const perHari: Ringkasan["perHari"] = {};
  const perBunga: Record<string, { nama: string; jumlah: number; total: number }> = {};
  rows.forEach((p) => {
    const t = Number(p.total);
    const bayar = jumlahDibayar(p);
    omzet += t;
    belum += t - bayar;
    if (p.metode === "transfer") transfer += bayar;
    else tunai += bayar;
    perHari[p.tanggal] = perHari[p.tanggal] || { tanggal: p.tanggal, nota: 0, total: 0 };
    perHari[p.tanggal].nota += 1;
    perHari[p.tanggal].total += t;
    p.rb_penjualan_item.forEach((it) => {
      qty += it.jumlah;
      perBunga[it.nama_bunga] = perBunga[it.nama_bunga] || { nama: it.nama_bunga, jumlah: 0, total: 0 };
      perBunga[it.nama_bunga].jumlah += it.jumlah;
      perBunga[it.nama_bunga].total += Number(it.subtotal);
    });
  });
  const bunga = Object.values(perBunga).sort((a, b) => b.total - a.total);
  return { omzet, tunai, transfer, belum, qty, nota: rows.length, bunga, perHari };
}

/** Data grafik: satu batang per hari, hari tertinggi ditandai. */
export function bangunGrafik(ringkas: Ringkasan, dari: string, sampai: string): Grafik {
  const deret = deretTanggal(dari, sampai).map((tgl) => ({
    tanggal: tgl,
    total: ringkas.perHari[tgl]?.total || 0,
    nota: ringkas.perHari[tgl]?.nota || 0,
  }));
  const maks = Math.max(1, ...deret.map((d) => d.total));
  const hariTop = deret.reduce((a, b) => (b.total > a.total ? b : a), deret[0]);
  return { deret, maks, hariTop };
}
