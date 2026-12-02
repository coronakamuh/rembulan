import { useState } from "react";
import { Banknote, ChevronRight, Landmark, Loader2, Minus, Plus, ReceiptText, ShoppingBag, Trash2, X } from "lucide-react";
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
const MAKS_JUMLAH = 99;

/** Satu bouquet yang sudah masuk ke pesanan. Harga disimpan sebagai teks berformat titik ("12.500"). */
interface Bouquet {
  kunci: number;
  nama: string;
  harga: string;
  catatan: string;
  jumlah: number;
}

/** Isian bouquet yang sedang dikerjakan di layar. */
interface Draf {
  nama: string;
  harga: string;
  catatan: string;
  jumlah: number;
}

const drafKosong = (): Draf => ({ nama: "", harga: "", catatan: "", jumlah: 1 });

let urutKunci = 0;

const subtotal = (b: { harga: string; jumlah: number }) => bacaAngka(b.harga) * b.jumlah;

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
  const [daftar, setDaftar] = useState<Bouquet[]>([]);
  const [draf, setDraf] = useState<Draf>(drafKosong);
  /** Kunci bouquet yang sedang diubah; `null` = sedang mengisi bouquet baru. */
  const [sedangUbah, setSedangUbah] = useState<number | null>(null);
  const [pembeli, setPembeli] = useState("");
  const [noHp, setNoHp] = useState("");
  const [metode, setMetode] = useState<Metode>("tunai");
  const [menyimpan, setMenyimpan] = useState(false);
  const [bukaBayar, setBukaBayar] = useState(false);
  /** Penjualan yang baru disimpan di halaman ini, supaya notanya bisa langsung dibuka. */
  const [terakhir, setTerakhir] = useState<Penjualan | null>(null);
  const [nota, setNota] = useState<Penjualan | null>(null);

  const drafTerisi = draf.nama.trim() !== "" || bacaAngka(draf.harga) > 0 || draf.catatan.trim() !== "";
  const drafValid = draf.nama.trim() !== "" && bacaAngka(draf.harga) > 0;

  /** Daftar dengan isian layar digabung (ganti yang sedang diubah, atau tambah baru). */
  function gabung(kunci: number): Bouquet[] {
    const item: Bouquet = { kunci, ...draf, nama: draf.nama.trim(), catatan: draf.catatan.trim() };
    return sedangUbah !== null ? daftar.map((b) => (b.kunci === sedangUbah ? item : b)) : [...daftar, item];
  }

  // Pratinjau total: isian layar yang sudah lengkap ikut dihitung
  const pratinjau = drafValid ? gabung(sedangUbah ?? -1) : daftar;
  const total = pratinjau.reduce((t, b) => t + subtotal(b), 0);
  const jumlahBouquet = pratinjau.reduce((n, b) => n + b.jumlah, 0);

  function ubahDraf(bagian: Partial<Draf>) {
    setDraf((d) => ({ ...d, ...bagian }));
  }
  function ubahJumlah(delta: number) {
    setDraf((d) => ({ ...d, jumlah: Math.min(MAKS_JUMLAH, Math.max(1, d.jumlah + delta)) }));
  }
  function kosongkanForm() {
    setDraf(drafKosong());
    setSedangUbah(null);
  }

  function masukkan() {
    if (!drafValid) {
      toast("Isi nama dan harga bouquet", "gagal");
      return;
    }
    setDaftar(gabung(sedangUbah ?? ++urutKunci));
    kosongkanForm();
  }

  function bukaItem(b: Bouquet) {
    if (drafTerisi && sedangUbah === null) {
      toast("Masukkan bouquet yang sedang diisi dulu", "gagal");
      return;
    }
    setDraf({ nama: b.nama, harga: b.harga, catatan: b.catatan, jumlah: b.jumlah });
    setSedangUbah(b.kunci);
  }

  function hapusItem() {
    if (sedangUbah === null) return;
    setDaftar((d) => d.filter((b) => b.kunci !== sedangUbah));
    kosongkanForm();
  }

  function lanjut() {
    let akhir = daftar;
    if (drafTerisi) {
      if (!drafValid) {
        toast("Lengkapi nama dan harga bouquet, atau kosongkan form", "gagal");
        return;
      }
      akhir = gabung(sedangUbah ?? ++urutKunci);
    }
    if (akhir.length === 0) {
      toast("Masukkan minimal satu bouquet", "gagal");
      return;
    }
    setDaftar(akhir);
    kosongkanForm();
    setBukaBayar(true);
  }

  async function simpan() {
    if (!hpValid(rapikanHp(noHp))) {
      toast("No. HP tidak valid (9 sampai 15 angka)", "gagal");
      return;
    }
    const totalSimpan = daftar.reduce((t, b) => t + subtotal(b), 0);
    setMenyimpan(true);
    try {
      await simpanPenjualan({
        pembeli: pembeli.trim(),
        noHp: rapikanHp(noHp),
        metode,
        items: daftar.map((b) => ({
          nama: b.nama.trim(),
          harga: bacaAngka(b.harga),
          jumlah: b.jumlah,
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
    setDaftar([]);
    kosongkanForm();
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

      {daftar.length > 0 && (
        <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1" role="list" aria-label="Bouquet dalam pesanan">
          {daftar.map((b) => (
            <button
              key={b.kunci}
              type="button"
              role="listitem"
              onClick={() => bukaItem(b)}
              aria-pressed={sedangUbah === b.kunci}
              className={`sk-card shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold text-ink-900 ${
                sedangUbah === b.kunci ? "ring-2 ring-gold-400" : ""
              }`}
            >
              {b.nama} × {b.jumlah}
            </button>
          ))}
        </div>
      )}

      <div className="sk-card space-y-4 p-4">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-bold text-ink-900">
            {sedangUbah !== null ? "Ubah bouquet" : `Bouquet ke-${daftar.length + 1}`}
          </p>
          {sedangUbah !== null && (
            <Button variant="ghost" size="sm" onClick={kosongkanForm}>
              Batal
            </Button>
          )}
        </div>

        <div>
          <Label htmlFor="nama-bouquet">Nama bouquet</Label>
          <Input
            id="nama-bouquet"
            placeholder="Contoh: Bouquet mawar merah"
            value={draf.nama}
            onChange={(e) => ubahDraf({ nama: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="harga-bouquet">Harga satuan (Rp)</Label>
          <Input
            id="harga-bouquet"
            inputMode="numeric"
            placeholder="0"
            value={draf.harga}
            onChange={(e) => ubahDraf({ harga: formatTitik(e.target.value) })}
          />
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <Label htmlFor="catatan-bouquet">Catatan</Label>
            <span className="text-[11px] font-medium text-ink-700/70">
              {draf.catatan.length}/{MAKS_CATATAN}
            </span>
          </div>
          <Textarea
            id="catatan-bouquet"
            rows={2}
            maxLength={MAKS_CATATAN}
            placeholder="Opsional"
            value={draf.catatan}
            onChange={(e) => ubahDraf({ catatan: e.target.value.slice(0, MAKS_CATATAN) })}
          />
        </div>

        <div className="flex items-center justify-between border-t border-cream-300 pt-4">
          <div>
            <p className="text-sm font-semibold text-ink-700">Jumlah</p>
            {drafValid && <p className="text-sm font-extrabold text-gold-600">{rupiah(subtotal(draf))}</p>}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="cream"
              size="icon"
              className="h-12 w-12 rounded-full"
              onClick={() => ubahJumlah(-1)}
              disabled={draf.jumlah <= 1}
              aria-label="Kurangi jumlah"
            >
              <Minus className="h-5 w-5" />
            </Button>
            <span className="w-10 text-center font-display text-2xl font-bold text-ink-900" aria-live="polite">
              {draf.jumlah}
            </span>
            <Button
              size="icon"
              className="h-12 w-12 rounded-full"
              onClick={() => ubahJumlah(1)}
              disabled={draf.jumlah >= MAKS_JUMLAH}
              aria-label="Tambah jumlah"
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      <Button variant="cream" className="mt-3 w-full" onClick={masukkan}>
        <Plus className="h-4 w-4" /> {sedangUbah !== null ? "Simpan perubahan" : "Masukkan ke pesanan"}
      </Button>
      {sedangUbah !== null && (
        <Button variant="ghost" className="mt-1 w-full text-[#a44a37]" onClick={hapusItem}>
          <Trash2 className="h-4 w-4" /> Hapus bouquet ini
        </Button>
      )}

      {/* Bar ringkas: jumlah bouquet, total, dan tombol lanjut */}
      <div className="fixed inset-x-0 bottom-[76px] z-30 mx-auto w-full max-w-md px-3">
        <div className="sk-card flex items-center justify-between gap-3 p-3">
          <div className="pl-1">
            <p className="text-xs font-semibold text-ink-700">{jumlahBouquet} bouquet</p>
            <p className="font-display text-xl font-bold leading-tight text-ink-900">{rupiah(total)}</p>
          </div>
          <Button onClick={lanjut} disabled={daftar.length === 0 && !drafValid}>
            Lanjut <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Sheet pembayaran */}
      <Dialog open={bukaBayar} onOpenChange={(o) => !menyimpan && setBukaBayar(o)}>
        <DialogContent onOpenAutoFocus={(e) => e.preventDefault()}>
          <DialogTitle>Selesaikan penjualan</DialogTitle>
          <DialogDescription>
            {daftar.reduce((n, b) => n + b.jumlah, 0)} bouquet · {rupiah(daftar.reduce((t, b) => t + subtotal(b), 0))}
          </DialogDescription>

          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="pembeli">Nama pembeli</Label>
                <Input id="pembeli" placeholder="Boleh kosong" value={pembeli} onChange={(e) => setPembeli(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="nohp">No. HP</Label>
                <Input
                  id="nohp"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="08123456789"
                  value={noHp}
                  onChange={(e) => setNoHp(e.target.value.replace(/[^\d+\s-]/g, ""))}
                />
              </div>
            </div>

            <ul className="space-y-1.5 rounded-2xl border border-cream-300 p-3.5 text-sm">
              {daftar.map((b) => (
                <li key={b.kunci} className="flex justify-between gap-3">
                  <span className="min-w-0 truncate text-ink-800">
                    {b.nama} × {b.jumlah}
                  </span>
                  <span className="font-extrabold">{rupiah(subtotal(b))}</span>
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
              <span className="font-display text-2xl font-bold text-ink-900">
                {rupiah(daftar.reduce((t, b) => t + subtotal(b), 0))}
              </span>
            </div>

            <Button size="lg" className="w-full" onClick={simpan} disabled={menyimpan}>
              {menyimpan ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShoppingBag className="h-5 w-5" />}
              Simpan pesanan
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <NotaDialog penjualan={nota} onTutup={() => setNota(null)} />
    </div>
  );
}
