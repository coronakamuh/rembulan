import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, Flower2, ImagePlus, Loader2, Plus, Search, ShoppingBag, Trash2 } from "lucide-react";
import { bacaAngka, formatTitik, hurufAwalKata, rupiah } from "@/lib/format";
import { perkecilFoto } from "@/lib/foto";
import type { Bunga } from "@/lib/tipe";
import { useBunga } from "@/store/bunga";
import { usePesanan } from "@/store/pesanan";
import { urutan } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { FotoBunga, Memuat, Kosong, Konfirmasi, JudulHalaman } from "@/components/common";
import { useToast } from "@/components/toast";

/** Isi formulir bunga: `null` = tertutup, `{}` = bunga baru, berisi `id` = ubah bunga. */
type DataForm = Partial<Bunga> | null;

export default function KatalogPage() {
  const toast = useToast();
  const data = useBunga((s) => s.daftar);
  const muat = useBunga((s) => s.muat);
  const tambahDariKatalog = usePesanan((s) => s.tambahDariKatalog);
  const [cari, setCari] = useState("");
  const [form, setForm] = useState<DataForm>(null);

  useEffect(() => {
    muat().then((ok) => {
      if (!ok) toast("Gagal memuat katalog", "gagal");
    });
  }, [muat, toast]);

  const tampil = (data || []).filter((b) => b.nama.toLowerCase().includes(cari.trim().toLowerCase()));

  /** Masukkan bunga ke pesanan di halaman Jual (nama dan harga terisi), lalu pindah ke sana. */
  function jual(b: Bunga) {
    if (!tambahDariKatalog(b.nama, b.harga)) {
      toast("Harga bunga ini belum diisi. Ketuk bunganya untuk mengisi harga.", "gagal");
      return;
    }
    toast(`${b.nama} masuk ke pesanan`);
    window.location.hash = "jual";
  }

  return (
    <div>
      <JudulHalaman
        judul="Katalog Bunga"
        aksi={
          <Button size="sm" onClick={() => setForm({})}>
            <Plus className="h-4 w-4" /> Tambah
          </Button>
        }
      />

      {data && data.length > 0 && (
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-700/70" />
          <Input
            placeholder="Cari bunga..."
            className="pl-10"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
          />
        </div>
      )}

      {data === null ? (
        <Memuat />
      ) : data.length === 0 ? (
        <Kosong ikon={Flower2} judul="Katalog masih kosong" teks="Tambahkan bunga pertama Anda lengkap dengan foto dan harga.">
          <Button className="mt-3" onClick={() => setForm({})}>
            <Plus className="h-4 w-4" /> Tambah bunga
          </Button>
        </Kosong>
      ) : tampil.length === 0 ? (
        <Kosong judul="Tidak ditemukan" teks={`Tidak ada bunga bernama "${cari}".`} />
      ) : (
        <div className="grid grid-cols-2 gap-3.5">
          {tampil.map((b, no) => (
            <div key={b.id} className="sk-card rb-masuk flex flex-col p-2.5" style={urutan(no)}>
              {/* Ketuk foto atau nama untuk mengubah bunga; tombol Jual di bawah memasukkannya ke pesanan */}
              <button
                type="button"
                onClick={() => setForm(b)}
                aria-label={`Ubah ${b.nama}`}
                className="flex-1 text-left active:translate-y-0.5"
              >
                <FotoBunga path={b.foto_path} className="aspect-square w-full" />
                <div className="px-1 pb-1 pt-2.5">
                  <p className="line-clamp-1 font-display text-[17px] font-bold leading-tight text-ink-900">{b.nama}</p>
                  <p className="mt-0.5 text-[15px] font-extrabold text-gold-600">{rupiah(b.harga)}</p>
                  {b.keterangan && (
                    <p className="mt-1 line-clamp-2 text-xs leading-snug text-ink-700">{b.keterangan}</p>
                  )}
                </div>
              </button>
              <Button variant="cream" size="sm" className="mt-2 w-full" onClick={() => jual(b)}>
                <ShoppingBag className="h-4 w-4" /> Jual
              </Button>
            </div>
          ))}
        </div>
      )}

      <FormBunga data={form} onTutup={() => setForm(null)} onSelesai={() => setForm(null)} />
    </div>
  );
}

interface FormBungaProps {
  data: DataForm;
  onTutup: () => void;
  onSelesai: () => void;
}

function FormBunga({ data, onTutup, onSelesai }: FormBungaProps) {
  const toast = useToast();
  const simpanBunga = useBunga((s) => s.simpan);
  const hapusBunga = useBunga((s) => s.hapus);
  const buka = data !== null;
  const ubah = !!data?.id;

  const [nama, setNama] = useState("");
  const [harga, setHarga] = useState("");
  const [ket, setKet] = useState("");
  const [fotoLama, setFotoLama] = useState<string | null>(null);
  const [fotoBaru, setFotoBaru] = useState<Blob | null>(null);
  const [pratinjau, setPratinjau] = useState<string | null>(null);
  const [hapusFoto, setHapusFoto] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [konfirmHapus, setKonfirmHapus] = useState(false);
  const [menghapus, setMenghapus] = useState(false);
  const inputFoto = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!buka) return;
    setNama(data?.nama || "");
    setHarga(data?.harga ? formatTitik(data.harga) : "");
    setKet(data?.keterangan || "");
    setFotoLama(data?.foto_path || null);
    setFotoBaru(null);
    setPratinjau(null);
    setHapusFoto(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buka, data?.id]);

  useEffect(() => {
    return () => {
      if (pratinjau) URL.revokeObjectURL(pratinjau);
    };
  }, [pratinjau]);

  async function pilihFoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const blob = await perkecilFoto(file);
      setFotoBaru(blob);
      setPratinjau(URL.createObjectURL(blob));
      setHapusFoto(false);
    } catch {
      toast("Foto tidak bisa dibaca, coba foto lain", "gagal");
    }
  }

  async function simpan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!nama.trim()) {
      toast("Nama bunga wajib diisi", "gagal");
      return;
    }
    setMenyimpan(true);
    try {
      await simpanBunga({
        id: data?.id,
        nama: hurufAwalKata(nama.trim()),
        harga: bacaAngka(harga),
        keterangan: ket.trim() || null,
        fotoLama,
        fotoBaru,
        hapusFoto,
      });
      toast(ubah ? "Bunga diperbarui" : "Bunga ditambahkan");
      onSelesai();
    } catch {
      toast("Gagal menyimpan. Coba lagi.", "gagal");
    } finally {
      setMenyimpan(false);
    }
  }

  async function hapus() {
    // Tombol hapus hanya muncul saat mengubah bunga yang sudah ada (punya id)
    if (!data?.id) return;
    setMenghapus(true);
    try {
      await hapusBunga({ id: data.id, foto_path: data.foto_path ?? null });
    } catch {
      setMenghapus(false);
      toast("Gagal menghapus", "gagal");
      return;
    }
    setMenghapus(false);
    setKonfirmHapus(false);
    toast("Bunga dihapus");
    onSelesai();
  }

  const adaFoto = !!pratinjau || (!!fotoLama && !hapusFoto);

  return (
    <>
      <Dialog open={buka} onOpenChange={(o) => !o && !menyimpan && onTutup()}>
        <DialogContent>
          <DialogTitle>{ubah ? "Ubah Bunga" : "Tambah Bunga"}</DialogTitle>
          <DialogDescription>Foto, nama, harga dan keterangan bunga.</DialogDescription>

          <form onSubmit={simpan} className="mt-4 space-y-4">
            <div className="flex items-center gap-4">
              {pratinjau ? (
                <div className="sk-frame h-28 w-28 shrink-0">
                  <div className="sk-frame-inner h-full w-full">
                    <img src={pratinjau} alt="Pratinjau foto" className="h-full w-full object-cover" />
                  </div>
                </div>
              ) : (
                <FotoBunga path={hapusFoto ? null : fotoLama} className="h-28 w-28 shrink-0" />
              )}
              <div className="flex flex-1 flex-col gap-2">
                <Button type="button" variant="cream" size="sm" onClick={() => inputFoto.current?.click()}>
                  {adaFoto ? <Camera className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />}
                  {adaFoto ? "Ganti foto" : "Upload foto"}
                </Button>
                {adaFoto && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setFotoBaru(null);
                      setPratinjau(null);
                      setHapusFoto(true);
                    }}
                  >
                    Hapus foto
                  </Button>
                )}
                <input ref={inputFoto} type="file" accept="image/*" className="hidden" onChange={pilihFoto} />
              </div>
            </div>

            <div>
              <Label htmlFor="nama">Nama bunga</Label>
              <Input
                id="nama"
                autoCapitalize="words"
                placeholder="Contoh: Mawar Merah"
                value={nama}
                onChange={(e) => setNama(hurufAwalKata(e.target.value))}
              />
            </div>
            <div>
              <Label htmlFor="harga">Harga (Rp)</Label>
              <Input
                id="harga"
                inputMode="numeric"
                placeholder="0"
                value={harga}
                onChange={(e) => setHarga(formatTitik(e.target.value))}
              />
            </div>
            <div>
              <Label htmlFor="ket">Keterangan</Label>
              <Textarea
                id="ket"
                placeholder="Contoh: Per tangkai, segar, warna merah tua"
                value={ket}
                onChange={(e) => setKet(e.target.value)}
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={menyimpan}>
              {menyimpan ? <Loader2 className="h-5 w-5 animate-spin" /> : "Simpan"}
            </Button>
            {ubah && (
              <Button type="button" variant="ghost" className="w-full text-[#a44a37]" onClick={() => setKonfirmHapus(true)}>
                <Trash2 className="h-4 w-4" /> Hapus bunga ini
              </Button>
            )}
          </form>
        </DialogContent>
      </Dialog>

      <Konfirmasi
        buka={konfirmHapus}
        onTutup={() => setKonfirmHapus(false)}
        judul="Hapus bunga?"
        teks={`"${data?.nama || ""}" akan dihapus dari katalog. Riwayat penjualan tetap tersimpan.`}
        onYa={hapus}
        memproses={menghapus}
      />
    </>
  );
}
