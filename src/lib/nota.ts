import { LOGO_BAWAAN } from "@/lib/logo";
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

/**
 * Logo yang dipakai di kepala aplikasi dan nota: logo kustom dari Pengaturan kalau ada, kalau tidak
 * logo bawaan. Logo kustom lama berformat JPEG (berlatar gelap atau putih, tersimpan sebelum v1.12.1)
 * diabaikan supaya tidak muncul sebagai kotak; logo kustom baru berformat PNG.
 */
export function logoDipakai(logo: string | null): string {
  return logo && !logo.startsWith("data:image/jpeg") ? logo : LOGO_BAWAAN;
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
    logo: logoDipakai(p.logo),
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

/**
 * Perkecil logo (sisi terpanjang `maxSisi` px) dan simpan sebagai PNG supaya latar transparan
 * tetap transparan. Beda dengan foto bunga (JPEG, latar putih): logo tidak diberi latar apa pun.
 */
function perkecilLogo(file: Blob, maxSisi = 480): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const skala = Math.min(1, maxSisi / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * skala));
      const h = Math.max(1, Math.round(img.height * skala));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Logo tidak bisa diproses"));
        return;
      }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (blob) resolve(blob);
          else reject(new Error("Gagal memproses logo"));
        },
        "image/png"
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Logo tidak bisa dibaca"));
    };
    img.src = url;
  });
}

/** Ubah berkas logo jadi PNG kecil (transparansi dipertahankan) berbentuk data URL untuk disimpan di perangkat. */
export async function logoDariFile(file: Blob): Promise<string> {
  return blobKeDataUrl(await perkecilLogo(file));
}
