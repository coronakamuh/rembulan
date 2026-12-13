import { useEffect, useState } from "react";
import { Banknote, ChevronDown, Clock, Landmark, MessageCircle, Pencil, ReceiptText } from "lucide-react";
import { jumlahDibayar, sisaBayar, statusBayar } from "@/lib/bayar";
import { rupiah, tanggalPendek } from "@/lib/format";
import { urutan } from "@/lib/utils";
import { kelompokPerTanggal } from "@/lib/rekap";
import type { Metode, Penjualan } from "@/lib/tipe";
import { usePenjualan } from "@/store/penjualan";
import { Button } from "@/components/ui/button";
import { Memuat, Kosong, Konfirmasi, JudulHalaman } from "@/components/common";
import NotaDialog from "@/components/NotaDialog";
import UbahNotaDialog from "@/components/UbahNotaDialog";
import { useToast } from "@/components/toast";

/** Ubah No. HP (08xx, +62xx, 62xx) jadi format wa.me (62xx, hanya angka). */
function nomorWa(hp: string): string {
  const d = hp.replace(/\D/g, "");
  if (d.startsWith("0")) return "62" + d.slice(1);
  if (d.startsWith("62")) return d;
  if (d.startsWith("8")) return "62" + d;
  return d;
}

export default function RiwayatPage({ versi }: { versi: number }) {
  const toast = useToast();
  const data = usePenjualan((s) => s.riwayat);
  const muatRiwayat = usePenjualan((s) => s.muatRiwayat);
  const hapusPenjualan = usePenjualan((s) => s.hapus);
  const lunasiPenjualan = usePenjualan((s) => s.lunasi);
  const [terbuka, setTerbuka] = useState<string | null>(null);
  const [hapus, setHapus] = useState<Penjualan | null>(null);
  const [nota, setNota] = useState<Penjualan | null>(null);
  const [ubahNota, setUbahNota] = useState<Penjualan | null>(null);
  const [menghapus, setMenghapus] = useState(false);
  /** Id penjualan yang sedang dilunasi (tombol dimatikan selama proses). */
  const [melunasi, setMelunasi] = useState<string | null>(null);
  /** Id penjualan yang sedang memilih cara pelunasan (Tunai atau Transfer). */
  const [pilihLunas, setPilihLunas] = useState<string | null>(null);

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

  async function lunasi(p: Penjualan, metode: Metode) {
    if (melunasi) return;
    setMelunasi(p.id);
    try {
      await lunasiPenjualan(p.id, p.total, metode);
      toast("Penjualan dilunasi");
    } catch {
      toast("Gagal melunasi", "gagal");
    }
    setMelunasi(null);
  }

  if (data === null) return <Memuat bentuk="riwayat" />;

  // kelompokkan per tanggal
  const kelompok = kelompokPerTanggal(data);
  // Urutan masuk berlanjut antar tanggal, jadi seluruh daftar tampil bergantian dari atas ke bawah
  const awal: number[] = [];
  kelompok.reduce((jumlah, g) => {
    awal.push(jumlah);
    return jumlah + g.daftar.length;
  }, 0);

  return (
    <div>
      <JudulHalaman judul="Riwayat" />

      {data.length === 0 ? (
        <Kosong ikon={ReceiptText} judul="Belum ada penjualan" teks="Penjualan yang Anda catat akan muncul di sini." />
      ) : (
        <div className="space-y-6">
          {kelompok.map((g, gi) => (
            <section key={g.tanggal}>
              <div className="mb-2 flex items-baseline justify-between px-1">
                <h3 className="sk-deboss text-sm font-extrabold">{tanggalPendek(g.tanggal)}</h3>
                <span className="sk-deboss text-sm font-extrabold">{rupiah(g.total)}</span>
              </div>
              <ul className="space-y-2.5">
                {g.daftar.map((p, pi) => {
                  const buka = terbuka === p.id;
                  const status = statusBayar(p);
                  const cara = p.metode === "transfer" ? "Transfer" : "Tunai";
                  const jam = new Date(p.created_at).toLocaleTimeString("id-ID", {
                    timeZone: "Asia/Jakarta",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  });
                  // Status ada di label berwarna dekat nama (Belum lunas, DP);
                  // baris kecil di bawah nama hanya jam, cara bayar, dan jumlah bouquet.
                  const keterangan = [
                    jam,
                    status === "belum" ? null : cara,
                    p.rb_penjualan_item.length > 1 ? `${p.rb_penjualan_item.length} bouquet` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ");
                  const diubah = p.diubah_at
                    ? new Date(p.diubah_at).toLocaleString("id-ID", {
                        timeZone: "Asia/Jakarta",
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      })
                    : null;
                  return (
                    <li key={p.id} className="sk-card rb-masuk overflow-hidden after:hidden" style={urutan(awal[gi] + pi)}>
                      <button
                        className="flex w-full items-center gap-3 p-3.5 text-left"
                        onClick={() => setTerbuka(buka ? null : p.id)}
                        aria-expanded={buka}
                      >
                        <div className="sk-plate sk-medal flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-800">
                          {status === "belum" ? (
                            <Clock className="h-5 w-5" />
                          ) : p.metode === "transfer" ? (
                            <Landmark className="h-5 w-5" />
                          ) : (
                            <Banknote className="h-5 w-5" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="min-w-0 truncate text-[15px] font-extrabold text-ink-900">
                              {p.pembeli || "Tanpa nama"}
                            </p>
                            {status === "belum" && (
                              <span className="shrink-0 rounded-full bg-[#a44a37]/10 px-2 py-0.5 text-[10px] font-extrabold text-[#a44a37]">
                                Belum lunas
                              </span>
                            )}
                            {status === "dp" && (
                              <span className="shrink-0 rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] font-extrabold text-gold-600">
                                DP
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-ink-700">{keterangan}</p>
                        </div>
                        <span className="font-display text-base font-extrabold text-ink-900">{rupiah(p.total)}</span>
                        <ChevronDown className={`h-5 w-5 shrink-0 text-ink-700 transition-transform ${buka ? "rotate-180" : ""}`} />
                      </button>

                      {buka && (
                        <div className="border-t border-cream-300 bg-cream-100/60 px-3.5 pb-3.5 pt-3">
                          {p.no_hp && (
                            <a
                              href={`https://wa.me/${nomorWa(p.no_hp)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Chat WhatsApp ${p.no_hp}`}
                              className="mb-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-600"
                            >
                              <MessageCircle className="h-4 w-4" /> {p.no_hp}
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

                          {status !== "lunas" && (
                            <div className="mt-3 space-y-2 rounded-xl bg-cream-100 p-3 text-sm">
                              {status === "dp" && (
                                <div className="flex justify-between gap-3">
                                  <span className="text-ink-700">Dibayar</span>
                                  <span className="font-extrabold text-ink-900">{rupiah(jumlahDibayar(p))}</span>
                                </div>
                              )}
                              <div className="flex justify-between gap-3">
                                <span className="text-ink-700">Sisa</span>
                                <span className="font-extrabold text-[#a44a37]">{rupiah(sisaBayar(p))}</span>
                              </div>
                              {pilihLunas === p.id ? (
                                <div className="space-y-2 pt-1">
                                  <p className="text-xs font-semibold text-ink-700">Lunasi dengan</p>
                                  <div className="grid grid-cols-2 gap-2">
                                    <Button
                                      variant="cream"
                                      size="sm"
                                      disabled={melunasi !== null}
                                      onClick={() => {
                                        setPilihLunas(null);
                                        lunasi(p, "tunai");
                                      }}
                                    >
                                      <Banknote className="h-4 w-4" /> Tunai
                                    </Button>
                                    <Button
                                      variant="cream"
                                      size="sm"
                                      disabled={melunasi !== null}
                                      onClick={() => {
                                        setPilihLunas(null);
                                        lunasi(p, "transfer");
                                      }}
                                    >
                                      <Landmark className="h-4 w-4" /> Transfer
                                    </Button>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setPilihLunas(null)}
                                    className="w-full py-1 text-xs font-semibold text-ink-700"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <Button size="sm" className="mt-1 w-full" disabled={melunasi !== null} onClick={() => setPilihLunas(p.id)}>
                                  Lunasi
                                </Button>
                              )}
                            </div>
                          )}

                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="border border-gold-400/70 text-gold-600"
                              onClick={() => setNota(p)}
                            >
                              <ReceiptText className="h-4 w-4" /> Nota
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="border border-gold-400/70 text-gold-600"
                              onClick={() => setUbahNota(p)}
                            >
                              <Pencil className="h-4 w-4" /> Ubah
                            </Button>
                          </div>
                          {diubah && <p className="mt-2 text-[11px] font-medium text-ink-700/70">Terakhir diubah {diubah}</p>}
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
      <UbahNotaDialog
        penjualan={ubahNota}
        onTutup={() => setUbahNota(null)}
        onHapus={(p) => {
          setUbahNota(null);
          setHapus(p);
        }}
      />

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
