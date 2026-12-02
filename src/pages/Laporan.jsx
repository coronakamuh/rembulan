import { useCallback, useEffect, useMemo, useState } from "react";
import { BarChart3, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  akhirBulan,
  awalBulan,
  geserBulan,
  hariIni,
  namaBulan,
  rupiah,
  tambahHari,
  tanggalPendek,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Memuat, Kosong, JudulHalaman } from "@/components/common";
import { useToast } from "@/components/toast";

const PERIODE = [
  { id: "hari", label: "Hari ini" },
  { id: "minggu", label: "7 Hari" },
  { id: "bulan", label: "Bulan" },
];

// Semua tanggal dari awal sampai akhir (termasuk hari tanpa penjualan)
function deretTanggal(dari, sampai) {
  const hasil = [];
  for (let t = dari; t <= sampai; t = tambahHari(t, 1)) hasil.push(t);
  return hasil;
}

export default function Laporan({ versi }) {
  const toast = useToast();
  const [periode, setPeriode] = useState("hari");
  const [patokBulan, setPatokBulan] = useState(awalBulan(hariIni()));
  const [rows, setRows] = useState(null);

  const rentang = useMemo(() => {
    const h = hariIni();
    if (periode === "hari") return { dari: h, sampai: h };
    if (periode === "minggu") return { dari: tambahHari(h, -6), sampai: h };
    return { dari: patokBulan, sampai: akhirBulan(patokBulan) };
  }, [periode, patokBulan]);

  const muat = useCallback(async () => {
    setRows(null);
    const { data, error } = await supabase
      .from("rb_penjualan")
      .select("id, tanggal, metode, total, rb_penjualan_item(nama_bunga, jumlah, subtotal)")
      .gte("tanggal", rentang.dari)
      .lte("tanggal", rentang.sampai)
      .order("tanggal", { ascending: true });
    if (error) {
      toast("Gagal memuat laporan", "gagal");
      setRows([]);
      return;
    }
    setRows(data);
  }, [rentang, toast]);

  useEffect(() => {
    muat();
  }, [muat, versi]);

  const ringkas = useMemo(() => {
    if (!rows) return null;
    let omzet = 0;
    let tunai = 0;
    let transfer = 0;
    let qty = 0;
    const perHari = {};
    const perBunga = {};
    rows.forEach((p) => {
      const t = Number(p.total);
      omzet += t;
      if (p.metode === "transfer") transfer += t;
      else tunai += t;
      perHari[p.tanggal] = perHari[p.tanggal] || { tanggal: p.tanggal, nota: 0, total: 0 };
      perHari[p.tanggal].nota += 1;
      perHari[p.tanggal].total += t;
      p.rb_penjualan_item.forEach((it) => {
        qty += it.jumlah;
        perBunga[it.nama_bunga] = perBunga[it.nama_bunga] || { nama: it.nama_bunga, jumlah: 0, total: 0 };
        perBunga[it.nama_bunga].jumlah += it.jumlah;
        perBunga[it.nama_bunga].total += Number(it.subtotal);
      });
    });
    const bunga = Object.values(perBunga).sort((a, b) => b.total - a.total);
    return { omzet, tunai, transfer, qty, nota: rows.length, bunga, perHari };
  }, [rows]);

  // Data grafik: satu batang per hari, hari tertinggi diberi warna lain
  const grafik = useMemo(() => {
    if (!ringkas || periode === "hari") return null;
    const deret = deretTanggal(rentang.dari, rentang.sampai).map((tgl) => ({
      tanggal: tgl,
      total: ringkas.perHari[tgl]?.total || 0,
      nota: ringkas.perHari[tgl]?.nota || 0,
    }));
    const maks = Math.max(1, ...deret.map((d) => d.total));
    const hariTop = deret.reduce((a, b) => (b.total > a.total ? b : a), deret[0]);
    return { deret, maks, hariTop };
  }, [ringkas, periode, rentang]);

  const langkahLabel = grafik && grafik.deret.length <= 8 ? 1 : 5;

  return (
    <div>
      <JudulHalaman judul="Laporan" />

      <div className="sk-inset sk-seg mb-3" role="tablist" aria-label="Periode laporan">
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

      {periode !== "bulan" && (
        <p className="mb-3 px-1 text-xs font-semibold text-ink-700">
          {rentang.dari === rentang.sampai
            ? tanggalPendek(rentang.dari)
            : `${tanggalPendek(rentang.dari)} sampai ${tanggalPendek(rentang.sampai)}`}
        </p>
      )}

      {ringkas === null ? (
        <Memuat />
      ) : ringkas.nota === 0 ? (
        <Kosong ikon={BarChart3} judul="Belum ada penjualan" teks="Tidak ada penjualan pada periode ini." />
      ) : (
        <div className="space-y-4">
          <div className="sk-card sk-dash p-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-700/80">Total penjualan</p>
            <p className="mt-1 text-4xl font-bold tracking-tight text-ink-900">{rupiah(ringkas.omzet)}</p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-left">
              <Stat label="Transaksi" nilai={ringkas.nota} />
              <Stat label="Bunga terjual" nilai={ringkas.qty} />
              <Stat label="Tunai" nilai={rupiah(ringkas.tunai)} kecil />
              <Stat label="Transfer" nilai={rupiah(ringkas.transfer)} kecil />
            </div>
          </div>

          {grafik && (
            <div className="sk-card sk-dash p-6">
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

          <div className="sk-card sk-dash p-6">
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
                  <span className="w-10 shrink-0 text-right text-sm text-ink-700/80">
                    {Math.round((b.total / ringkas.omzet) * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, nilai, kecil }) {
  return (
    <div className="rounded-2xl bg-cream-100 px-3 py-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-700/80">{label}</p>
      <p className={`font-bold tracking-tight text-ink-900 ${kecil ? "text-[15px]" : "text-xl"}`}>{nilai}</p>
    </div>
  );
}
