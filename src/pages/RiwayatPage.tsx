import { useEffect, useState } from "react";
import { Banknote, ChevronDown, Landmark, Phone, ReceiptText, Trash2 } from "lucide-react";
import { rupiah, tanggalPendek } from "@/lib/format";
import { kelompokPerTanggal } from "@/lib/rekap";
import type { Penjualan } from "@/lib/tipe";
import { usePenjualan } from "@/store/penjualan";
import { Button } from "@/components/ui/button";
import { Memuat, Kosong, Konfirmasi, JudulHalaman } from "@/components/common";
import NotaDialog from "@/components/NotaDialog";
import { useToast } from "@/components/toast";

export default function RiwayatPage({ versi }: { versi: number }) {
  const toast = useToast();
  const data = usePenjualan((s) => s.riwayat);
  const muatRiwayat = usePenjualan((s) => s.muatRiwayat);
  const hapusPenjualan = usePenjualan((s) => s.hapus);
  const [terbuka, setTerbuka] = useState<string | null>(null);
  const [hapus, setHapus] = useState<Penjualan | null>(null);
  const [nota, setNota] = useState<Penjualan | null>(null);
  const [menghapus, setMenghapus] = useState(false);

  useEffect(() => {
    muatRiwayat().then((ok) => {
      if (!ok) toast("Gagal memuat riwayat", "gagal");
    });
  }, [muatRiwayat, toast, versi]);

  async function hapusNota() {
    if (!hapus) return;
    setMenghapus(true);
    try {
      await hapusPenjualan(hapus.id);
    } catch {
      setMenghapus(false);
      toast("Gagal menghapus", "gagal");
      return;
    }
    setMenghapus(false);
    setHapus(null);
    toast("Penjualan dihapus");
  }

  if (data === null) return <Memuat bentuk="riwayat" />;

  // kelompokkan per tanggal
  const kelompok = kelompokPerTanggal(data);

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
                            {p.rb_penjualan_item.length > 1 ? ` · ${p.rb_penjualan_item.length} bouquet` : ""}
                          </p>
                        </div>
                        <span className="font-display text-base font-extrabold text-ink-900">{rupiah(p.total)}</span>
                        <ChevronDown className={`h-5 w-5 shrink-0 text-ink-700 transition-transform ${buka ? "rotate-180" : ""}`} />
                      </button>

                      {buka && (
                        <div className="border-t border-cream-300 bg-cream-100/60 px-3.5 pb-3.5 pt-3">
                          {p.no_hp && (
                            <a
                              href={`tel:${p.no_hp}`}
                              className="mb-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-600"
                            >
                              <Phone className="h-4 w-4" /> {p.no_hp}
                            </a>
                          )}
                          <ul className="space-y-2 text-sm">
                            {p.rb_penjualan_item.map((it) => (
                              <li key={it.id} className="flex justify-between gap-3">
                                <span className="min-w-0 text-ink-800">
                                  {it.nama_bunga}
                                  {it.jumlah > 1 && (
                                    <span className="text-ink-700/80">
                                      {" "}
                                      {it.jumlah} x {rupiah(it.harga)}
                                    </span>
                                  )}
                                  {it.catatan && (
                                    <span className="mt-0.5 block text-xs text-ink-700/80">{it.catatan}</span>
                                  )}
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
