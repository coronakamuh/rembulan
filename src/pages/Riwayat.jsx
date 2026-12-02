import { useCallback, useEffect, useState } from "react";
import { Banknote, ChevronDown, Landmark, ReceiptText, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { rupiah, tanggalPendek } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Memuat, Kosong, Konfirmasi, JudulHalaman } from "@/components/common";
import NotaDialog from "@/components/NotaDialog";
import { useToast } from "@/components/toast";

export default function Riwayat({ versi }) {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [terbuka, setTerbuka] = useState(null);
  const [hapus, setHapus] = useState(null);
  const [nota, setNota] = useState(null);
  const [menghapus, setMenghapus] = useState(false);

  const muat = useCallback(async () => {
    const { data: rows, error } = await supabase
      .from("rb_penjualan")
      .select("*, rb_penjualan_item(*)")
      .order("tanggal", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(150);
    if (error) {
      toast("Gagal memuat riwayat", "gagal");
      setData([]);
      return;
    }
    setData(rows);
  }, [toast]);

  useEffect(() => {
    muat();
  }, [muat, versi]);

  async function hapusNota() {
    setMenghapus(true);
    const { error } = await supabase.from("rb_penjualan").delete().eq("id", hapus.id);
    setMenghapus(false);
    if (error) {
      toast("Gagal menghapus", "gagal");
      return;
    }
    setHapus(null);
    toast("Penjualan dihapus");
    muat();
  }

  if (data === null) return <Memuat />;

  // kelompokkan per tanggal
  const kelompok = [];
  data.forEach((p) => {
    let g = kelompok[kelompok.length - 1];
    if (!g || g.tanggal !== p.tanggal) {
      g = { tanggal: p.tanggal, daftar: [], total: 0 };
      kelompok.push(g);
    }
    g.daftar.push(p);
    g.total += Number(p.total);
  });

  return (
    <div>
      <JudulHalaman judul="Riwayat" />

      {data.length === 0 ? (
        <Kosong ikon={ReceiptText} judul="Belum ada penjualan" teks="Penjualan yang Anda catat akan muncul di sini." />
      ) : (
        <div className="space-y-6">
          {kelompok.map((g) => (
            <section key={g.tanggal}>
              <div className="mb-2 flex items-baseline justify-between px-1">
                <h3 className="sk-deboss text-sm font-extrabold">{tanggalPendek(g.tanggal)}</h3>
                <span className="sk-deboss text-sm font-extrabold">{rupiah(g.total)}</span>
              </div>
              <ul className="space-y-2.5">
                {g.daftar.map((p) => {
                  const buka = terbuka === p.id;
                  const jam = new Date(p.created_at).toLocaleTimeString("id-ID", {
                    timeZone: "Asia/Jakarta",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  });
                  return (
                    <li key={p.id} className="sk-card overflow-hidden">
                      <button
                        className="flex w-full items-center gap-3 p-3.5 text-left"
                        onClick={() => setTerbuka(buka ? null : p.id)}
                        aria-expanded={buka}
                      >
                        <div className="sk-plate sk-medal flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-800">
                          {p.metode === "transfer" ? <Landmark className="h-5 w-5" /> : <Banknote className="h-5 w-5" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[15px] font-extrabold text-ink-900">
                            {p.pembeli || "Tanpa nama"}
                          </p>
                          <p className="text-xs font-bold text-ink-700">
                            {jam} · {p.metode === "transfer" ? "Transfer" : "Tunai"}
                          </p>
                        </div>
                        <span className="font-display text-base font-extrabold text-ink-900">{rupiah(p.total)}</span>
                        <ChevronDown className={`h-5 w-5 shrink-0 text-ink-700 transition-transform ${buka ? "rotate-180" : ""}`} />
                      </button>

                      {buka && (
                        <div className="border-t border-cream-300 bg-cream-100/60 px-3.5 pb-3.5 pt-3">
                          <ul className="space-y-1.5 text-sm">
                            {p.rb_penjualan_item.map((it) => (
                              <li key={it.id} className="flex justify-between gap-3">
                                <span className="text-ink-800">
                                  {it.nama_bunga}{" "}
                                  <span className="text-ink-700/80">
                                    {it.jumlah} x {rupiah(it.harga)}
                                  </span>
                                </span>
                                <span className="font-extrabold">{rupiah(it.subtotal)}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <Button variant="cream" size="sm" onClick={() => setNota(p)}>
                              <ReceiptText className="h-4 w-4" /> Lihat nota
                            </Button>
                            <Button variant="ghost" size="sm" className="text-[#a44a37]" onClick={() => setHapus(p)}>
                              <Trash2 className="h-4 w-4" /> Hapus
                            </Button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <NotaDialog penjualan={nota} onTutup={() => setNota(null)} />

      <Konfirmasi
        buka={!!hapus}
        onTutup={() => setHapus(null)}
        judul="Hapus penjualan?"
        teks={hapus ? `Penjualan ${rupiah(hapus.total)} akan dihapus dan tidak ikut laporan.` : ""}
        onYa={hapusNota}
        memproses={menghapus}
      />
    </div>
  );
}
