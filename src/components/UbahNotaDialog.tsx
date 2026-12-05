import { useState } from "react";
import { Banknote, Landmark, Loader2, Minus, Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";
import { jumlahDibayar, statusBayar } from "@/lib/bayar";
import { bacaAngka, formatTitik, hurufAwalKata, rupiah } from "@/lib/format";
import { masukKeKatalog } from "@/lib/katalog";
import type { Metode, Penjualan, StatusBayar } from "@/lib/tipe";
import { cn } from "@/lib/utils";
import { usePenjualan } from "@/store/penjualan";

const MAKS_CATATAN = 200;
const MAKS_JUMLAH = 99;

const ISIAN =
  "w-full rounded-xl bg-cream-100 px-3 py-3 text-ink-900 outline-none placeholder:text-ink-700/50 focus:ring-2 focus:ring-gold-400/60";

const STATUS: { id: StatusBayar; label: string }[] = [
  { id: "belum", label: "Belum lunas" },
  { id: "dp", label: "DP" },
  { id: "lunas", label: "Lunas" },
];

/** Satu bouquet di form ubah. Harga disimpan sebagai teks berformat titik ("12.500"). */
interface ItemUbah {
  kunci: number;
  nama: string;
  harga: string;
  jumlah: number;
  catatan: string;
  bungaId: string | null;
}

/** No. HP: spasi dan strip dibuang; kosong boleh, kalau diisi harus 9 sampai 15 angka (boleh diawali +). */
function rapikanHp(mentah: string): string {
  return mentah.replace(/[\s-]/g, "");
}
function hpValid(hp: string): boolean {
  return hp === "" || /^\+?\d{9,15}$/.test(hp);
}

const subtotal = (i: ItemUbah) => bacaAngka(i.harga) * i.jumlah;

function FormUbah({
  penjualan,
  onTutup,
  onHapus,
}: {
  penjualan: Penjualan;
  onTutup: () => void;
  onHapus?: (p: Penjualan) => void;
}) {
  const toast = useToast();
  const ubahPenjualan = usePenjualan((s) => s.ubah);

  const statusAwal = statusBayar(penjualan);
  const [pembeli, setPembeli] = useState(penjualan.pembeli ?? "");
  const [noHp, setNoHp] = useState(penjualan.no_hp ?? "");
  const [metode, setMetode] = useState<Metode>(penjualan.metode);
  const [status, setStatus] = useState<StatusBayar>(statusAwal);
  const [dp, setDp] = useState(
    statusAwal === "dp" ? formatTitik(String(Math.round(jumlahDibayar(penjualan)))) : ""
  );
  const [items, setItems] = useState<ItemUbah[]>(() =>
    penjualan.rb_penjualan_item.map((i, n) => ({
      kunci: n + 1,
      nama: i.nama_bunga,
      harga: formatTitik(String(Math.round(Number(i.harga)))),
      jumlah: i.jumlah,
      catatan: i.catatan ?? "",
      bungaId: i.bunga_id ?? null,
    }))
  );
  const [menyimpan, setMenyimpan] = useState(false);

  const total = items.reduce((t, i) => t + subtotal(i), 0);
  const dpAngka = bacaAngka(dp);

  function ubahItem(kunci: number, bagian: Partial<ItemUbah>) {
    setItems((d) => d.map((i) => (i.kunci === kunci ? { ...i, ...bagian } : i)));
  }
  function tambahItem() {
    setItems((d) => [
      ...d,
      { kunci: d.reduce((m, i) => Math.max(m, i.kunci), 0) + 1, nama: "", harga: "", jumlah: 1, catatan: "", bungaId: null },
    ]);
  }
  function hapusItem(kunci: number) {
    setItems((d) => (d.length > 1 ? d.filter((i) => i.kunci !== kunci) : d));
  }

  async function simpan() {
    if (menyimpan) return;
    if (items.some((i) => i.nama.trim() === "" || bacaAngka(i.harga) <= 0)) {
      toast("Lengkapi nama dan harga semua bouquet", "gagal");
      return;
    }
    const hp = rapikanHp(noHp);
    if (!hpValid(hp)) {
      toast("No. HP tidak valid (9 sampai 15 angka)", "gagal");
      return;
    }
    let dibayar = 0;
    if (status === "lunas") {
      dibayar = total;
    } else if (status === "dp") {
      dibayar = dpAngka;
      if (dibayar <= 0 || dibayar >= total) {
        toast("DP harus lebih dari 0 dan kurang dari total", "gagal");
        return;
      }
    }

    setMenyimpan(true);
    try {
      await ubahPenjualan({
        id: penjualan.id,
        pembeli: hurufAwalKata(pembeli.trim()),
        noHp: hp,
        metode,
        dibayar,
        items: items.map((i) => ({
          nama: hurufAwalKata(i.nama.trim()),
          harga: bacaAngka(i.harga),
          jumlah: i.jumlah,
          catatan: i.catatan.trim() || null,
          bungaId: i.bungaId,
        })),
      });
    } catch {
      setMenyimpan(false);
      toast("Gagal menyimpan perubahan. Coba lagi.", "gagal");
      return;
    }

    // Sama seperti Simpan di halaman Jual: bouquet baru di nota ini ikut masuk katalog.
    // Yang dihitung baru hanya nama yang belum ada di nota aslinya, supaya bunga lama yang sengaja
    // sudah dihapus dari katalog tidak muncul lagi hanya karena notanya diubah.
    const namaAwal = new Set(penjualan.rb_penjualan_item.map((i) => hurufAwalKata(i.nama_bunga.trim()).toLowerCase()));
    const bouquetBaru = items.filter((i) => !namaAwal.has(hurufAwalKata(i.nama.trim()).toLowerCase()));
    const bungaBaru = await masukKeKatalog(bouquetBaru);

    setMenyimpan(false);
    toast(bungaBaru > 0 ? `Nota diperbarui, ${bungaBaru} bunga baru masuk katalog` : "Nota diperbarui");
    onTutup();
  }

  return (
    <>
      <DialogTitle>Ubah nota</DialogTitle>
      <DialogDescription>Tanggal dan jam nota tidak berubah.</DialogDescription>

      <div className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <input
            aria-label="Nama pembeli"
            autoCapitalize="words"
            placeholder="Nama pembeli"
            className={ISIAN}
            value={pembeli}
            onChange={(e) => setPembeli(hurufAwalKata(e.target.value))}
          />
          <input
            aria-label="No. HP"
            type="tel"
            inputMode="tel"
            placeholder="No. HP"
            className={ISIAN}
            value={noHp}
            onChange={(e) => setNoHp(e.target.value.replace(/[^\d+\s-]/g, ""))}
          />
        </div>

        {items.map((i, n) => (
          <div key={i.kunci} className="space-y-2 rounded-2xl border border-cream-300/70 p-3">
            <p className="text-xs font-bold text-ink-700">Bouquet ke-{n + 1}</p>
            <div className="flex items-center gap-2">
              <input
                aria-label={`Nama bouquet ke-${n + 1}`}
                autoCapitalize="words"
                placeholder="Nama bunga"
                className={cn(ISIAN, "min-w-0 flex-1")}
                value={i.nama}
                onChange={(e) => ubahItem(i.kunci, { nama: hurufAwalKata(e.target.value) })}
              />
              <div className="relative w-32 shrink-0">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-700/50">
                  Rp
                </span>
                <input
                  aria-label={`Harga satuan bouquet ke-${n + 1}`}
                  inputMode="numeric"
                  placeholder="0"
                  className={cn(ISIAN, "pl-9 text-right")}
                  value={i.harga}
                  onChange={(e) => ubahItem(i.kunci, { harga: formatTitik(e.target.value) })}
                />
              </div>
            </div>
            <input
              aria-label={`Catatan bouquet ke-${n + 1}`}
              maxLength={MAKS_CATATAN}
              placeholder="Catatan"
              className={ISIAN}
              value={i.catatan}
              onChange={(e) => ubahItem(i.kunci, { catatan: e.target.value.slice(0, MAKS_CATATAN) })}
            />
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-extrabold text-gold-600">{subtotal(i) > 0 ? rupiah(subtotal(i)) : ""}</p>
              <div className="flex items-center gap-2">
                <Button
                  variant="cream"
                  size="icon"
                  className="h-9 w-9 rounded-full"
                  onClick={() => ubahItem(i.kunci, { jumlah: Math.max(1, i.jumlah - 1) })}
                  disabled={i.jumlah <= 1}
                  aria-label="Kurangi jumlah"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-8 text-center font-display text-lg font-bold text-ink-900" aria-live="polite">
                  {i.jumlah}
                </span>
                <Button
                  size="icon"
                  className="h-9 w-9 rounded-full"
                  onClick={() => ubahItem(i.kunci, { jumlah: Math.min(MAKS_JUMLAH, i.jumlah + 1) })}
                  disabled={i.jumlah >= MAKS_JUMLAH}
                  aria-label="Tambah jumlah"
                >
                  <Plus className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-[#a44a37]"
                  onClick={() => hapusItem(i.kunci)}
                  disabled={items.length <= 1}
                  aria-label={`Hapus bouquet ke-${n + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}

        <Button variant="cream" className="w-full" onClick={tambahItem}>
          <Plus className="h-4 w-4" /> Tambah bouquet
        </Button>

        <div className="sk-inset sk-seg" role="radiogroup" aria-label="Status pembayaran">
          {STATUS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={status === s.id}
              data-active={status === s.id}
              className="sk-seg-item"
              onClick={() => setStatus(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        {status === "dp" && (
          <div>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-700/50">
                Rp
              </span>
              <input
                aria-label="Jumlah DP"
                inputMode="numeric"
                placeholder="Jumlah DP"
                className={cn(ISIAN, "pl-9 text-right")}
                value={dp}
                onChange={(e) => setDp(formatTitik(e.target.value))}
              />
            </div>
            {dpAngka > 0 && total > 0 && (
              <p className="mt-1 text-right text-xs font-semibold text-ink-700">
                {dpAngka < total ? `Sisa ${rupiah(total - dpAngka)}` : "DP harus kurang dari total"}
              </p>
            )}
          </div>
        )}

        {status !== "belum" && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-ink-700">{status === "dp" ? "Metode DP" : "Bayar"}</span>
            <div className="sk-inset sk-seg w-48" role="radiogroup" aria-label="Metode bayar">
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
        )}

        <div className="flex items-center justify-between gap-3 border-t border-cream-300/70 pt-3">
          <div>
            <p className="text-xs font-semibold text-ink-700">Total</p>
            <p className="font-display text-2xl font-bold leading-tight text-ink-900">{rupiah(total)}</p>
          </div>
          <Button onClick={simpan} disabled={menyimpan}>
            {menyimpan && <Loader2 className="h-4 w-4 animate-spin" />}
            Simpan perubahan
          </Button>
        </div>

        {onHapus && (
          <Button variant="ghost" className="w-full text-[#a44a37]" disabled={menyimpan} onClick={() => onHapus(penjualan)}>
            <Trash2 className="h-4 w-4" /> Hapus nota ini
          </Button>
        )}
      </div>
    </>
  );
}

interface UbahNotaDialogProps {
  penjualan: Penjualan | null;
  onTutup: () => void;
  /** Kalau diisi, tombol "Hapus nota ini" tampil di bawah form. Konfirmasinya diurus pemanggil. */
  onHapus?: (p: Penjualan) => void;
}

/* Lembar untuk mengubah nota yang sudah tersimpan. Formnya dipasang ulang untuk tiap nota (key = id), jadi isiannya selalu segar. */
export default function UbahNotaDialog({ penjualan, onTutup, onHapus }: UbahNotaDialogProps) {
  return (
    <Dialog open={!!penjualan} onOpenChange={(o) => !o && onTutup()}>
      <DialogContent>
        {penjualan && <FormUbah key={penjualan.id} penjualan={penjualan} onTutup={onTutup} onHapus={onHapus} />}
      </DialogContent>
    </Dialog>
  );
}
