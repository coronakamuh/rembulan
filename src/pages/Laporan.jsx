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
    const terlaris = Object.values(perBunga).sort((a, b) => b.jumlah - a.jumlah).slice(0, 5);
    const harian = Object.values(perHari).sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1));
    return { omzet, tunai, transfer, qty, nota: rows.length, terlaris, harian };
  }, [rows]);

  const maksTerlaris = ringkas?.terlaris[0]?.jumlah || 1;
  const maksHarian = Math.max(1, ...(ringkas?.harian || []).map((h) => h.total));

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
          <span className="font-display text-lg font-bold text-ink-900">{namaBulan(patokBulan)}</span>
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
        <p className="sk-deboss mb-3 px-1 text-xs font-extrabold">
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
          <div className="sk-card p-5 text-center">
            <p className="text-xs font-extrabold uppercase tracking-widest text-ink-700">Total penjualan</p>
            <p className="mt-1 font-display text-4xl font-extrabold text-ink-900">{rupiah(ringkas.omzet)}</p>
            <hr className="sk-divider my-4" />
            <div className="grid grid-cols-2 gap-3 text-left">
              <Stat label="Transaksi" nilai={ringkas.nota} />
              <Stat label="Bunga terjual" nilai={ringkas.qty} />
              <Stat label="Tunai" nilai={rupiah(ringkas.tunai)} kecil />
              <Stat label="Transfer" nilai={rupiah(ringkas.transfer)} kecil />
            </div>
          </div>

          <div className="sk-card p-5">
            <h3 className="mb-3 font-display text-lg font-bold text-ink-900">Bunga terlaris</h3>
            <ol className="space-y-3">
              {ringkas.terlaris.map((b, i) => (
                <li key={b.nama}>
                  <div className="mb-1 flex justify-between gap-3 text-sm">
                    <span className="truncate font-extrabold text-ink-900">
                      {i + 1}. {b.nama}
                    </span>
                    <span className="shrink-0 font-bold text-ink-700">{b.jumlah} terjual</span>
                  </div>
                  <div className="sk-inset h-3.5 overflow-hidden rounded-full p-[2px]">
                    <div
                      className="sk-plate h-full rounded-full"
                      style={{ width: `${Math.max(6, (b.jumlah / maksTerlaris) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {ringkas.harian.length > 1 && (
            <div className="sk-card p-5">
              <h3 className="mb-3 font-display text-lg font-bold text-ink-900">Per hari</h3>
              <ul className="space-y-3">
                {ringkas.harian.map((h) => (
                  <li key={h.tanggal}>
                    <div className="mb-1 flex justify-between gap-3 text-sm">
                      <span className="font-extrabold text-ink-900">{tanggalPendek(h.tanggal)}</span>
                      <span className="font-bold text-ink-700">
                        {rupiah(h.total)} · {h.nota} nota
                      </span>
                    </div>
                    <div className="sk-inset h-3 overflow-hidden rounded-full p-[2px]">
                      <div
                        className="sk-plate h-full rounded-full"
                        style={{ width: `${Math.max(4, (h.total / maksHarian) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Stat({ label, nilai, kecil }) {
  return (
    <div className="sk-inset px-3 py-2.5">
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink-700">{label}</p>
      <p className={`font-display font-extrabold text-ink-900 ${kecil ? "text-[15px]" : "text-xl"}`}>{nilai}</p>
    </div>
  );
}
