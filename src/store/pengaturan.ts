import { create } from "zustand";
import type { Pengaturan } from "@/lib/tipe";
import { cariTema, terapkanTema } from "@/lib/tema";

/**
 * Pengaturan aplikasi (kepala nota dan tema).
 * Disimpan di localStorage perangkat ini, bukan di Supabase, supaya struktur tabel `rb_*` tidak berubah.
 * Akibatnya pengaturan tidak otomatis ikut ke HP lain.
 */
const KUNCI = "rembulan:pengaturan";

/** Nilai bawaan sama dengan teks nota sebelum ada halaman Pengaturan. */
export const PENGATURAN_BAWAAN: Pengaturan = {
  namaUsaha: "REMBULAN",
  alamat: "Katalog & Penjualan Bunga",
  ucapan: "Terima kasih\nSelamat menikmati bunganya",
  logo: null,
  tema: "krem",
};

function baca(): Pengaturan {
  try {
    const mentah = localStorage.getItem(KUNCI);
    if (!mentah) return { ...PENGATURAN_BAWAAN };
    const data = JSON.parse(mentah) as Partial<Pengaturan>;
    return {
      namaUsaha: typeof data.namaUsaha === "string" ? data.namaUsaha : PENGATURAN_BAWAAN.namaUsaha,
      alamat: typeof data.alamat === "string" ? data.alamat : PENGATURAN_BAWAAN.alamat,
      ucapan: typeof data.ucapan === "string" ? data.ucapan : PENGATURAN_BAWAAN.ucapan,
      logo: typeof data.logo === "string" ? data.logo : null,
      tema: cariTema(data.tema).id,
    };
  } catch {
    return { ...PENGATURAN_BAWAAN };
  }
}

/** Mengembalikan false kalau penyimpanan gagal (mis. penuh atau diblokir). */
function tulis(p: Pengaturan): boolean {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

interface StatePengaturan {
  pengaturan: Pengaturan;
  /** Simpan sebagian atau seluruh pengaturan. Mengembalikan false kalau gagal tersimpan di perangkat. */
  simpan: (bagian: Partial<Pengaturan>) => boolean;
  /** Kembalikan semua ke nilai bawaan. */
  setelUlang: () => boolean;
}

export const usePengaturan = create<StatePengaturan>((set, get) => ({
  pengaturan: baca(),
  simpan: (bagian) => {
    const baru: Pengaturan = { ...get().pengaturan, ...bagian };
    set({ pengaturan: baru });
    terapkanTema(baru.tema);
    return tulis(baru);
  },
  setelUlang: () => {
    const baru = { ...PENGATURAN_BAWAAN };
    set({ pengaturan: baru });
    terapkanTema(baru.tema);
    return tulis(baru);
  },
}));
