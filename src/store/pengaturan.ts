import { create } from "zustand";
import { supabase } from "@/lib/supabase";
import type { Pengaturan } from "@/lib/tipe";
import { cariTema, terapkanTema } from "@/lib/tema";

/**
 * Pengaturan aplikasi (kepala nota, logo, dan tema).
 * Sumber utama: tabel Supabase `rb_pengaturan` (satu baris, id = 1), jadi sama di semua perangkat.
 * localStorage dipakai sebagai salinan di perangkat supaya aplikasi langsung tampil benar saat dibuka
 * dan tetap jalan saat offline.
 */
const KUNCI = "rembulan:pengaturan";
const TABEL = "rb_pengaturan";

/** Nilai bawaan sama dengan teks nota sebelum ada halaman Pengaturan. */
export const PENGATURAN_BAWAAN: Pengaturan = {
  namaUsaha: "REMBULAN",
  alamat: "Katalog & Penjualan Bunga",
  ucapan: "Terima kasih\nSelamat menikmati bunganya",
  logo: null,
  tema: "krem",
};

/** Rapikan data mentah (dari localStorage atau server) menjadi Pengaturan yang valid. */
function bersihkan(data: Partial<Pengaturan> | null | undefined): Pengaturan {
  const d = data ?? {};
  return {
    namaUsaha: typeof d.namaUsaha === "string" ? d.namaUsaha : PENGATURAN_BAWAAN.namaUsaha,
    alamat: typeof d.alamat === "string" ? d.alamat : PENGATURAN_BAWAAN.alamat,
    ucapan: typeof d.ucapan === "string" ? d.ucapan : PENGATURAN_BAWAAN.ucapan,
    logo: typeof d.logo === "string" ? d.logo : null,
    tema: cariTema(d.tema).id,
  };
}

function baca(): Pengaturan {
  try {
    const mentah = localStorage.getItem(KUNCI);
    if (!mentah) return { ...PENGATURAN_BAWAAN };
    return bersihkan(JSON.parse(mentah) as Partial<Pengaturan>);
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

/* ---------- Sinkron ke Supabase ---------- */

/** true selama ada perubahan di perangkat ini yang belum berhasil terkirim ke server. */
let belumTerkirim = false;
let versiKirim = 0;
let timerKirim: ReturnType<typeof setTimeout> | undefined;

async function kirim(p: Pengaturan): Promise<boolean> {
  const { error } = await supabase.from(TABEL).upsert({ id: 1, data: p, updated_at: new Date().toISOString() });
  return !error;
}

/** Kirim ke server setelah jeda singkat, supaya mengetik tidak mengirim berkali-kali. */
function jadwalkanKirim(p: Pengaturan) {
  belumTerkirim = true;
  const versi = ++versiKirim;
  clearTimeout(timerKirim);
  timerKirim = setTimeout(async () => {
    const ok = await kirim(p);
    if (ok && versi === versiKirim) belumTerkirim = false;
  }, 500);
}

interface StatePengaturan {
  pengaturan: Pengaturan;
  /** Simpan sebagian atau seluruh pengaturan. Mengembalikan false kalau gagal tersimpan di perangkat. Pengiriman ke server berjalan di latar. */
  simpan: (bagian: Partial<Pengaturan>) => boolean;
  /** Kembalikan semua ke nilai bawaan. */
  setelUlang: () => boolean;
  /**
   * Samakan dengan server. Kalau server sudah punya pengaturan, itu yang dipakai.
   * Kalau server belum punya dan pengaturan perangkat ini sudah diubah dari bawaan, perangkat ini yang dikirim.
   */
  sinkron: () => Promise<void>;
}

export const usePengaturan = create<StatePengaturan>((set, get) => ({
  pengaturan: baca(),

  simpan: (bagian) => {
    const baru: Pengaturan = { ...get().pengaturan, ...bagian };
    set({ pengaturan: baru });
    terapkanTema(baru.tema);
    jadwalkanKirim(baru);
    return tulis(baru);
  },

  setelUlang: () => {
    const baru = { ...PENGATURAN_BAWAAN };
    set({ pengaturan: baru });
    terapkanTema(baru.tema);
    jadwalkanKirim(baru);
    return tulis(baru);
  },

  async sinkron() {
    // Ada perubahan lokal yang belum sampai ke server (mis. sempat offline): kirim dulu, jangan ditimpa.
    if (belumTerkirim) {
      if (await kirim(get().pengaturan)) belumTerkirim = false;
      return;
    }

    const { data, error } = await supabase.from(TABEL).select("data").eq("id", 1).maybeSingle();
    if (error) return;

    if (!data) {
      // Server belum punya: bawa pengaturan perangkat ini, tapi hanya kalau memang sudah diubah.
      const lokal = get().pengaturan;
      if (JSON.stringify(lokal) !== JSON.stringify(PENGATURAN_BAWAAN)) await kirim(lokal);
      return;
    }

    const baru = bersihkan(data.data as Partial<Pengaturan>);
    if (JSON.stringify(baru) === JSON.stringify(get().pengaturan)) return;
    set({ pengaturan: baru });
    terapkanTema(baru.tema);
    tulis(baru);
  },
}));

// Sinkron otomatis begitu ada sesi login (saat aplikasi dibuka atau setelah login).
supabase.auth.onAuthStateChange((event, sesi) => {
  if (sesi && (event === "INITIAL_SESSION" || event === "SIGNED_IN")) {
    // Ditunda supaya tidak memanggil Supabase di dalam callback auth.
    setTimeout(() => {
      void usePengaturan.getState().sinkron();
    }, 0);
  }
});
