import type { StatusBayar, Uang } from "./tipe";

/** Bagian penjualan yang dipakai untuk menghitung pembayaran. */
interface DataBayar {
  total: Uang;
  dibayar?: Uang | null;
}

export const LABEL_STATUS: Record<StatusBayar, string> = {
  belum: "Belum lunas",
  dp: "DP",
  lunas: "Lunas",
};

/** Jumlah yang sudah dibayar. Kolom kosong (penjualan lama) dianggap lunas. */
export function jumlahDibayar(p: DataBayar): number {
  const total = Number(p.total) || 0;
  if (p.dibayar === null || p.dibayar === undefined) return total;
  return Math.min(total, Math.max(0, Number(p.dibayar) || 0));
}

export function sisaBayar(p: DataBayar): number {
  return Math.max(0, (Number(p.total) || 0) - jumlahDibayar(p));
}

/** `belum` = belum dibayar sama sekali, `dp` = dibayar sebagian, `lunas` = sudah penuh. */
export function statusBayar(p: DataBayar): StatusBayar {
  if (sisaBayar(p) <= 0) return "lunas";
  return jumlahDibayar(p) > 0 ? "dp" : "belum";
}
