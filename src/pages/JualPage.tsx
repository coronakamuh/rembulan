import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Banknote, ChevronRight, Landmark, Loader2, Minus, Plus, Trash2, X } from "lucide-react";
import { bacaAngka, formatTitik, hurufAwalKata, rupiah } from "@/lib/format";
import { useKeyboardTerbuka } from "@/lib/keyboard";
import { saranNama, type SaranNama } from "@/lib/saran";
import { cn } from "@/lib/utils";
import type { Penjualan, StatusBayar } from "@/lib/tipe";
import { useBunga } from "@/store/bunga";
import { usePenjualan } from "@/store/penjualan";
import { MAKS_JUMLAH, kunciBaru, usePesanan, type Bouquet } from "@/store/pesanan";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Konfirmasi } from "@/components/common";
import NotaDialog from "@/components/NotaDialog";
import { useToast } from "@/components/toast";

const MAKS_CATATAN = 200;

const STATUS: { id: StatusBayar; label: string }[] = [
  { id: "belum", label: "Belum lunas" },
  { id: "dp", label: "DP" },
  { id: "lunas", label: "Lunas" },
];

const subtotal = (b: { harga: string; jumlah: number }) => bacaAngka(b.harga) * b.jumlah;

/** Kunci pembanding dua bouquet: nama (tanpa peduli huruf besar/kecil dan spasi tepi) dan harga dalam angka. */
const kunciSama = (b: { nama: string; harga: string }) => `${b.nama.trim().toLowerCase()}|${bacaAngka(b.harga)}`;

/**
 * Gabungkan bouquet yang namanya dan harganya sama jadi satu baris (urutan mengikuti kemunculan pertama).
 * Jumlah dijumlahkan; catatan yang berbeda disatukan dengan "; ". Kalau jumlah gabungan melebihi
 * MAKS_JUMLAH, baris itu dibiarkan terpisah supaya total tidak berubah.
 */
function gabungkanSama(items: Bouquet[]): Bouquet[] {
  const hasil: Bouquet[] = [];
  for (const b of items) {
    const kunci = kunciSama(b);
    const ada = hasil.find((h) => kunciSama(h) === kunci && h.jumlah + b.jumlah <= MAKS_JUMLAH);
    if (!ada) {
      hasil.push({ ...b });
      continue;
    }
    ada.jumlah += b.jumlah;
    const catatan = [ada.catatan.trim(), b.catatan.trim()].filter((c, i, a) => c !== "" && a.indexOf(c) === i);
    ada.catatan = catatan.join("; ").slice(0, MAKS_CATATAN);
  }
  return hasil;
}

/** No. HP: spasi dan strip dibuang; kosong boleh, kalau diisi harus 9 sampai 15 angka (boleh diawali +). */
function rapikanHp(mentah: string): string {
  return mentah.replace(/[\s-]/g, "");
}
function hpValid(hp: string): boolean {
  return hp === "" || /^\+?\d{9,15}$/.test(hp);
}

/** Pilihan satu dari beberapa, bentuknya sama dengan kolom isian (`sk-inset`); yang aktif disorot. */
function Pilihan<T extends string>({
  nilai,
  pilihan,
  onPilih,
  label,
  className,
}: {
  nilai: T;
  pilihan: { id: T; label: string; ikon?: ReactNode }[];
  onPilih: (id: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("sk-inset sk-seg", className)}>
      {pilihan.map((p) => (
        <button
          key={p.id}
          type="button"
          role="radio"
          aria-checked={nilai === p.id}
          data-active={nilai === p.id}
          className="sk-seg-item flex items-center justify-center gap-1.5"
          onClick={() => onPilih(p.id)}
        >
          {p.ikon}
          {p.label}
        </button>
      ))}
    </div>
  );
}

/** Kepala kartu: judul tebal dan keterangan kecil, sama seperti kartu di halaman Pengaturan. */
function KepalaKartu({ judul, teks, aksi }: { judul: string; teks?: string; aksi?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-base font-bold text-ink-900">{judul}</h3>
        {teks && <p className="mt-0.5 text-[13px] text-ink-700">{teks}</p>}
      </div>
      {aksi}
    </div>
  );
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
  /** Kolom No. HP disembunyikan sampai diketuk "+ No. HP" (atau sudah terisi). */
  const [bukaHp, setBukaHp] = useState(false);
  const [konfirmKosong, setKonfirmKosong] = useState(false);
  /** Daftar saran nama terbuka setelah ada ketikan di kolom nama, dan tertutup saat kolom kehilangan fokus. */
  const [bukaSaran, setBukaSaran] = useState(false);
  /** Penjualan yang baru disimpan di halaman ini, supaya notanya bisa langsung dibuka. */
  const [terakhir, setTerakhir] = useState<Penjualan | null>(null);
  const [nota, setNota] = useState<Penjualan | null>(null);

  // Sumber saran nama: katalog dan riwayat penjualan (150 terakhir). Dimuat sekali saat halaman dibuka.
  useEffect(() => {
    void muatBunga();
    if (usePenjualan.getState().riwayat === null) void muatRiwayat();
  }, [muatBunga, muatRiwayat]);

  // Bouquet yang sama (nama dan harga) digabung jadi satu baris. Ini juga merapikan daftar lama dan bunga
  // dari Katalog yang namanya beda huruf besar/kecil. Dilewati saat ada bouquet yang sedang diubah,
  // supaya bouquet itu tidak hilang dari daftar di tengah pengeditan.
  useEffect(() => {
    if (sedangUbah !== null) return;
    const rapi = gabungkanSama(daftar);
    if (rapi.length !== daftar.length) ubah({ daftar: rapi });
  }, [daftar, sedangUbah, ubah]);

  const saran = useMemo(() => saranNama(draf.nama, katalog, riwayat), [draf.nama, katalog, riwayat]);

  const drafTerisi = draf.nama.trim() !== "" || bacaAngka(draf.harga) > 0 || draf.catatan.trim() !== "";
  const drafValid = draf.nama.trim() !== "" && bacaAngka(draf.harga) > 0;

  /** Daftar dengan isian layar digabung (ganti yang sedang diubah, atau tambah baru); bouquet yang sama digabung. */
  function gabung(kunci: number): Bouquet[] {
    const item: Bouquet = { kunci, ...draf, nama: hurufAwalKata(draf.nama.trim()), catatan: draf.catatan.trim() };
    return gabungkanSama(sedangUbah !== null ? daftar.map((b) => (b.kunci === sedangUbah ? item : b)) : [...daftar, item]);
  }

  // Pratinjau total: isian layar yang sudah lengkap ikut dihitung
  const pratinjau = drafValid ? gabung(sedangUbah ?? kunciBaru(daftar)) : daftar;
  const total = pratinjau.reduce((t, b) => t + subtotal(b), 0);
  const jumlahBouquet = pratinjau.reduce((n, b) => n + b.jumlah, 0);
  const dpAngka = bacaAngka(dp);

  // Ringkasan daftar "Dalam pesanan": hanya bouquet yang sudah dimasukkan (isian layar tidak ikut)
  const totalDaftar = daftar.reduce((t, b) => t + subtotal(b), 0);
  const jumlahDaftar = daftar.reduce((n, b) => n + b.jumlah, 0);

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

  const lihatHp = bukaHp || noHp !== "";

  return (
    <div className="flex min-h-[calc(100dvh-13.25rem)] flex-col pb-36">
      {(daftar.length > 0 || drafTerisi) && (
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={() => setKonfirmKosong(true)}
            className="text-xs font-semibold text-ink-700 underline underline-offset-2"
          >
            Kosongkan
          </button>
        </div>
      )}

      {terakhir && (
        <div className="rb-pop mb-4 flex items-center gap-1 rounded-xl bg-cream-100 py-1.5 pl-3 pr-1">
          <p className="min-w-0 flex-1 truncate text-sm text-ink-900">
            <span className="font-semibold">Tersimpan</span> · {terakhir.pembeli || "Tanpa nama"} · {rupiah(terakhir.total)}
          </p>
          <Button variant="ghost" size="sm" onClick={() => setNota(terakhir)}>
            Lihat nota
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setTerakhir(null)} aria-label="Tutup">
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Bouquet yang sedang diisi: kartu bergaya Pengaturan (judul, keterangan, label di atas tiap kolom) */}
      <section className="sk-card space-y-4 p-4">
        <KepalaKartu
          judul={sedangUbah !== null ? "Ubah bouquet" : daftar.length === 0 ? "Bouquet" : `Bouquet ke-${daftar.length + 1}`}
          teks={
            sedangUbah !== null
              ? "Ubah isinya lalu simpan perubahan."
              : drafTerisi
                ? "Belum dimasukkan ke pesanan."
                : "Isi nama, harga, dan jumlah, lalu masukkan ke pesanan."
          }
          aksi={
            sedangUbah !== null ? (
              <button type="button" onClick={kosongkanForm} className="shrink-0 py-1 text-xs font-semibold text-ink-700">
                Batal
              </button>
            ) : undefined
          }
        />

        <div>
          <Label htmlFor="jl-nama">Nama bouquet</Label>
          <div className="relative">
            <Input
              id="jl-nama"
              aria-autocomplete="list"
              autoComplete="off"
              autoCapitalize="words"
              placeholder="Contoh: Mawar Merah"
              value={draf.nama}
              onBlur={() => setBukaSaran(false)}
              onChange={(e) => {
                ubahDraf({ nama: hurufAwalKata(e.target.value) });
                setBukaSaran(true);
              }}
            />

            {/* Saran nama dari katalog dan penjualan sebelumnya. Muncul hanya setelah ada ketikan (tidak saat kolom baru diketuk). pointerdown dicegah supaya kolom nama tidak kehilangan fokus sebelum saran terpilih. */}
            {bukaSaran && draf.nama.trim() !== "" && saran.length > 0 && (
              <ul
                role="listbox"
                aria-label="Saran nama bunga"
                onPointerDown={(e) => e.preventDefault()}
                className="absolute inset-x-0 top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-2xl border border-cream-300 bg-white p-1 shadow-lg"
              >
                {saran.map((s) => (
                  <li key={s.nama.toLowerCase()} role="option" aria-selected={false}>
                    <button
                      type="button"
                      onClick={() => pilihSaran(s)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left active:bg-cream-100"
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
        </div>

        <div className="flex items-end gap-3">
          <div className="min-w-0 flex-1">
            <Label htmlFor="jl-harga">Harga satuan</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-700/50">
                Rp
              </span>
              <Input
                id="jl-harga"
                inputMode="numeric"
                placeholder="0"
                className="pl-11 text-right"
                value={draf.harga}
                onChange={(e) => ubahDraf({ harga: formatTitik(e.target.value) })}
              />
            </div>
          </div>
          <div className="shrink-0">
            <Label>Jumlah</Label>
            <div className="flex h-12 items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-full border border-gold-400/70 text-gold-600 disabled:border-gold-400/40 disabled:text-gold-600/40"
                onClick={() => ubahJumlah(-1)}
                disabled={draf.jumlah <= 1}
                aria-label="Kurangi jumlah"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-8 text-center font-display text-xl font-bold text-ink-900" aria-live="polite">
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
        {drafValid && draf.jumlah > 1 && (
          <p className="-mt-2 text-right text-sm font-extrabold text-gold-600">Subtotal {rupiah(subtotal(draf))}</p>
        )}

        {bukaCatatan || draf.catatan !== "" ? (
          <div>
            <Label htmlFor="jl-catatan">Catatan</Label>
            <Textarea
              id="jl-catatan"
              autoFocus={bukaCatatan && draf.catatan === ""}
              maxLength={MAKS_CATATAN}
              placeholder="Contoh: kartu ucapan, warna pita"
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
            className="inline-flex items-center gap-1 py-1 text-xs font-semibold text-gold-600"
          >
            <Plus className="h-3.5 w-3.5" /> Catatan
          </button>
        )}

        <Button
          variant="ghost"
          className="w-full border border-gold-400 text-gold-600 hover:bg-gold-100/60 active:bg-gold-100"
          onClick={masukkan}
        >
          <Plus className="h-4 w-4" /> {sedangUbah !== null ? "Simpan perubahan" : "Masukkan ke pesanan"}
        </Button>
        {sedangUbah !== null && (
          <Button variant="ghost" className="w-full text-[#a44a37]" onClick={hapusItem}>
            <Trash2 className="h-4 w-4" /> Hapus bouquet ini
          </Button>
        )}
      </section>

      {/* Bouquet yang sudah masuk pesanan: satu blok, baris dipisah garis tipis; harga satuan di bawah nama, total di ujung */}
      {daftar.length > 0 && (
        <section className="sk-card mt-5 space-y-3 p-4" aria-label="Bouquet dalam pesanan">
          <KepalaKartu judul="Dalam pesanan" teks={`${jumlahDaftar} bouquet. Ketuk baris untuk mengubah atau menghapus.`} />
          <ul className="divide-y divide-cream-300/70 overflow-hidden rounded-2xl bg-cream-100">
            {daftar.map((b) => (
              <li key={b.kunci}>
                <button
                  type="button"
                  onClick={() => bukaItem(b)}
                  aria-pressed={sedangUbah === b.kunci}
                  className={cn(
                    "flex w-full items-center gap-2 px-3.5 py-2.5 text-left",
                    sedangUbah === b.kunci && "ring-2 ring-inset ring-gold-400"
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink-900">
                      {b.nama} × {b.jumlah}
                    </span>
                    <span className="block text-xs text-ink-700/70">{rupiah(bacaAngka(b.harga))}</span>
                    {b.catatan && <span className="block truncate text-xs text-ink-700/70">{b.catatan}</span>}
                  </span>
                  <span className="shrink-0 text-sm font-extrabold text-ink-900">{rupiah(subtotal(b))}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-700/60" aria-hidden="true" />
                </button>
              </li>
            ))}
            <li className="flex items-center justify-between bg-cream-300/40 px-3.5 py-2.5 text-sm font-extrabold text-ink-900">
              <span>Total</span>
              <span>{rupiah(totalDaftar)}</span>
            </li>
          </ul>
        </section>
      )}

      {/* Pembeli dan pembayaran: dua kartu di bagian bawah, dekat jempol */}
      <div className="min-h-5 flex-1" aria-hidden="true" />
      <div className="space-y-5">
        <section className="sk-card space-y-4 p-4">
          <KepalaKartu
            judul="Pembeli"
            teks="Boleh dikosongkan."
            aksi={
              !lihatHp ? (
                <button
                  type="button"
                  onClick={() => setBukaHp(true)}
                  className="inline-flex shrink-0 items-center gap-1 py-1 text-xs font-semibold text-gold-600"
                >
                  <Plus className="h-3.5 w-3.5" /> No. HP
                </button>
              ) : undefined
            }
          />

          <div>
            <Label htmlFor="jl-pembeli">Nama pembeli</Label>
            <Input
              id="jl-pembeli"
              autoCapitalize="words"
              placeholder="Contoh: Ibu Sari"
              value={pembeli}
              onChange={(e) => ubah({ pembeli: hurufAwalKata(e.target.value) })}
            />
          </div>
          {lihatHp && (
            <div>
              <Label htmlFor="jl-hp">No. HP</Label>
              <Input
                id="jl-hp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="08xxxxxxxxxx"
                value={noHp}
                onChange={(e) => ubah({ noHp: e.target.value.replace(/[^\d+\s-]/g, "") })}
              />
            </div>
          )}
        </section>

        <section className="sk-card space-y-4 p-4">
          <KepalaKartu judul="Pembayaran" teks="Bawaan: belum lunas. DP dan Lunas meminta metode bayar." />

          <div>
            <Label>Status pembayaran</Label>
            <Pilihan label="Status pembayaran" nilai={status} pilihan={STATUS} onPilih={(id) => ubah({ status: id })} />
          </div>

          {status === "dp" && (
            <div>
              <Label htmlFor="jl-dp">Jumlah DP</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-700/50">
                  Rp
                </span>
                <Input
                  id="jl-dp"
                  inputMode="numeric"
                  placeholder="0"
                  className="pl-11 text-right"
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
            <div>
              <Label>{status === "dp" ? "Metode DP" : "Metode bayar"}</Label>
              <Pilihan
                label="Metode bayar"
                nilai={metode}
                pilihan={[
                  { id: "tunai", label: "Tunai", ikon: <Banknote className="h-4 w-4" /> },
                  { id: "transfer", label: "Transfer", ikon: <Landmark className="h-4 w-4" /> },
                ]}
                onPilih={(id) => ubah({ metode: id })}
              />
            </div>
          )}
        </section>
      </div>

      {/* Bar ringkas: total dan tombol Simpan. Disembunyikan saat keyboard terbuka supaya tidak menutupi isian. */}
      {!keyboardTerbuka && (
        <div className="fixed inset-x-0 bottom-[76px] z-30 mx-auto w-full max-w-md px-3">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-cream-300 bg-cream-50/95 p-3 shadow-md backdrop-blur">
            {jumlahBouquet === 0 ? (
              <p className="max-w-[10rem] pl-1 text-xs font-semibold leading-snug text-ink-700">
                Isi nama dan harga bunga dulu
              </p>
            ) : (
              <div className="pl-1">
                <p className="text-xs font-semibold text-ink-700">{jumlahBouquet} bouquet</p>
                <p className="font-display text-2xl font-bold leading-tight text-ink-900">{rupiah(total)}</p>
              </div>
            )}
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
