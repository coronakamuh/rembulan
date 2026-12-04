import { useEffect, useMemo, useState } from "react";
import { Banknote, Landmark, Loader2, Minus, Phone, Plus, ReceiptText, Trash2, User, X } from "lucide-react";
import { bacaAngka, formatTitik, hurufAwalKata, rupiah } from "@/lib/format";
import { useKeyboardTerbuka } from "@/lib/keyboard";
import { saranNama, type SaranNama } from "@/lib/saran";
import { cn } from "@/lib/utils";
import type { Penjualan, StatusBayar } from "@/lib/tipe";
import { useBunga } from "@/store/bunga";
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

const STATUS: { id: StatusBayar; label: string }[] = [
  { id: "belum", label: "Belum lunas" },
  { id: "dp", label: "DP" },
  { id: "lunas", label: "Lunas" },
];

const subtotal = (b: { harga: string; jumlah: number }) => bacaAngka(b.harga) * b.jumlah;

/** No. HP: spasi dan strip dibuang; kosong boleh, kalau diisi harus 9 sampai 15 angka (boleh diawali +). */
function rapikanHp(mentah: string): string {
  return mentah.replace(/[\s-]/g, "");
}
function hpValid(hp: string): boolean {
  return hp === "" || /^\+?\d{9,15}$/.test(hp);
}

/**
 * Masukkan bouquet yang namanya belum ada ke katalog (tanpa foto, harga dari pesanan).
 * Nama dibandingkan tanpa peduli huruf besar/kecil; bunga yang sudah ada tidak diubah.
 * Gagal di sini tidak boleh menggagalkan penjualan, jadi semua error ditelan. Mengembalikan jumlah bunga baru.
 */
async function masukKeKatalog(items: Bouquet[]): Promise<number> {
  let baru = 0;
  try {
    const { muat, simpan } = useBunga.getState();
    // Muat ulang dulu supaya perbandingan memakai katalog terbaru; kalau gagal, jangan menambah (bisa dobel).
    if (!(await muat())) return 0;
    const kunci = (s: string) => s.trim().toLowerCase();
    const sudah = new Set((useBunga.getState().daftar ?? []).map((b) => kunci(b.nama)));
    for (const b of items) {
      const nama = hurufAwalKata(b.nama.trim());
      if (nama === "" || sudah.has(kunci(nama))) continue;
      sudah.add(kunci(nama));
      await simpan({
        nama,
        harga: bacaAngka(b.harga),
        keterangan: null,
        fotoLama: null,
        fotoBaru: null,
        hapusFoto: false,
      });
      baru += 1;
    }
  } catch {
    // sengaja diabaikan, lihat catatan di atas
  }
  return baru;
}

export default function JualPage({ onTersimpan }: { onTersimpan?: () => void }) {
  const toast = useToast();
  const simpanPenjualan = usePenjualan((s) => s.simpan);
  const muatRiwayat = usePenjualan((s) => s.muatRiwayat);
  const riwayat = usePenjualan((s) => s.riwayat);
  const katalog = useBunga((s) => s.daftar);
  const muatBunga = useBunga((s) => s.muat);

  // Pesanan yang sedang dicatat disimpan di store, jadi tidak hilang saat pindah tab
  const daftar = usePesanan((s) => s.daftar);
  const draf = usePesanan((s) => s.draf);
  const sedangUbah = usePesanan((s) => s.sedangUbah);
  const bukaCatatan = usePesanan((s) => s.bukaCatatan);
  const pembeli = usePesanan((s) => s.pembeli);
  const noHp = usePesanan((s) => s.noHp);
  const metode = usePesanan((s) => s.metode);
  const status = usePesanan((s) => s.status);
  const dp = usePesanan((s) => s.dp);
  const ubah = usePesanan((s) => s.ubah);
  const ubahDraf = usePesanan((s) => s.ubahDraf);
  const kosongkanForm = usePesanan((s) => s.kosongkanForm);
  const resetPesanan = usePesanan((s) => s.reset);

  const keyboardTerbuka = useKeyboardTerbuka();
  const [menyimpan, setMenyimpan] = useState(false);
  const [konfirmKosong, setKonfirmKosong] = useState(false);
  /** Daftar saran nama terbuka selama kolom nama dipilih. */
  const [bukaSaran, setBukaSaran] = useState(false);
  /** Penjualan yang baru disimpan di halaman ini, supaya notanya bisa langsung dibuka. */
  const [terakhir, setTerakhir] = useState<Penjualan | null>(null);
  const [nota, setNota] = useState<Penjualan | null>(null);

  // Sumber saran nama: katalog dan riwayat penjualan (150 terakhir). Dimuat sekali saat halaman dibuka.
  useEffect(() => {
    void muatBunga();
    if (usePenjualan.getState().riwayat === null) void muatRiwayat();
  }, [muatBunga, muatRiwayat]);

  const saran = useMemo(() => saranNama(draf.nama, katalog, riwayat), [draf.nama, katalog, riwayat]);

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
  const dpAngka = bacaAngka(dp);

  function ubahJumlah(delta: number) {
    ubahDraf({ jumlah: Math.min(MAKS_JUMLAH, Math.max(1, draf.jumlah + delta)) });
  }

  /** Pilih saran: nama terisi, dan harga ikut terisi kalau kolom harga masih kosong. */
  function pilihSaran(s: SaranNama) {
    ubahDraf(
      bacaAngka(draf.harga) === 0 && s.harga > 0
        ? { nama: s.nama, harga: formatTitik(String(Math.round(s.harga))) }
        : { nama: s.nama }
    );
    setBukaSaran(false);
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
    // Jumlah yang sudah dibayar: lunas = semua, DP = nominal DP, belum lunas = 0
    let dibayar = 0;
    if (status === "lunas") {
      dibayar = totalSimpan;
    } else if (status === "dp") {
      dibayar = bacaAngka(dp);
      if (dibayar <= 0 || dibayar >= totalSimpan) {
        toast("DP harus lebih dari 0 dan kurang dari total", "gagal");
        return;
      }
    }

    setMenyimpan(true);
    try {
      await simpanPenjualan({
        pembeli: hurufAwalKata(pembeli.trim()),
        noHp: hp,
        metode,
        dibayar,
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

    // Bouquet yang belum ada di katalog ikut masuk ke katalog
    const bungaBaru = await masukKeKatalog(akhir);
    setMenyimpan(false);
    toast(
      bungaBaru > 0
        ? `Penjualan ${rupiah(totalSimpan)} tersimpan, ${bungaBaru} bunga baru masuk katalog`
        : `Penjualan ${rupiah(totalSimpan)} tersimpan`
    );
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

        <div className="relative flex items-center gap-2">
          <input
            aria-label="Nama bouquet"
            aria-autocomplete="list"
            autoComplete="off"
            autoCapitalize="words"
            placeholder="Nama bunga"
            className={cn(ISIAN, "min-w-0 flex-1")}
            value={draf.nama}
            onFocus={() => setBukaSaran(true)}
            onBlur={() => setBukaSaran(false)}
            onChange={(e) => {
              ubahDraf({ nama: hurufAwalKata(e.target.value) });
              setBukaSaran(true);
            }}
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

          {/* Saran nama dari katalog dan penjualan sebelumnya. pointerdown dicegah supaya kolom nama tidak kehilangan fokus sebelum saran terpilih. */}
          {bukaSaran && saran.length > 0 && (
            <ul
              role="listbox"
              aria-label="Saran nama bunga"
              onPointerDown={(e) => e.preventDefault()}
              className="absolute inset-x-0 top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-xl border border-cream-300 bg-white p-1 shadow-lg"
            >
              {saran.map((s) => (
                <li key={s.nama.toLowerCase()} role="option" aria-selected={false}>
                  <button
                    type="button"
                    onClick={() => pilihSaran(s)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left active:bg-cream-100"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-ink-900">{s.nama}</span>
                      <span className="block text-[11px] text-ink-700/60">
                        {s.asal === "katalog" ? "Katalog" : "Pernah dijual"}
                      </span>
                    </span>
                    {s.harga > 0 && <span className="shrink-0 text-sm font-extrabold text-gold-600">{rupiah(s.harga)}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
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

      {/* Pembeli, status bayar, dan metode bayar langsung di halaman, tanpa dialog tambahan */}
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

        <div className="sk-inset sk-seg" role="radiogroup" aria-label="Status pembayaran">
          {STATUS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={status === s.id}
              data-active={status === s.id}
              className="sk-seg-item"
              onClick={() => ubah({ status: s.id })}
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
                onChange={(e) => ubah({ dp: formatTitik(e.target.value) })}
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
        )}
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
