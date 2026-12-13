import { useEffect, useMemo, useState, type ReactNode } from "react";
import { BarChart3, ChevronLeft, ChevronRight } from "lucide-react";
import {
  akhirBulan,
  awalBulan,
  geserBulan,
  hariIni,
  namaBulan,
  rupiah,
  tambahHari,
  tanggalPendek,
} from "@/lib/format";
import { urutan } from "@/lib/utils";
import { bangunGrafik, ringkasLaporan } from "@/lib/rekap";
import { usePenjualan } from "@/store/penjualan";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Memuat, Kosong, JudulHalaman } from "@/components/common";
import { useToast } from "@/components/toast";

type Periode = "hari" | "minggu" | "bulan" | "kustom";

const PERIODE: { id: Periode; label: string }[] = [
  { id: "hari", label: "Today" },
  { id: "minggu", label: "Weekly" },
  { id: "bulan", label: "Monthly" },
  { id: "kustom", label: "Custom" },
];

/** Rentang Custom dibatasi supaya grafik per hari tetap terbaca. */
const MAKS_HARI_KUSTOM = 92;

export default function LaporanPage({ versi }: { versi: number }) {
  const toast = useToast();
  const rows = usePenjualan((s) => s.laporan);
  const muatLaporan = usePenjualan((s) => s.muatLaporan);
  const [periode, setPeriode] = useState<Periode>("hari");
  const [patokBulan, setPatokBulan] = useState(awalBulan(hariIni()));
  /** Isian tanggal Custom apa adanya (bisa kosong sebentar saat diketik); dirapikan di `rentang`. */
  const [kustom, setKustom] = useState(() => ({ dari: tambahHari(hariIni(), -6), sampai: hariIni() }));

  const rentang = useMemo(() => {
    const h = hariIni();
    if (periode === "hari") return { dari: h, sampai: h, terpotong: false };
    if (periode === "minggu") return { dari: tambahHari(h, -6), sampai: h, terpotong: false };
    if (periode === "bulan") return { dari: patokBulan, sampai: akhirBulan(patokBulan), terpotong: false };

    // Custom: tanggal kosong dianggap hari ini, tidak boleh lewat hari ini, dan urutannya ditukar kalau terbalik
    let dari = kustom.dari || h;
    let sampai = kustom.sampai || h;
    if (dari > h) dari = h;
    if (sampai > h) sampai = h;
    if (dari > sampai) [dari, sampai] = [sampai, dari];
    const batas = tambahHari(sampai, -(MAKS_HARI_KUSTOM - 1));
    let terpotong = false;
    if (dari < batas) {
      dari = batas;
      terpotong = true;
    }
    return { dari, sampai, terpotong };
  }, [periode, patokBulan, kustom]);

  useEffect(() => {
    muatLaporan(rentang.dari, rentang.sampai).then((ok) => {
      if (!ok) toast("Gagal memuat laporan", "gagal");
    });
  }, [muatLaporan, rentang, toast, versi]);

  const ringkas = useMemo(() => (rows ? ringkasLaporan(rows) : null), [rows]);

  // Data grafik: satu batang per hari, hari tertinggi diberi warna lain
  const grafik = useMemo(() => {
    if (!ringkas || periode === "hari") return null;
    return bangunGrafik(ringkas, rentang.dari, rentang.sampai);
  }, [ringkas, periode, rentang]);

  const langkahLabel = grafik ? (grafik.deret.length <= 8 ? 1 : grafik.deret.length <= 35 ? 5 : 10) : 1;

  return (
    <div>
      <JudulHalaman judul="Laporan" />

      <div className="sk-inset sk-seg sk-chips mb-3" role="tablist" aria-label="Periode laporan">
        {PERIODE.map((p) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={periode === p.id}
            data-active={periode === p.id}
            className="sk-seg-item"
            onClick={() => setPeriode(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {periode === "bulan" && (
        <div className="sk-card mb-3 flex items-center justify-between p-2">
          <Button variant="cream" size="icon" onClick={() => setPatokBulan(geserBulan(patokBulan, -1))} aria-label="Bulan sebelumnya">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <span className="text-lg font-bold tracking-tight text-ink-900">{namaBulan(patokBulan)}</span>
          <Button
            variant="cream"
            size="icon"
            onClick={() => setPatokBulan(geserBulan(patokBulan, 1))}
            disabled={patokBulan >= awalBulan(hariIni())}
            aria-label="Bulan berikutnya"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      )}

      {periode === "kustom" && (
        <div className="sk-card mb-3 p-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="lp-dari">Dari</Label>
              <Input
                id="lp-dari"
                type="date"
                max={hariIni()}
                value={kustom.dari}
                onChange={(e) => setKustom((k) => ({ ...k, dari: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="lp-sampai">Sampai</Label>
              <Input
                id="lp-sampai"
                type="date"
                max={hariIni()}
                value={kustom.sampai}
                onChange={(e) => setKustom((k) => ({ ...k, sampai: e.target.value }))}
              />
            </div>
          </div>
          {rentang.terpotong && (
            <p className="mt-2 text-xs font-semibold text-ink-700">
              Rentang dibatasi {MAKS_HARI_KUSTOM} hari, dihitung mundur dari tanggal Sampai.
            </p>
          )}
        </div>
      )}

      {periode !== "bulan" && (
        <p className="mb-3 px-1 text-xs font-semibold text-ink-700">
          {rentang.dari === rentang.sampai
            ? tanggalPendek(rentang.dari)
            : `${tanggalPendek(rentang.dari)} sampai ${tanggalPendek(rentang.sampai)}`}
        </p>
      )}

      {ringkas === null ? (
        <Memuat bentuk="laporan" />
      ) : ringkas.nota === 0 ? (
        <Kosong ikon={BarChart3} judul="Belum ada penjualan" teks="Tidak ada penjualan pada periode ini." />
      ) : (
        <div className="space-y-4">
          <div className="sk-card sk-dash rb-masuk p-6 text-center" style={urutan(0)}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-700/80">Total penjualan</p>
            <p className="mt-1 text-4xl font-bold tracking-tight text-ink-900">{rupiah(ringkas.omzet)}</p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-left">
              <Stat label="Transaksi" nilai={ringkas.nota} />
              <Stat label="Bunga terjual" nilai={ringkas.qty} />
              <Stat label="Tunai" nilai={rupiah(ringkas.tunai)} kecil />
              <Stat label="Transfer" nilai={rupiah(ringkas.transfer)} kecil />
              {ringkas.belum > 0 && (
                <div className="col-span-2">
                  <Stat label="Belum dibayar" nilai={rupiah(ringkas.belum)} kecil />
                </div>
              )}
            </div>
          </div>

          {grafik && (
            <div className="sk-card sk-dash rb-masuk p-6" style={urutan(1)}>
              <div className="mb-4 flex items-baseline justify-between gap-3">
                <h3 className="text-lg font-bold tracking-tight text-ink-900">Penjualan per hari</h3>
                {grafik.hariTop.total > 0 && (
                  <span className="text-xs font-semibold text-terra">
                    Tertinggi {rupiah(grafik.hariTop.total)}
                  </span>
                )}
              </div>
              <div
                className="flex h-36 items-end gap-[3px]"
                role="img"
                aria-label={`Grafik penjualan per hari. Tertinggi ${rupiah(grafik.hariTop.total)} pada ${tanggalPendek(grafik.hariTop.tanggal)}`}
              >
                {grafik.deret.map((d) => (
                  <div
                    key={d.tanggal}
                    className="flex h-full flex-1 items-end"
                    title={`${tanggalPendek(d.tanggal)}: ${rupiah(d.total)} (${d.nota} nota)`}
                  >
                    <div
                      className="sk-bar w-full"
                      data-top={d.tanggal === grafik.hariTop.tanggal && d.total > 0}
                      style={{ height: `${Math.max(d.total > 0 ? 5 : 2, (d.total / grafik.maks) * 100)}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex gap-[3px] text-[10px] font-medium text-ink-700/80" aria-hidden="true">
                {grafik.deret.map((d, i) => (
                  <span key={d.tanggal} className="relative h-3 flex-1">
                    {i % langkahLabel === 0 && (
                      <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
                        {Number(d.tanggal.slice(8))}
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="sk-card sk-dash rb-masuk p-6" style={urutan(2)}>
            <h3 className="mb-1 text-lg font-bold tracking-tight text-ink-900">Omzet per bunga</h3>
            <ul>
              {ringkas.bunga.map((b, i) => (
                <li
                  key={b.nama}
                  className={`flex items-center gap-3 py-3 ${i > 0 ? "border-t border-cream-300/80" : ""}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink-900">{b.nama}</p>
                    <p className="text-xs text-ink-700/80">{b.jumlah} terjual</p>
                  </div>
                  <span className="shrink-0 font-semibold text-ink-900">{rupiah(b.total)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

interface StatProps {
  label: string;
  nilai: ReactNode;
  kecil?: boolean;
}

function Stat({ label, nilai, kecil }: StatProps) {
  return (
    <div className="rounded-2xl bg-cream-100 px-3 py-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-700/80">{label}</p>
      <p className={`font-bold tracking-tight text-ink-900 ${kecil ? "text-[15px]" : "text-xl"}`}>{nilai}</p>
    </div>
  );
}
