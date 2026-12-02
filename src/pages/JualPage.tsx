import { useEffect, useMemo, useState } from "react";
import { Banknote, ChevronRight, Flower2, Landmark, Loader2, Minus, Plus, ReceiptText, ShoppingBag, X } from "lucide-react";
import { rupiah } from "@/lib/format";
import type { Metode, Penjualan } from "@/lib/tipe";
import { useBunga } from "@/store/bunga";
import { usePenjualan } from "@/store/penjualan";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { FotoBunga, Memuat, Kosong, JudulHalaman } from "@/components/common";
import NotaDialog from "@/components/NotaDialog";
import { useToast } from "@/components/toast";

/** Keranjang: id bunga -> jumlah. */
type Keranjang = Record<string, number>;

interface JualPageProps {
  keKatalog: () => void;
  onTersimpan?: () => void;
}

export default function JualPage({ keKatalog, onTersimpan }: JualPageProps) {
  const toast = useToast();
  const bunga = useBunga((s) => s.daftar);
  const muat = useBunga((s) => s.muat);
  const simpanPenjualan = usePenjualan((s) => s.simpan);
  const muatRiwayat = usePenjualan((s) => s.muatRiwayat);
  const [keranjang, setKeranjang] = useState<Keranjang>({});
  const [pembeli, setPembeli] = useState("");
  const [metode, setMetode] = useState<Metode>("tunai");
  const [menyimpan, setMenyimpan] = useState(false);
  const [bukaBayar, setBukaBayar] = useState(false);
  /** Penjualan yang baru disimpan di halaman ini, supaya notanya bisa langsung dibuka. */
  const [terakhir, setTerakhir] = useState<Penjualan | null>(null);
  const [nota, setNota] = useState<Penjualan | null>(null);

  useEffect(() => {
    muat().then((ok) => {
      if (!ok) toast("Gagal memuat katalog", "gagal");
    });
  }, [muat, toast]);

  const { total, jumlahItem } = useMemo(() => {
    let t = 0;
    let n = 0;
    (bunga || []).forEach((b) => {
      const q = keranjang[b.id] || 0;
      t += q * Number(b.harga);
      n += q;
    });
    return { total: t, jumlahItem: n };
  }, [bunga, keranjang]);

  // Kalau keranjang dikosongkan, sheet pembayaran ikut tertutup
  useEffect(() => {
    if (jumlahItem === 0) setBukaBayar(false);
  }, [jumlahItem]);

  function ubahJumlah(id: string, delta: number) {
    setKeranjang((k) => {
      const baru = Math.max(0, (k[id] || 0) + delta);
      const salinan = { ...k };
      if (baru === 0) delete salinan[id];
      else salinan[id] = baru;
      return salinan;
    });
  }

  async function simpan() {
    if (jumlahItem === 0) return;
    const totalSimpan = total;
    setMenyimpan(true);
    const items = Object.entries(keranjang).map(([bunga_id, jumlah]) => ({ bunga_id, jumlah }));
    try {
      await simpanPenjualan({ pembeli, metode, items });
    } catch {
      setMenyimpan(false);
      toast("Gagal menyimpan penjualan. Coba lagi.", "gagal");
      return;
    }
    setMenyimpan(false);
    toast(`Penjualan ${rupiah(totalSimpan)} tersimpan`);
    setBukaBayar(false);
    setKeranjang({});
    setPembeli("");
    setMetode("tunai");
    setTerakhir(null);
    onTersimpan?.();

    // Ambil penjualan yang baru masuk (riwayat terurut dari yang terbaru) untuk tombol "Lihat nota".
    // Totalnya dicocokkan dulu supaya tidak salah menampilkan nota milik penjualan lain.
    const ok = await muatRiwayat();
    const terbaru = ok ? usePenjualan.getState().riwayat?.[0] : undefined;
    if (terbaru && Number(terbaru.total) === totalSimpan) setTerakhir(terbaru);
  }

  if (bunga === null) return <Memuat bentuk="jual" />;

  if (bunga.length === 0) {
    return (
      <div>
        <JudulHalaman judul="Catat Penjualan" />
        <Kosong judul="Katalog masih kosong" teks="Tambahkan bunga di katalog dulu, lalu catat penjualannya di sini.">
          <Button className="mt-3" onClick={keKatalog}>
            <Flower2 className="h-4 w-4" /> Ke Katalog
          </Button>
        </Kosong>
      </div>
    );
  }

  return (
    <div className={jumlahItem > 0 ? "pb-28" : ""}>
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

      <p className="mb-3 text-sm font-semibold text-ink-700">Pilih bunga yang terjual:</p>

      <ul className="space-y-3">
        {bunga.map((b) => {
          const q = keranjang[b.id] || 0;
          return (
            <li
              key={b.id}
              className={`sk-card flex items-center gap-3 p-2.5 transition-shadow ${q > 0 ? "ring-2 ring-gold-400" : ""}`}
            >
              <FotoBunga path={b.foto_path} className="h-16 w-16 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-bold text-ink-900">{b.nama}</p>
                <p className="text-sm font-bold text-gold-600">{rupiah(b.harga)}</p>
              </div>
              {q === 0 ? (
                <Button size="icon" onClick={() => ubahJumlah(b.id, 1)} aria-label={`Tambah ${b.nama}`}>
                  <Plus className="h-5 w-5" />
                </Button>
              ) : (
                <div className="sk-inset flex items-center gap-1 p-1">
                  <Button
                    variant="cream"
                    className="h-10 w-10 rounded-lg px-0"
                    onClick={() => ubahJumlah(b.id, -1)}
                    aria-label={`Kurangi ${b.nama}`}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center text-base font-bold">{q}</span>
                  <Button
                    className="h-10 w-10 rounded-lg px-0"
                    onClick={() => ubahJumlah(b.id, 1)}
                    aria-label={`Tambah ${b.nama}`}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Bar ringkas: hanya total dan tombol lanjut, tidak menutupi daftar */}
      {jumlahItem > 0 && (
        <div className="fixed inset-x-0 bottom-[76px] z-30 mx-auto w-full max-w-md px-3">
          <div className="sk-card rb-pop flex items-center justify-between gap-3 p-3">
            <div className="pl-1">
              <p className="text-xs font-semibold text-ink-700">{jumlahItem} item</p>
              <p className="font-display text-xl font-bold leading-tight text-ink-900">{rupiah(total)}</p>
            </div>
            <Button onClick={() => setBukaBayar(true)}>
              Lanjut <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Sheet pembayaran */}
      <Dialog open={bukaBayar} onOpenChange={(o) => !menyimpan && setBukaBayar(o)}>
        <DialogContent onOpenAutoFocus={(e) => e.preventDefault()}>
          <DialogTitle>Selesaikan penjualan</DialogTitle>
          <DialogDescription>
            {jumlahItem} item · {rupiah(total)}
          </DialogDescription>

          <div className="mt-4 space-y-4">
            <div>
              <Label htmlFor="pembeli">Nama pembeli</Label>
              <Input
                id="pembeli"
                placeholder="Boleh dikosongkan"
                value={pembeli}
                onChange={(e) => setPembeli(e.target.value)}
              />
            </div>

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
