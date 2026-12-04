import { jumlahDibayar, LABEL_STATUS, statusBayar } from "@/lib/bayar";
import { unduh } from "@/lib/ekspor";
import { hariIni, tanggalPendek } from "@/lib/format";
import { nomorNota } from "@/lib/nota";
import { supabase } from "@/lib/supabase";
import { cariTema } from "@/lib/tema";
import type { Bunga, Pengaturan, Penjualan } from "@/lib/tipe";
import { buatXlsx } from "@/lib/xlsx";
import { usePengaturan } from "@/store/pengaturan";

/** Supabase membatasi 1000 baris per permintaan, jadi data diambil bertahap. */
const UKURAN_HALAMAN = 1000;

async function ambilSemuaPenjualan(): Promise<Penjualan[]> {
  const semua: Penjualan[] = [];
  for (let dari = 0; ; dari += UKURAN_HALAMAN) {
    const { data, error } = await supabase
      .from("rb_penjualan")
      .select("*, rb_penjualan_item(*)")
      .order("tanggal", { ascending: true })
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(dari, dari + UKURAN_HALAMAN - 1);
    if (error) throw error;
    const baris = (data ?? []) as unknown as Penjualan[];
    semua.push(...baris);
    if (baris.length < UKURAN_HALAMAN) break;
  }
  return semua;
}

async function ambilBunga(): Promise<Bunga[]> {
  const { data, error } = await supabase
    .from("rb_bunga")
    .select("*")
    .order("nama", { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as Bunga[];
}

function jamWib(iso: string | null | undefined): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleTimeString("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
}

/**
 * Unduh cadangan semua data (penjualan, katalog bunga, pengaturan) sebagai berkas JSON.
 * Foto bunga tidak ikut karena hanya jalurnya yang tersimpan; fotonya tetap ada di bucket `rembulan-foto`.
 */
export async function cadangkan(): Promise<{ penjualan: number; bunga: number }> {
  const [penjualan, bunga] = await Promise.all([ambilSemuaPenjualan(), ambilBunga()]);
  const isi = {
    aplikasi: "Rembulan",
    dibuat: new Date().toISOString(),
    pengaturan: usePengaturan.getState().pengaturan,
    bunga,
    penjualan,
  };
  unduh(
    new Blob([JSON.stringify(isi, null, 2)], { type: "application/json" }),
    `Cadangan-Rembulan-${hariIni()}.json`
  );
  return { penjualan: penjualan.length, bunga: bunga.length };
}

/** Isi berkas cadangan yang dibuat oleh `cadangkan()`. */
export interface IsiCadangan {
  aplikasi: string;
  dibuat?: string;
  pengaturan?: Partial<Pengaturan> | null;
  bunga: Bunga[];
  penjualan: Penjualan[];
}

/** Baca dan periksa berkas cadangan. Melempar Error berpesan jelas kalau berkasnya tidak cocok. */
export async function bacaCadangan(berkas: File): Promise<IsiCadangan> {
  let data: unknown;
  try {
    data = JSON.parse(await berkas.text());
  } catch {
    throw new Error("Berkas ini bukan JSON yang valid.");
  }
  const d = data as Partial<IsiCadangan> | null;
  if (!d || typeof d !== "object" || d.aplikasi !== "Rembulan" || !Array.isArray(d.bunga) || !Array.isArray(d.penjualan)) {
    throw new Error("Berkas ini bukan cadangan Rembulan.");
  }
  const bungaOk = d.bunga.every((b) => b && typeof b.id === "string" && typeof b.nama === "string");
  const penjualanOk = d.penjualan.every(
    (p) => p && typeof p.id === "string" && typeof p.tanggal === "string" && Array.isArray(p.rb_penjualan_item)
  );
  if (!bungaOk || !penjualanOk) {
    throw new Error("Isi cadangan rusak atau tidak lengkap.");
  }
  return d as IsiCadangan;
}

function potong<T>(daftar: T[], ukuran: number): T[][] {
  const hasil: T[][] = [];
  for (let i = 0; i < daftar.length; i += ukuran) hasil.push(daftar.slice(i, i + ukuran));
  return hasil;
}

export interface HasilPulih {
  bungaBaru: number;
  penjualanBaru: number;
  pengaturan: boolean;
}

/**
 * Pulihkan data dari cadangan. Sifatnya menambah saja: baris yang `id`-nya sudah ada di database
 * dilewati (tidak ditimpa), dan tidak ada yang dihapus. Aman dijalankan berulang kali.
 *
 * Penjualan dimasukkan per kelompok beserta item-nya. Kalau item satu kelompok gagal masuk,
 * penjualan baru di kelompok itu dibatalkan supaya tidak ada nota tanpa isi.
 * Pengaturan (kepala nota dan tema) di perangkat ini diganti sesuai cadangan.
 */
export async function pulihkan(isi: IsiCadangan): Promise<HasilPulih> {
  const opsi = { onConflict: "id", ignoreDuplicates: true } as const;

  // 1. Katalog bunga
  let bungaBaru = 0;
  for (const bagian of potong(isi.bunga, 200)) {
    const { data, error } = await supabase.from("rb_bunga").upsert(bagian, opsi).select("id");
    if (error) throw error;
    bungaBaru += (data ?? []).length;
  }

  // 2. Penjualan beserta item-nya
  let penjualanBaru = 0;
  for (const bagian of potong(isi.penjualan, 100)) {
    const header = bagian.map(({ rb_penjualan_item: _item, ...sisa }) => sisa);
    const { data, error } = await supabase.from("rb_penjualan").upsert(header, opsi).select("id");
    if (error) throw error;
    const idBaru = ((data ?? []) as { id: string }[]).map((r) => r.id);

    const item = bagian.flatMap((p) => p.rb_penjualan_item ?? []);
    if (item.length > 0) {
      const { error: galatItem } = await supabase.from("rb_penjualan_item").upsert(item, opsi);
      if (galatItem) {
        if (idBaru.length > 0) await supabase.from("rb_penjualan").delete().in("id", idBaru);
        throw galatItem;
      }
    }
    penjualanBaru += idBaru.length;
  }

  // 3. Pengaturan di perangkat ini
  let pengaturan = false;
  const p = isi.pengaturan;
  if (p && typeof p === "object") {
    const bagian: Partial<Pengaturan> = {};
    if (typeof p.namaUsaha === "string") bagian.namaUsaha = p.namaUsaha;
    if (typeof p.alamat === "string") bagian.alamat = p.alamat;
    if (typeof p.ucapan === "string") bagian.ucapan = p.ucapan;
    if (typeof p.logo === "string" || p.logo === null) bagian.logo = p.logo;
    if (p.tema) bagian.tema = cariTema(p.tema).id;
    if (Object.keys(bagian).length > 0) pengaturan = usePengaturan.getState().simpan(bagian);
  }

  return { bungaBaru, penjualanBaru, pengaturan };
}

/** Unduh rekap penjualan sebagai Excel: lembar Rincian (satu baris per bunga) dan lembar Nota (satu baris per penjualan, dengan status dan jumlah dibayar). */
export async function eksporExcel(): Promise<number> {
  const penjualan = await ambilSemuaPenjualan();
  const metode = (p: Penjualan) => (p.metode === "transfer" ? "Transfer" : "Tunai");

  const rincian: (string | number)[][] = [];
  const ringkas: (string | number)[][] = [];
  for (const p of penjualan) {
    const items = p.rb_penjualan_item || [];
    const pembeli = p.pembeli || "-";
    const jam = jamWib(p.created_at);
    const tanggal = tanggalPendek(p.tanggal);
    let qty = 0;
    for (const i of items) {
      qty += Number(i.jumlah) || 0;
      rincian.push([
        nomorNota(p),
        tanggal,
        jam,
        pembeli,
        i.nama_bunga,
        Number(i.jumlah) || 0,
        Number(i.harga) || 0,
        Number(i.subtotal) || 0,
        metode(p),
      ]);
    }
    ringkas.push([
      nomorNota(p),
      tanggal,
      jam,
      pembeli,
      metode(p),
      qty,
      Number(p.total) || 0,
      jumlahDibayar(p),
      LABEL_STATUS[statusBayar(p)],
    ]);
  }

  const blob = buatXlsx([
    {
      nama: "Rincian",
      judul: ["No Nota", "Tanggal", "Jam", "Pembeli", "Bunga", "Qty", "Harga", "Subtotal", "Pembayaran"],
      baris: rincian,
      lebar: [18, 20, 10, 20, 24, 7, 12, 13, 12],
      uang: [6, 7],
    },
    {
      nama: "Nota",
      judul: ["No Nota", "Tanggal", "Jam", "Pembeli", "Pembayaran", "Jumlah bunga", "Total", "Dibayar", "Status"],
      baris: ringkas,
      lebar: [18, 20, 10, 20, 12, 14, 13, 13, 13],
      uang: [6, 7],
    },
  ]);
  unduh(blob, `Rekap-Rembulan-${hariIni()}.xlsx`);
  return penjualan.length;
}
