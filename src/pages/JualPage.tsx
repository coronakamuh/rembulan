import { useState } from "react";
import { Banknote, ChevronRight, Landmark, Loader2, Plus, ReceiptText, ShoppingBag, Trash2, X } from "lucide-react";
import { bacaAngka, formatTitik, rupiah } from "@/lib/format";
import type { Metode, Penjualan } from "@/lib/tipe";
import { usePenjualan } from "@/store/penjualan";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { JudulHalaman } from "@/components/common";
import NotaDialog from "@/components/NotaDialog";
import { useToast } from "@/components/toast";

const MAKS_CATATAN = 200;

/** Satu bouquet di formulir. Harga disimpan sebagai teks berformat titik ("12.500"). */
interface Bouquet {
  kunci: number;
  nama: string;
  harga: string;
  catatan: string;
}

let urutKunci = 0;
const bouquetBaru = (): Bouquet => ({ kunci: ++urutKunci, nama: "", harga: "", catatan: "" });

/** No. HP: spasi dan strip dibuang; kosong boleh, kalau diisi harus 9 sampai 15 angka (boleh diawali +). */
function rapikanHp(mentah: string): string {
  return mentah.replace(/[\s-]/g, "");
}
function hpValid(hp: string): boolean {
  return hp === "" || /^\+?\d{9,15}$/.test(hp);
}

export default function JualPage({ onTersimpan }: { onTersimpan?: () => void }) {
  const toast = useToast();
  const simpanPenjualan = usePenjualan((s) => s.simpan);
  const muatRiwayat = usePenjualan((s) => s.muatRiwayat);
  const [pembeli, setPembeli] = useState("");
  const [noHp, setNoHp] = useState("");
  const [daftar, setDaftar] = useState<Bouquet[]>(() => [bouquetBaru()]);
  const [metode, setMetode] = useState<Metode>("tunai");
  const [menyimpan, setMenyimpan] = useState(false);
  const [bukaBayar, setBukaBayar] = useState(false);
  /** Penjualan yang baru disimpan di halaman ini, supaya notanya bisa langsung dibuka. */
  const [terakhir, setTerakhir] = useState<Penjualan | null>(null);
  const [nota, setNota] = useState<Penjualan | null>(null);

  const total = daftar.reduce((t, b) => t + bacaAngka(b.harga), 0);
  const lengkap = daftar.every((b) => b.nama.trim() !== "" && bacaAngka(b.harga) > 0);

  function ubah(kunci: number, bagian: Partial<Bouquet>) {
    setDaftar((d) => d.map((b) => (b.kunci === kunci ? { ...b, ...bagian } : b)));
  }
  function tambah() {
    setDaftar((d) => [...d, bouquetBaru()]);
  }
  function hapusBaris(kunci: number) {
    setDaftar((d) => (d.length > 1 ? d.filter((b) => b.kunci !== kunci) : d));
  }

  function lanjut() {
    if (!lengkap) {
      toast("Isi nama dan harga setiap bouquet", "gagal");
      return;
    }
    if (!hpValid(rapikanHp(noHp))) {
      toast("No. HP tidak valid (9 sampai 15 angka)", "gagal");
      return;
    }
    setBukaBayar(true);
  }

  async function simpan() {
    const totalSimpan = total;
    setMenyimpan(true);
    try {
      await simpanPenjualan({
        pembeli: pembeli.trim(),
        noHp: rapikanHp(noHp),
        metode,
        items: daftar.map((b) => ({
          nama: b.nama.trim(),
          harga: bacaAngka(b.harga),
          catatan: b.catatan.trim() || null,
        })),
      });
    } catch {
      setMenyimpan(false);
      toast("Gagal menyimpan penjualan. Coba lagi.", "gagal");
      return;
    }
    setMenyimpan(false);
    toast(`Penjualan ${rupiah(totalSimpan)} tersimpan`);
    setBukaBayar(false);
    setDaftar([bouquetBaru()]);
    setPembeli("");
    setNoHp("");
    setMetode("tunai");
    setTerakhir(null);
    onTersimpan?.();

    // Ambil penjualan yang baru masuk (riwayat terurut dari yang terbaru) untuk tombol "Lihat nota".
    // Totalnya dicocokkan dulu supaya tidak salah menampilkan nota milik penjualan lain.
    const ok = await muatRiwayat();
    const terbaru = ok ? usePenjualan.getState().riwayat?.[0] : undefined;
    if (terbaru && Number(terbaru.total) === totalSimpan) setTerakhir(terbaru);
  }

  return (
    <div className="pb-28">
      <JudulHalaman judul="Catat Penjualan" />

      {terakhir && (
        <div className="sk-card rb-pop mb-4 flex items-center gap-3 p-3">
          <div className="sk-plate sk-medal flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-800">
            <ReceiptText className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-ink-700">Baru tersimpan</p>
            <p className="truncate text-sm font-bold text-ink-900">
              {terakhir.pembeli || "Tanpa nama"} · {rupiah(terakhir.total)}
            </p>
          </div>
          <Button variant="cream" size="sm" onClick={() => setNota(terakhir)}>
            Lihat nota
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setTerakhir(null)} aria-label="Tutup">
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      <div className="sk-card space-y-3 p-4">
        <div>
          <Label htmlFor="pembeli">Nama pembeli</Label>
          <Input id="pembeli" placeholder="Boleh dikosongkan" value={pembeli} onChange={(e) => setPembeli(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="nohp">No. HP</Label>
          <Input
            id="nohp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="Contoh: 08123456789"
            value={noHp}
            onChange={(e) => setNoHp(e.target.value.replace(/[^\d+\s-]/g, ""))}
          />
        </div>
      </div>

      <ul className="mt-4 space-y-3">
        {daftar.map((b, i) => (
          <li key={b.kunci} className="sk-card space-y-3 p-4">
            <div className="flex items-center justify-between">
              <p className="font-display text-base font-bold text-ink-900">Bouquet {i + 1}</p>
              {daftar.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-[#a44a37]"
                  onClick={() => hapusBaris(b.kunci)}
                  aria-label={`Hapus bouquet ${i + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
            <div>
              <Label htmlFor={`nama-${b.kunci}`}>Nama bunga</Label>
              <Input
                id={`nama-${b.kunci}`}
                placeholder="Contoh: Bouquet mawar merah"
                value={b.nama}
                onChange={(e) => ubah(b.kunci, { nama: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor={`harga-${b.kunci}`}>Harga (Rp)</Label>
              <Input
                id={`harga-${b.kunci}`}
                inputMode="numeric"
                placeholder="0"
                value={b.harga}
                onChange={(e) => ubah(b.kunci, { harga: formatTitik(e.target.value) })}
              />
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <Label htmlFor={`catatan-${b.kunci}`}>Catatan</Label>
                <span className="text-[11px] font-medium text-ink-700/70">
                  {b.catatan.length}/{MAKS_CATATAN}
                </span>
              </div>
              <Textarea
                id={`catatan-${b.kunci}`}
                rows={3}
                maxLength={MAKS_CATATAN}
                placeholder="Opsional"
                value={b.catatan}
                onChange={(e) => ubah(b.kunci, { catatan: e.target.value.slice(0, MAKS_CATATAN) })}
              />
            </div>
          </li>
        ))}
      </ul>

      <Button variant="cream" className="mt-3 w-full" onClick={tambah}>
        <Plus className="h-4 w-4" /> Tambah bouquet
      </Button>

      {/* Bar ringkas: jumlah bouquet, total, dan tombol lanjut */}
      <div className="fixed inset-x-0 bottom-[76px] z-30 mx-auto w-full max-w-md px-3">
        <div className="sk-card flex items-center justify-between gap-3 p-3">
          <div className="pl-1">
            <p className="text-xs font-semibold text-ink-700">{daftar.length} bouquet</p>
            <p className="font-display text-xl font-bold leading-tight text-ink-900">{rupiah(total)}</p>
          </div>
          <Button onClick={lanjut} disabled={!lengkap}>
            Lanjut <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Sheet pembayaran */}
      <Dialog open={bukaBayar} onOpenChange={(o) => !menyimpan && setBukaBayar(o)}>
        <DialogContent onOpenAutoFocus={(e) => e.preventDefault()}>
          <DialogTitle>Selesaikan penjualan</DialogTitle>
          <DialogDescription>
            {daftar.length} bouquet · {rupiah(total)}
          </DialogDescription>

          <div className="mt-4 space-y-4">
            <ul className="space-y-1.5 text-sm">
              {daftar.map((b) => (
                <li key={b.kunci} className="flex justify-between gap-3">
                  <span className="min-w-0 truncate text-ink-800">{b.nama.trim()}</span>
                  <span className="font-extrabold">{rupiah(bacaAngka(b.harga))}</span>
                </li>
              ))}
            </ul>

            <div>
              <p className="mb-1.5 text-sm font-semibold text-ink-700">Metode bayar</p>
              <div className="sk-inset sk-seg" role="radiogroup" aria-label="Metode bayar">
                <button
                  type="button"
                  role="radio"
                  aria-checked={metode === "tunai"}
                  data-active={metode === "tunai"}
                  className="sk-seg-item flex items-center justify-center gap-1.5"
                  onClick={() => setMetode("tunai")}
                >
                  <Banknote className="h-4 w-4" /> Tunai
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={metode === "transfer"}
                  data-active={metode === "transfer"}
                  className="sk-seg-item flex items-center justify-center gap-1.5"
                  onClick={() => setMetode("transfer")}
                >
                  <Landmark className="h-4 w-4" /> Transfer
                </button>
              </div>
            </div>

            <hr className="sk-divider" />

            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink-700">Total</span>
              <span className="font-display text-2xl font-bold text-ink-900">{rupiah(total)}</span>
            </div>

            <Button size="lg" className="w-full" onClick={simpan} disabled={menyimpan}>
              {menyimpan ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShoppingBag className="h-5 w-5" />}
              Simpan penjualan
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <NotaDialog penjualan={nota} onTutup={() => setNota(null)} />
    </div>
  );
}
