import { forwardRef } from "react";
import { tanggalPendek } from "@/lib/utils";
import { jumlahDibayar, statusBayar } from "@/lib/bayar";
import { kepalaNota, nomorNota } from "@/lib/nota";
import { usePengaturan } from "@/store/pengaturan";
import type { Penjualan } from "@/lib/tipe";

const LEBAR_CM = 7;

function angka(n: unknown): string {
  return Math.round(Number(n) || 0).toLocaleString("id-ID");
}

/* Huruf pertama tiap kata jadi kapital; huruf kapital yang sudah ada dibiarkan. */
function kapital(teks: string | null | undefined): string {
  return String(teks || "").replace(/(^|[\s(\-/])(\p{L})/gu, (_: string, a: string, b: string) => a + b.toUpperCase());
}

function jamWib(iso: string | null | undefined): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleTimeString("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
}

function Garis({ char }: { char: string }) {
  return (
    <div className="overflow-hidden whitespace-nowrap" aria-hidden="true">
      {char.repeat(80)}
    </div>
  );
}

interface BarisProps {
  kiri: string;
  kanan: string;
  tebal?: boolean;
}

function Baris({ kiri, kanan, tebal }: BarisProps) {
  return (
    <div className={"flex justify-between gap-2" + (tebal ? " font-bold" : "")}>
      <span>{kiri}</span>
      <span className="whitespace-nowrap">{kanan}</span>
    </div>
  );
}

/* Nota gaya struk kasir, lebar 7 cm. Data: satu baris rb_penjualan beserta rb_penjualan_item.
   Kepala (logo, nama usaha, alamat) dan ucapan diambil dari halaman Pengaturan.
   Status: LUNAS, atau BELUM LUNAS dengan DP dan sisa (penjualan lama tanpa `dibayar` dianggap lunas). */
const Nota = forwardRef<HTMLDivElement, { penjualan: Penjualan }>(function Nota({ penjualan }, ref) {
  const pengaturan = usePengaturan((s) => s.pengaturan);
  const kepala = kepalaNota(pengaturan);
  const items = penjualan.rb_penjualan_item || [];
  const total = Number(penjualan.total) || items.reduce((s, i) => s + Number(i.subtotal || 0), 0);
  const caraBayar = penjualan.metode === "transfer" ? "Transfer" : "Tunai";
  const status = statusBayar({ total, dibayar: penjualan.dibayar });
  const dibayar = jumlahDibayar({ total, dibayar: penjualan.dibayar });
  const sisa = total - dibayar;

  return (
    <div
      ref={ref}
      className="bg-white p-3 text-black"
      style={{
        width: `${LEBAR_CM}cm`,
        fontFamily: '"Courier New", Courier, ui-monospace, monospace',
        fontSize: "11px",
        lineHeight: 1.35,
      }}
    >
      <div className="pb-1 text-center">
        {kepala.logo && (
          <img
            src={kepala.logo}
            alt=""
            style={{ display: "block", margin: "0 auto 4px", maxHeight: "48px", maxWidth: "100%", objectFit: "contain" }}
          />
        )}
        <div style={{ fontSize: "17px", fontWeight: 700, letterSpacing: "0.12em" }}>{kepala.nama}</div>
        {kepala.alamat && <div className="whitespace-pre-line">{kepala.alamat}</div>}
      </div>

      <Garis char="=" />
      <div className="py-0.5">
        <div className="flex">
          <span className="w-16 shrink-0">No</span>
          <span className="break-all">: {nomorNota(penjualan)}</span>
        </div>
        <div className="flex">
          <span className="w-16 shrink-0">Tanggal</span>
          <span>: {tanggalPendek(penjualan.tanggal)}</span>
        </div>
        <div className="flex">
          <span className="w-16 shrink-0">Jam</span>
          <span>: {jamWib(penjualan.created_at)}</span>
        </div>
        <div className="flex">
          <span className="w-16 shrink-0">Cust</span>
          <span className="break-words">: {penjualan.pembeli ? kapital(penjualan.pembeli) : "-"}</span>
        </div>
      </div>
      <Garis char="=" />

      <div className="space-y-1 py-1">
        {items.map((i, idx) => (
          <div key={i.id ?? idx}>
            <div className="break-words">{kapital(i.nama_bunga)}</div>
            <Baris kiri={`  ${i.jumlah} x @ ${angka(i.harga)}`} kanan={angka(i.subtotal)} />
          </div>
        ))}
      </div>

      <Garis char="-" />
      <div className="py-0.5">
        <Baris kiri="Total :" kanan={angka(total)} tebal />
        {status === "lunas" && <Baris kiri="Pembayaran :" kanan={caraBayar} />}
        {status === "dp" && <Baris kiri={`DP (${caraBayar}) :`} kanan={angka(dibayar)} />}
        {status !== "lunas" && <Baris kiri="Sisa :" kanan={angka(sisa)} tebal />}
        <Baris kiri="Status :" kanan={status === "lunas" ? "LUNAS" : "BELUM LUNAS"} tebal />
      </div>
      <Garis char="=" />

      {kepala.ucapan && <div className="whitespace-pre-line pt-2 text-center">{kepala.ucapan}</div>}
    </div>
  );
});

export default Nota;
