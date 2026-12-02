import { perkecilFoto } from "@/lib/foto";
import type { Pengaturan, Penjualan } from "@/lib/tipe";

/** Nama cadangan kalau kolom nama usaha dikosongkan di Pengaturan. */
const NAMA_CADANGAN = "REMBULAN";

/**
 * Nomor nota diturunkan dari tanggal dan id penjualan, jadi tidak perlu kolom baru
 * di Supabase. Contoh: RB-20261202-A1B2.
 */
export function nomorNota(p: Pick<Penjualan, "id" | "tanggal">): string {
  const tgl = String(p.tanggal || "").replace(/-/g, "");
  const kode = String(p.id || "").replace(/-/g, "").slice(0, 4).toUpperCase();
  return `RB-${tgl}-${kode}`;
}

/** Isi kepala dan kaki nota yang sudah dirapikan, siap ditampilkan. */
export interface KepalaNota {
  nama: string;
  alamat: string;
  ucapan: string;
  logo: string | null;
}

export function kepalaNota(p: Pengaturan): KepalaNota {
  return {
    nama: (p.namaUsaha.trim() || NAMA_CADANGAN).toUpperCase(),
    alamat: p.alamat.trim(),
    ucapan: p.ucapan.trim(),
    logo: p.logo,
  };
}

function blobKeDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const baca = new FileReader();
    baca.onload = () => resolve(String(baca.result));
    baca.onerror = () => reject(new Error("Logo tidak bisa dibaca"));
    baca.readAsDataURL(blob);
  });
}

/** Perkecil gambar logo (sisi terpanjang 240 px) lalu ubah jadi data URL untuk disimpan di perangkat. */
export async function logoDariFile(file: Blob): Promise<string> {
  const kecil = await perkecilFoto(file, 240, 0.85);
  return blobKeDataUrl(kecil);
}
