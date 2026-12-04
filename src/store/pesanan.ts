import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { formatTitik } from "@/lib/format";
import type { Metode, StatusBayar } from "@/lib/tipe";

export const MAKS_JUMLAH = 99;

/** Satu bouquet yang sudah masuk ke pesanan. Harga disimpan sebagai teks berformat titik ("12.500"). */
export interface Bouquet {
  kunci: number;
  nama: string;
  harga: string;
  catatan: string;
  jumlah: number;
}

/** Isian bouquet yang sedang dikerjakan di layar. */
export interface Draf {
  nama: string;
  harga: string;
  catatan: string;
  jumlah: number;
}

export const drafKosong = (): Draf => ({ nama: "", harga: "", catatan: "", jumlah: 1 });

/** Kunci unik untuk bouquet baru. Dihitung dari daftar yang ada karena daftar bisa dipulihkan dari penyimpanan. */
export function kunciBaru(daftar: Bouquet[]): number {
  return daftar.reduce((maks, b) => Math.max(maks, b.kunci), 0) + 1;
}

interface Isi {
  daftar: Bouquet[];
  draf: Draf;
  /** Kunci bouquet yang sedang diubah; `null` = sedang mengisi bouquet baru. */
  sedangUbah: number | null;
  /** Kolom catatan disembunyikan dulu; terbuka saat tombol "+ Catatan" diketuk atau catatan sudah terisi. */
  bukaCatatan: boolean;
  pembeli: string;
  noHp: string;
  /** Metode bayar; dipakai kalau status `dp` atau `lunas`. */
  metode: Metode;
  /** Status pembayaran pesanan ini. Bawaan `belum`. */
  status: StatusBayar;
  /** Jumlah DP sebagai teks berformat titik; dipakai kalau status `dp`. */
  dp: string;
}

interface Pesanan extends Isi {
  ubah: (bagian: Partial<Isi>) => void;
  ubahDraf: (bagian: Partial<Draf>) => void;
  /** Kosongkan isian bouquet di layar (daftar pesanan tetap). */
  kosongkanForm: () => void;
  /** Kosongkan semuanya: daftar, isian, pembeli, No. HP, status dan metode bayar. */
  reset: () => void;
  /**
   * Tambahkan satu bunga dari Katalog ke pesanan (jumlah 1; kalau sudah ada, jumlahnya naik satu).
   * Mengembalikan `false` kalau harga bunga belum diisi.
   */
  tambahDariKatalog: (nama: string, harga: number | string) => boolean;
}

const awal = (): Isi => ({
  daftar: [],
  draf: drafKosong(),
  sedangUbah: null,
  bukaCatatan: false,
  pembeli: "",
  noHp: "",
  metode: "tunai",
  status: "belum",
  dp: "",
});

/**
 * Pesanan yang sedang dicatat. Disimpan di store (dan `localStorage` perangkat) supaya tidak hilang
 * saat pindah tab atau aplikasi ditutup sebelum sempat disimpan.
 */
export const usePesanan = create<Pesanan>()(
  persist(
    (set, get) => ({
      ...awal(),
      ubah: (bagian) => set(bagian),
      ubahDraf: (bagian) => set((s) => ({ draf: { ...s.draf, ...bagian } })),
      kosongkanForm: () => set({ draf: drafKosong(), sedangUbah: null, bukaCatatan: false }),
      reset: () => set(awal()),
      tambahDariKatalog: (nama, harga) => {
        const angka = Math.round(Number(harga));
        if (!Number.isFinite(angka) || angka <= 0) return false;
        const teksHarga = formatTitik(String(angka));
        const namaFix = nama.trim();
        const { daftar } = get();
        const ada = daftar.find((b) => b.nama === namaFix && b.harga === teksHarga && b.catatan === "");
        if (ada) {
          set({
            daftar: daftar.map((b) =>
              b.kunci === ada.kunci ? { ...b, jumlah: Math.min(MAKS_JUMLAH, b.jumlah + 1) } : b
            ),
          });
        } else {
          set({
            daftar: [...daftar, { kunci: kunciBaru(daftar), nama: namaFix, harga: teksHarga, catatan: "", jumlah: 1 }],
          });
        }
        return true;
      },
    }),
    {
      name: "rembulan-pesanan",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        daftar: s.daftar,
        draf: s.draf,
        sedangUbah: s.sedangUbah,
        bukaCatatan: s.bukaCatatan,
        pembeli: s.pembeli,
        noHp: s.noHp,
        metode: s.metode,
        status: s.status,
        dp: s.dp,
      }),
    }
  )
);
