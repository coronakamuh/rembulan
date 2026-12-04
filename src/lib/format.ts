import type { Uang } from "./tipe";

/* ---------- Rupiah ---------- */
export function rupiah(n: Uang | null | undefined): string {
  const v = Math.round(Number(n) || 0);
  return "Rp " + v.toLocaleString("id-ID");
}

// "12500" -> "12.500"
export function formatTitik(value: unknown): string {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString("id-ID");
}

// "12.500" -> 12500
export function bacaAngka(value: unknown): number {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

/* ---------- Teks ---------- */
// "mawar merah" -> "Mawar Merah": huruf pertama tiap kata jadi besar, huruf lain dibiarkan
export function hurufAwalKata(value: unknown): string {
  return String(value ?? "").replace(/(^|\s)(\S)/gu, (_m, sp: string, ch: string) => sp + ch.toLocaleUpperCase("id-ID"));
}

/* ---------- Tanggal (zona WIB) ---------- */
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const BULAN_PANJANG = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function hariIni(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

function bagian(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}

// "2026-12-02" -> "Rabu, 02-Des-26"
export function tanggalPendek(iso: string | null | undefined): string {
  if (!iso) return "";
  const { y, m, d } = bagian(iso);
  const hari = HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${hari}, ${String(d).padStart(2, "0")}-${BULAN[m - 1]}-${String(y).slice(2)}`;
}

export function namaBulan(iso: string): string {
  const { y, m } = bagian(iso);
  return `${BULAN_PANJANG[m - 1]} ${y}`;
}

export function tambahHari(iso: string, n: number): string {
  const { y, m, d } = bagian(iso);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

export function awalBulan(iso: string): string {
  return iso.slice(0, 8) + "01";
}

export function akhirBulan(iso: string): string {
  const { y, m } = bagian(iso);
  const dt = new Date(Date.UTC(y, m, 0));
  return dt.toISOString().slice(0, 10);
}

export function geserBulan(iso: string, n: number): string {
  const { y, m } = bagian(iso);
  const dt = new Date(Date.UTC(y, m - 1 + n, 1));
  return dt.toISOString().slice(0, 10);
}
