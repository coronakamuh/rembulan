import { unduh } from "@/lib/ekspor";
import { hariIni, tanggalPendek } from "@/lib/format";
import { nomorNota } from "@/lib/nota";
import { supabase } from "@/lib/supabase";
import type { Bunga, Penjualan } from "@/lib/tipe";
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
    .select("id,nama,harga,keterangan,foto_path")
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

/** Unduh rekap penjualan sebagai Excel: lembar Rincian (satu baris per bunga) dan lembar Nota (satu baris per penjualan). */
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
    ringkas.push([nomorNota(p), tanggal, jam, pembeli, metode(p), qty, Number(p.total) || 0]);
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
      judul: ["No Nota", "Tanggal", "Jam", "Pembeli", "Pembayaran", "Jumlah bunga", "Total"],
      baris: ringkas,
      lebar: [18, 20, 10, 20, 12, 14, 13],
      uang: [6],
    },
  ]);
  unduh(blob, `Rekap-Rembulan-${hariIni()}.xlsx`);
  return penjualan.length;
}
