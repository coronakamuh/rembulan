import { create } from "zustand";
import { supabase, BUCKET_FOTO } from "@/lib/supabase";
import type { Bunga, InputBunga } from "@/lib/tipe";

interface BungaState {
  /** `null` = belum pernah dimuat. */
  daftar: Bunga[] | null;
  /** Muat ulang katalog. Mengembalikan `false` kalau gagal. */
  muat: () => Promise<boolean>;
  /** Tambah atau ubah bunga (termasuk foto). Melempar error kalau gagal. */
  simpan: (input: InputBunga) => Promise<void>;
  /** Hapus bunga dan fotonya. Melempar error kalau gagal. */
  hapus: (bunga: Pick<Bunga, "id" | "foto_path">) => Promise<void>;
}

export const useBunga = create<BungaState>((set, get) => ({
  daftar: null,

  async muat() {
    const { data, error } = await supabase.from("rb_bunga").select("*").order("nama", { ascending: true });
    if (error) {
      if (get().daftar === null) set({ daftar: [] });
      return false;
    }
    set({ daftar: data as Bunga[] });
    return true;
  },

  async simpan({ id, nama, harga, keterangan, fotoLama, fotoBaru, hapusFoto }) {
    let foto_path = fotoLama;
    if (fotoBaru) {
      const path = `${crypto.randomUUID()}.jpg`;
      const { error: eUp } = await supabase.storage
        .from(BUCKET_FOTO)
        .upload(path, fotoBaru, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (eUp) throw eUp;
      foto_path = path;
    } else if (hapusFoto) {
      foto_path = null;
    }

    const payload = { nama, harga, keterangan, foto_path };
    const { error } = id
      ? await supabase.from("rb_bunga").update(payload).eq("id", id)
      : await supabase.from("rb_bunga").insert(payload);
    if (error) throw error;

    // hapus foto lama kalau diganti / dihapus
    if (fotoLama && fotoLama !== foto_path) {
      await supabase.storage.from(BUCKET_FOTO).remove([fotoLama]);
    }
    await get().muat();
  },

  async hapus({ id, foto_path }) {
    const { error } = await supabase.from("rb_bunga").delete().eq("id", id);
    if (error) throw error;
    if (foto_path) await supabase.storage.from(BUCKET_FOTO).remove([foto_path]);
    await get().muat();
  },
}));
