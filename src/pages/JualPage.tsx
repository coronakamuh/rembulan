import { useState } from "react";
import { Banknote, Landmark, Loader2, Minus, Phone, Plus, ReceiptText, Trash2, User, X } from "lucide-react";
import { bacaAngka, formatTitik, hurufAwalKata, rupiah } from "@/lib/format";
import { useKeyboardTerbuka } from "@/lib/keyboard";
import { cn } from "@/lib/utils";
import type { Penjualan } from "@/lib/tipe";
import { usePenjualan } from "@/store/penjualan";
import { MAKS_JUMLAH, kunciBaru, usePesanan, type Bouquet } from "@/store/pesanan";
import { Button } from "@/components/ui/button";
import { JudulHalaman, Konfirmasi } from "@/components/common";
import NotaDialog from "@/components/NotaDialog";
import { useToast } from "@/components/toast";

const MAKS_CATATAN = 200;

/** Isian tanpa kotak tebal: latar krem lembut, tanpa garis. Label diganti placeholder dan aria-label. */
const ISIAN =
  "w-full rounded-xl bg-cream-100 px-3 py-3 text-ink-900 outline-none placeholder:text-ink-700/50 focus:ring-2 focus:ring-gold-400/60";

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

  // Pesanan yang sedang dicatat disimpan di store, jadi tidak hilang saat pindah tab
  const daftar = usePesanan((s) => s.daftar);
  const draf = usePesanan((s) => s.draf);
  const sedangUbah = usePesanan((s) => s.sedangUbah);
  const bukaCatatan = usePesanan((s) => s.bukaCatatan);
  const pembeli = usePesanan((s) => s.pembeli);
  const noHp = usePesanan((s) => s.noHp);
  const metode = usePesanan((s) => s.metode);
  const ubah = usePesanan((s) => s.ubah);
  const ubahDraf = usePesanan((s) => s.ubahDraf);
  const kosongkanForm = usePesanan((s) => s.kosongkanForm);
  const resetPesanan = usePesanan((s) => s.reset);

  const keyboardTerbuka = useKeyboardTerbuka();
  const [menyimpan, setMenyimpan] = useState(false);
  const [konfirmKosong, setKonfirmKosong] = useState(false);
  /** Penjualan yang baru disimpan di halaman ini, supaya notanya bisa langsung dibuka. */
  const [terakhir, setTerakhir] = useState<Penjualan | null>(null);
  const [nota, setNota] = useState<Penjualan | null>(null);

  const drafTerisi = draf.nama.trim() !== "" || bacaAngka(draf.harga) > 0 || draf.catatan.trim() !== "";
  const drafValid = draf.nama.trim() !== "" && bacaAngka(draf.harga) > 0;

  /** Daftar dengan isian layar digabung (ganti yang sedang diubah, atau tambah baru). */
  function gabung(kunci: number): Bouquet[] {
    const item: Bouquet = { kunci, ...draf, nama: hurufAwalKata(draf.nama.trim()), catatan: draf.catatan.trim() };
    return sedangUbah !== null ? daftar.map((b) => (b.kunci === sedangUbah ? item : b)) : [...daftar, item];
  }

  // Pratinjau total: isian layar yang sudah lengkap ikut dihitung
  const pratinjau = drafValid ? gabung(sedangUbah ?? kunciBaru(daftar)) : daftar;
  const total = pratinjau.reduce((t, b) => t + subtotal(b), 0);
  const jumlahBouquet = pratinjau.reduce((n, b) => n + b.jumlah, 0);

  function ubahJumlah(delta: number) {
    ubahDraf({ jumlah: Math.min(MAKS_JUMLAH, Math.max(1, draf.jumlah + delta)) });
  }

  function masukkan() {
    if (!drafValid) {
      toast("Isi nama dan harga bouquet", "gagal");
      return;
    }
    ubah({ daftar: gabung(sedangUbah ?? kunciBaru(daftar)) });
    kosongkanForm();
  }

  function bukaItem(b: Bouquet) {
    if (drafTerisi && sedangUbah === null) {
      toast("Masukkan bouquet yang sedang diisi dulu", "gagal");
      return;
    }
    ubah({
      draf: { nama: b.nama, harga: b.harga, catatan: b.catatan, jumlah: b.jumlah },
      sedangUbah: b.kunci,
      bukaCatatan: b.catatan !== "",
    });
  }

  function hapusItem() {
    if (sedangUbah === null) return;
    ubah({ daftar: daftar.filter((b) => b.kunci !== sedangUbah) });
    kosongkanForm();
  }

  /** Simpan langsung: isian layar yang lengkap ikut masuk, lalu pesanan dikirim. */
  async function simpan() {
    if (menyimpan) return;
    let akhir = daftar;
    if (drafTerisi) {
      if (!drafValid) {
        toast("Lengkapi nama dan harga bouquet, atau kosongkan form", "gagal");
        return;
      }
      akhir = gabung(sedangUbah ?? kunciBaru(daftar));
    }
    if (akhir.length === 0) {
      toast("Masukkan minimal satu bouquet", "gagal");
      return;
    }
    const hp = rapikanHp(noHp);
    if (!hpValid(hp)) {
      toast("No. HP tidak valid (9 sampai 15 angka)", "gagal");
      return;
    }

    const totalSimpan = akhir.reduce((t, b) => t + subtotal(b), 0);
    setMenyimpan(true);
    try {
      await simpanPenjualan({
        pembeli: hurufAwalKata(pembeli.trim()),
        noHp: hp,
        metode,
        items: akhir.map((b) => ({
          nama: hurufAwalKata(b.nama.trim()),
          harga: bacaAngka(b.harga),
          jumlah: b.jumlah,
          catatan: b.catatan.trim() || null,
        })),
      });
    } catch {
      // Pesanan tetap ada di layar supaya bisa dicoba simpan lagi
      setMenyimpan(false);
      toast("Gagal menyimpan penjualan. Coba lagi.", "gagal");
      return;
    }
    setMenyimpan(false);
    toast(`Penjualan ${rupiah(totalSimpan)} tersimpan`);
    resetPesanan();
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
      <JudulHalaman
        judul="Catat Penjualan"
        aksi={
          daftar.length > 0 || drafTerisi ? (
            <button
              type="button"
              onClick={() => setKonfirmKosong(true)}
              className="text-xs font-semibold text-ink-700 underline underline-offset-2"
            >
              Kosongkan
            </button>
          ) : undefined
        }
      />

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
              className={cn(
                "sk-card shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold text-ink-900 after:hidden",
                sedangUbah === b.kunci && "ring-2 ring-gold-400"
              )}
            >
              {b.nama} × {b.jumlah}
            </button>
          ))}
        </div>
      )}

      {/* Satu kartu untuk bouquet yang sedang diisi, tanpa garis jahitan supaya tidak ramai */}
      <div className="sk-card space-y-3 p-4 after:hidden">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-ink-900">
            {sedangUbah !== null ? "Ubah bouquet" : `Bouquet ke-${daftar.length + 1}`}
          </p>
          {sedangUbah !== null && (
            <button type="button" onClick={kosongkanForm} className="text-xs font-semibold text-ink-700">
              Batal
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            aria-label="Nama bouquet"
            autoCapitalize="words"
            placeholder="Nama bunga"
            className={cn(ISIAN, "min-w-0 flex-1")}
            value={draf.nama}
            onChange={(e) => ubahDraf({ nama: hurufAwalKata(e.target.value) })}
          />
          <div className="relative w-32 shrink-0">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-700/50">
              Rp
            </span>
            <input
              aria-label="Harga satuan"
              inputMode="numeric"
              placeholder="0"
              className={cn(ISIAN, "pl-9 text-right")}
              value={draf.harga}
              onChange={(e) => ubahDraf({ harga: formatTitik(e.target.value) })}
            />
          </div>
        </div>

        {bukaCatatan || draf.catatan !== "" ? (
          <div>
            <textarea
              aria-label="Catatan"
              autoFocus={bukaCatatan && draf.catatan === ""}
              rows={2}
              maxLength={MAKS_CATATAN}
              placeholder="Catatan"
              className={cn(ISIAN, "resize-none")}
              value={draf.catatan}
              onChange={(e) => ubahDraf({ catatan: e.target.value.slice(0, MAKS_CATATAN) })}
            />
            {draf.catatan.length > 0 && (
              <p className="mt-1 text-right text-[11px] font-medium text-ink-700/70">
                {draf.catatan.length}/{MAKS_CATATAN}
              </p>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => ubah({ bukaCatatan: true })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600"
          >
            <Plus className="h-3.5 w-3.5" /> Catatan
          </button>
        )}

        <div className="flex items-center justify-between border-t border-cream-300/70 pt-3">
          <div>
            <p className="text-sm font-semibold text-ink-700">Jumlah</p>
            {drafValid && <p className="text-sm font-extrabold text-gold-600">{rupiah(subtotal(draf))}</p>}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="cream"
              size="icon"
              className="h-10 w-10 rounded-full"
              onClick={() => ubahJumlah(-1)}
              disabled={draf.jumlah <= 1}
              aria-label="Kurangi jumlah"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-9 text-center font-display text-xl font-bold text-ink-900" aria-live="polite">
              {draf.jumlah}
            </span>
            <Button
              size="icon"
              className="h-10 w-10 rounded-full"
              onClick={() => ubahJumlah(1)}
              disabled={draf.jumlah >= MAKS_JUMLAH}
              aria-label="Tambah jumlah"
            >
              <Plus className="h-4 w-4" />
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

      {/* Pembeli dan metode bayar langsung di halaman, tanpa dialog tambahan */}
      <div className="sk-card mt-4 space-y-3 p-4 after:hidden">
        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-700/50" aria-hidden="true" />
            <input
              aria-label="Nama pembeli"
              autoCapitalize="words"
              placeholder="Nama pembeli"
              className={cn(ISIAN, "pl-9")}
              value={pembeli}
              onChange={(e) => ubah({ pembeli: hurufAwalKata(e.target.value) })}
            />
          </div>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-700/50" aria-hidden="true" />
            <input
              aria-label="No. HP"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="No. HP"
              className={cn(ISIAN, "pl-9")}
              value={noHp}
              onChange={(e) => ubah({ noHp: e.target.value.replace(/[^\d+\s-]/g, "") })}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-ink-700">Bayar</span>
          <div className="sk-inset sk-seg w-48" role="radiogroup" aria-label="Metode bayar">
            <button
              type="button"
              role="radio"
              aria-checked={metode === "tunai"}
              data-active={metode === "tunai"}
              className="sk-seg-item flex items-center justify-center gap-1.5"
              onClick={() => ubah({ metode: "tunai" })}
            >
              <Banknote className="h-4 w-4" /> Tunai
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={metode === "transfer"}
              data-active={metode === "transfer"}
              className="sk-seg-item flex items-center justify-center gap-1.5"
              onClick={() => ubah({ metode: "transfer" })}
            >
              <Landmark className="h-4 w-4" /> Transfer
            </button>
          </div>
        </div>
      </div>

      {/* Bar ringkas: total besar dan tombol Simpan. Disembunyikan saat keyboard terbuka supaya tidak menutupi isian. */}
      {!keyboardTerbuka && (
        <div className="fixed inset-x-0 bottom-[76px] z-30 mx-auto w-full max-w-md px-3">
          <div className="sk-card flex items-center justify-between gap-3 p-3">
            <div className="pl-1">
              <p className="text-xs font-semibold text-ink-700">{jumlahBouquet} bouquet</p>
              <p className="font-display text-2xl font-bold leading-tight text-ink-900">{rupiah(total)}</p>
            </div>
            <Button onClick={simpan} disabled={menyimpan || (daftar.length === 0 && !drafValid)}>
              {menyimpan && <Loader2 className="h-4 w-4 animate-spin" />}
              Simpan
            </Button>
          </div>
        </div>
      )}

      <NotaDialog penjualan={nota} onTutup={() => setNota(null)} />

      <Konfirmasi
        buka={konfirmKosong}
        onTutup={() => setKonfirmKosong(false)}
        judul="Kosongkan pesanan?"
        teks="Semua bouquet dan isian pembeli di layar ini dihapus. Penjualan yang sudah tersimpan tidak terpengaruh."
        labelYa="Ya, kosongkan"
        onYa={() => {
          resetPesanan();
          setKonfirmKosong(false);
        }}
      />
    </div>
  );
}
