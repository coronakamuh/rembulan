import { create } from "zustand";
import { supabase } from "@/lib/supabase";
import type { InputPenjualan, InputUbahPenjualan, LaporanRow, Metode, Penjualan, Uang } from "@/lib/tipe";

interface PenjualanState {
  /** Riwayat 150 penjualan terakhir. `null` = belum dimuat. */
  riwayat: Penjualan[] | null;
  /** Data laporan untuk rentang terakhir yang diminta. `null` = sedang dimuat. */
  laporan: LaporanRow[] | null;
  muatRiwayat: () => Promise<boolean>;
  muatLaporan: (dari: string, sampai: string) => Promise<boolean>;
  /** Simpan satu pesanan (satu pembeli, satu atau lebih bouquet) lewat fungsi database `rb_simpan_pesanan`. Melempar error kalau gagal. */
  simpan: (input: InputPenjualan) => Promise<void>;
  /** Ubah nota yang sudah tersimpan lewat fungsi database `rb_ubah_pesanan` (satu transaksi), lalu muat ulang riwayat. Melempar error kalau gagal. */
  ubah: (input: InputUbahPenjualan) => Promise<void>;
  /** Tandai satu penjualan lunas (dibayar = total) dengan metode pelunasan, lalu muat ulang riwayat. Melempar error kalau gagal. */
  lunasi: (id: string, total: Uang, metode: Metode) => Promise<void>;
  /** Hapus satu penjualan lalu muat ulang riwayat. Melempar error kalau gagal. */
  hapus: (id: string) => Promise<void>;
}

// Penanda permintaan laporan terbaru, supaya jawaban lama tidak menimpa yang baru.
let urutanLaporan = 0;

export const usePenjualan = create<PenjualanState>((set, get) => ({
  riwayat: null,
  laporan: null,

  async muatRiwayat() {
    const { data, error } = await supabase
      .from("rb_penjualan")
      .select("*, rb_penjualan_item(*)")
      .order("tanggal", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(150);
    if (error) {
      if (get().riwayat === null) set({ riwayat: [] });
      return false;
    }
    set({ riwayat: data as Penjualan[] });
    return true;
  },

  async muatLaporan(dari, sampai) {
    const urutan = ++urutanLaporan;
    set({ laporan: null });
    const { data, error } = await supabase
      .from("rb_penjualan")
      .select("id, tanggal, metode, total, dibayar, rb_penjualan_item(nama_bunga, jumlah, subtotal)")
      .gte("tanggal", dari)
      .lte("tanggal", sampai)
      .order("tanggal", { ascending: true });
    if (urutan !== urutanLaporan) return true; // sudah ada permintaan yang lebih baru
    if (error) {
      set({ laporan: [] });
      return false;
    }
    set({ laporan: data as LaporanRow[] });
    return true;
  },

  async simpan({ pembeli, noHp, metode, dibayar, items }) {
    const { error } = await supabase.rpc("rb_simpan_pesanan", {
      p_pembeli: pembeli,
      p_no_hp: noHp,
      p_metode: metode,
      p_items: items,
      p_dibayar: dibayar,
    });
    if (error) throw error;
  },

  async ubah({ id, pembeli, noHp, metode, dibayar, items }) {
    const { error } = await supabase.rpc("rb_ubah_pesanan", {
      p_id: id,
      p_pembeli: pembeli,
      p_no_hp: noHp,
      p_metode: metode,
      p_dibayar: dibayar,
      p_items: items.map((b) => ({
        nama: b.nama,
        harga: b.harga,
        jumlah: b.jumlah,
        catatan: b.catatan,
        bunga_id: b.bungaId ?? null,
      })),
    });
    if (error) throw error;
    await get().muatRiwayat();
  },

  async lunasi(id, total, metode) {
    const { error } = await supabase
      .from("rb_penjualan")
      .update({ dibayar: Number(total), metode })
      .eq("id", id);
    if (error) throw error;
    await get().muatRiwayat();
  },

  async hapus(id) {
    const { error } = await supabase.from("rb_penjualan").delete().eq("id", id);
    if (error) throw error;
    await get().muatRiwayat();
  },
}));
