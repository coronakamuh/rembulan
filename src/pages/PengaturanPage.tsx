import { useRef, useState, type ChangeEvent } from "react";
import { Download, FileSpreadsheet, ImagePlus, Loader2, LogOut, RotateCcw, Trash2, Upload } from "lucide-react";
import { APP_NAME, APP_VERSION, cn } from "@/lib/utils";
import { DAFTAR_TEMA } from "@/lib/tema";
import { logoDariFile } from "@/lib/nota";
import { bacaCadangan, cadangkan, eksporExcel, pulihkan, type IsiCadangan } from "@/lib/cadangan";
import { supabase } from "@/lib/supabase";
import type { TemaId } from "@/lib/tipe";
import { PENGATURAN_BAWAAN, usePengaturan } from "@/store/pengaturan";
import { useBunga } from "@/store/bunga";
import { usePenjualan } from "@/store/penjualan";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/toast";
import { JudulHalaman, Konfirmasi } from "@/components/common";

export default function PengaturanPage() {
  const toast = useToast();
  const pengaturan = usePengaturan((s) => s.pengaturan);
  const simpan = usePengaturan((s) => s.simpan);
  const setelUlang = usePengaturan((s) => s.setelUlang);

  // Isian kepala nota disimpan di draf dulu, baru masuk pengaturan saat tombol Simpan ditekan
  const [nama, setNama] = useState(pengaturan.namaUsaha);
  const [alamat, setAlamat] = useState(pengaturan.alamat);
  const [ucapan, setUcapan] = useState(pengaturan.ucapan);
  const [logo, setLogo] = useState<string | null>(pengaturan.logo);
  const [memprosesLogo, setMemprosesLogo] = useState(false);
  const [bukaReset, setBukaReset] = useState(false);
  const [bukaKeluar, setBukaKeluar] = useState(false);
  const [sibuk, setSibuk] = useState<"cadangan" | "excel" | null>(null);
  const [pulih, setPulih] = useState<{ nama: string; isi: IsiCadangan } | null>(null);
  const [memulihkan, setMemulihkan] = useState(false);
  const berkas = useRef<HTMLInputElement>(null);
  const berkasCadangan = useRef<HTMLInputElement>(null);

  const berubah =
    nama !== pengaturan.namaUsaha ||
    alamat !== pengaturan.alamat ||
    ucapan !== pengaturan.ucapan ||
    logo !== pengaturan.logo;

  function simpanKepala() {
    const namaFix = nama.trim() || PENGATURAN_BAWAAN.namaUsaha;
    const ok = simpan({ namaUsaha: namaFix, alamat: alamat.trim(), ucapan: ucapan.trim(), logo });
    setNama(namaFix);
    setAlamat(alamat.trim());
    setUcapan(ucapan.trim());
    if (ok) toast("Pengaturan nota tersimpan");
    else toast("Tidak bisa menyimpan di perangkat ini", "galat");
  }

  async function pilihLogo(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setMemprosesLogo(true);
    try {
      setLogo(await logoDariFile(f));
    } catch (err) {
      toast(err instanceof Error ? err.message : "Logo gagal diproses", "galat");
    } finally {
      setMemprosesLogo(false);
    }
  }

  function pilihTema(id: TemaId) {
    if (id === pengaturan.tema) return;
    if (!simpan({ tema: id })) toast("Tema dipakai, tapi tidak bisa disimpan di perangkat ini", "galat");
  }

  function kembalikan() {
    const ok = setelUlang();
    setNama(PENGATURAN_BAWAAN.namaUsaha);
    setAlamat(PENGATURAN_BAWAAN.alamat);
    setUcapan(PENGATURAN_BAWAAN.ucapan);
    setLogo(PENGATURAN_BAWAAN.logo);
    setBukaReset(false);
    if (ok) toast("Pengaturan dikembalikan ke bawaan");
    else toast("Tidak bisa menyimpan di perangkat ini", "galat");
  }

  async function jalankanCadangan() {
    if (sibuk) return;
    setSibuk("cadangan");
    try {
      const h = await cadangkan();
      toast(`Cadangan diunduh: ${h.penjualan} penjualan, ${h.bunga} bunga`);
    } catch {
      toast("Gagal membuat cadangan. Coba lagi.", "galat");
    } finally {
      setSibuk(null);
    }
  }

  async function jalankanExcel() {
    if (sibuk) return;
    setSibuk("excel");
    try {
      const n = await eksporExcel();
      toast(`Excel diunduh: ${n} penjualan`);
    } catch {
      toast("Gagal membuat Excel. Coba lagi.", "galat");
    } finally {
      setSibuk(null);
    }
  }

  async function pilihCadangan(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      setPulih({ nama: f.name, isi: await bacaCadangan(f) });
    } catch (err) {
      toast(err instanceof Error ? err.message : "Berkas cadangan tidak bisa dibaca", "galat");
    }
  }

  async function jalankanPulih() {
    if (!pulih || memulihkan) return;
    setMemulihkan(true);
    try {
      const h = await pulihkan(pulih.isi);
      // Isian kepala nota ikut disegarkan karena pengaturan bisa berubah
      const p = usePengaturan.getState().pengaturan;
      setNama(p.namaUsaha);
      setAlamat(p.alamat);
      setUcapan(p.ucapan);
      setLogo(p.logo);
      // Muat ulang daftar supaya halaman lain langsung menampilkan data yang baru masuk
      await Promise.all([useBunga.getState().muat(), usePenjualan.getState().muatRiwayat()]);
      if (h.penjualanBaru === 0 && h.bungaBaru === 0) {
        toast("Tidak ada data baru. Semua isi cadangan sudah ada.");
      } else {
        toast(`Dipulihkan: ${h.penjualanBaru} penjualan dan ${h.bungaBaru} bunga ditambahkan`);
      }
    } catch (err) {
      const pesan = err instanceof Error ? err.message : (err as { message?: string } | null)?.message;
      toast(`Gagal memulihkan${pesan ? `: ${pesan}` : ". Coba lagi."}`, "galat");
    } finally {
      setMemulihkan(false);
      setPulih(null);
    }
  }

  return (
    <div className="space-y-5">
      <JudulHalaman judul="Pengaturan" />

      <section className="sk-card space-y-4 p-4">
        <div>
          <h3 className="text-base font-bold text-ink-900">Kepala nota</h3>
          <p className="mt-0.5 text-[13px] text-ink-700">Tampil di nota struk. Disimpan di perangkat ini saja.</p>
        </div>

        <div>
          <Label htmlFor="pg-nama">Nama usaha</Label>
          <Input id="pg-nama" value={nama} maxLength={40} onChange={(e) => setNama(e.target.value)} />
        </div>

        <div>
          <Label htmlFor="pg-alamat">Alamat atau keterangan</Label>
          <Input id="pg-alamat" value={alamat} maxLength={80} onChange={(e) => setAlamat(e.target.value)} />
        </div>

        <div>
          <Label htmlFor="pg-ucapan">Ucapan di bawah nota</Label>
          <Textarea id="pg-ucapan" value={ucapan} maxLength={120} onChange={(e) => setUcapan(e.target.value)} />
        </div>

        <div>
          <Label>Logo</Label>
          <div className="flex items-center gap-3">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-black/10 bg-white">
              {logo ? (
                <img src={logo} alt="Logo nota" className="max-h-full max-w-full object-contain" />
              ) : (
                <ImagePlus className="h-6 w-6 text-ink-700/50" strokeWidth={1.5} />
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="cream" size="sm" onClick={() => berkas.current?.click()} disabled={memprosesLogo}>
                <ImagePlus className="h-4 w-4" /> {logo ? "Ganti" : "Pilih logo"}
              </Button>
              {logo && (
                <Button variant="ghost" size="sm" onClick={() => setLogo(null)}>
                  <Trash2 className="h-4 w-4" /> Hapus
                </Button>
              )}
            </div>
            <input ref={berkas} type="file" accept="image/*" className="hidden" onChange={pilihLogo} />
          </div>
        </div>

        <Button className="w-full" onClick={simpanKepala} disabled={!berubah || memprosesLogo}>
          Simpan
        </Button>
      </section>

      <section className="sk-card space-y-3 p-4">
        <div>
          <h3 className="text-base font-bold text-ink-900">Tema</h3>
          <p className="mt-0.5 text-[13px] text-ink-700">Langsung berlaku begitu dipilih.</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {DAFTAR_TEMA.map((t) => {
            const aktif = pengaturan.tema === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => pilihTema(t.id)}
                aria-pressed={aktif}
                className={cn(
                  "sk-card flex flex-col items-center gap-2 p-3 text-center text-[12px] font-semibold text-ink-900",
                  aktif && "ring-2 ring-gold-500"
                )}
              >
                <span className="flex -space-x-1.5">
                  {t.contoh.map((warna, i) => (
                    <span
                      key={i}
                      className="h-6 w-6 rounded-full border border-black/10"
                      style={{ background: warna }}
                    />
                  ))}
                </span>
                {t.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="sk-card space-y-3 p-4">
        <div>
          <h3 className="text-base font-bold text-ink-900">Data</h3>
          <p className="mt-0.5 text-[13px] text-ink-700">
            Cadangan (JSON) berisi penjualan, katalog bunga, dan pengaturan; foto bunga tidak ikut. Excel berisi rekap penjualan.
            Pulihkan memasukkan kembali data dari berkas cadangan.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="cream" onClick={jalankanCadangan} disabled={sibuk !== null || memulihkan}>
            {sibuk === "cadangan" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Cadangkan
          </Button>
          <Button variant="cream" onClick={jalankanExcel} disabled={sibuk !== null || memulihkan}>
            {sibuk === "excel" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />} Ekspor Excel
          </Button>
        </div>
        <Button
          variant="cream"
          className="w-full"
          onClick={() => berkasCadangan.current?.click()}
          disabled={sibuk !== null || memulihkan}
        >
          <Upload className="h-4 w-4" /> Pulihkan dari cadangan
        </Button>
        <input
          ref={berkasCadangan}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={pilihCadangan}
        />
      </section>

      <Button variant="cream" className="w-full" onClick={() => setBukaReset(true)}>
        <RotateCcw className="h-4 w-4" /> Kembalikan ke bawaan
      </Button>

      <section className="sk-card space-y-3 p-4">
        <div>
          <h3 className="text-base font-bold text-ink-900">Akun</h3>
          <p className="mt-0.5 text-[13px] text-ink-700">Kamu perlu login lagi untuk memakai aplikasi setelah keluar.</p>
        </div>
        <Button variant="cream" className="w-full" onClick={() => setBukaKeluar(true)}>
          <LogOut className="h-4 w-4" /> Keluar
        </Button>
      </section>

      <p className="pb-2 text-center text-xs font-semibold text-ink-700/70">
        {APP_NAME} {APP_VERSION}
      </p>

      <Konfirmasi
        buka={bukaReset}
        onTutup={() => setBukaReset(false)}
        judul="Kembalikan ke bawaan?"
        teks="Kepala nota, logo, dan tema kembali seperti semula."
        labelYa="Ya, kembalikan"
        onYa={kembalikan}
      />

      <Konfirmasi
        buka={bukaKeluar}
        onTutup={() => setBukaKeluar(false)}
        judul="Keluar dari akun?"
        teks="Kamu perlu login lagi untuk memakai aplikasi."
        labelYa="Ya, keluar"
        onYa={() => supabase.auth.signOut()}
      />

      <Konfirmasi
        buka={!!pulih}
        onTutup={() => setPulih(null)}
        judul="Pulihkan dari cadangan?"
        teks={
          pulih
            ? `${pulih.nama} berisi ${pulih.isi.penjualan.length} penjualan dan ${pulih.isi.bunga.length} bunga. ` +
              "Data yang sudah ada tidak dihapus dan tidak ditimpa; hanya yang belum ada yang ditambahkan. " +
              "Kepala nota, logo, dan tema di perangkat ini diganti sesuai cadangan."
            : ""
        }
        labelYa="Ya, pulihkan"
        onYa={jalankanPulih}
        memproses={memulihkan}
      />
    </div>
  );
}
