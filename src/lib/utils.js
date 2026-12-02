import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const APP_VERSION = "v1.1.0";
export const APP_NAME = "Rembulan";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/* ---------- Rupiah ---------- */
export function rupiah(n) {
  const v = Math.round(Number(n) || 0);
  return "Rp " + v.toLocaleString("id-ID");
}

// "12500" -> "12.500"
export function formatTitik(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString("id-ID");
}

// "12.500" -> 12500
export function bacaAngka(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

/* ---------- Tanggal (zona WIB) ---------- */
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const BULAN_PANJANG = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function hariIni() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

function bagian(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}

// "2026-12-02" -> "Rabu, 02-Des-26"
export function tanggalPendek(iso) {
  if (!iso) return "";
  const { y, m, d } = bagian(iso);
  const hari = HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${hari}, ${String(d).padStart(2, "0")}-${BULAN[m - 1]}-${String(y).slice(2)}`;
}

export function namaBulan(iso) {
  const { y, m } = bagian(iso);
  return `${BULAN_PANJANG[m - 1]} ${y}`;
}

export function tambahHari(iso, n) {
  const { y, m, d } = bagian(iso);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

export function awalBulan(iso) {
  return iso.slice(0, 8) + "01";
}

export function akhirBulan(iso) {
  const { y, m } = bagian(iso);
  const dt = new Date(Date.UTC(y, m, 0));
  return dt.toISOString().slice(0, 10);
}

export function geserBulan(iso, n) {
  const { y, m } = bagian(iso);
  const dt = new Date(Date.UTC(y, m - 1 + n, 1));
  return dt.toISOString().slice(0, 10);
}

/* ---------- Foto: perkecil sebelum diunggah ---------- */
export function perkecilFoto(file, maxSisi = 1000, kualitas = 0.82) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const skala = Math.min(1, maxSisi / Math.max(img.width, img.height));
      const w = Math.round(img.width * skala);
      const h = Math.round(img.height * skala);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (blob) resolve(blob);
          else reject(new Error("Gagal memproses foto"));
        },
        "image/jpeg",
        kualitas
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Foto tidak bisa dibaca"));
    };
    img.src = url;
  });
}
