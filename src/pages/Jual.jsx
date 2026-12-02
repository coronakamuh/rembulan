import { useCallback, useEffect, useMemo, useState } from "react";
import { Banknote, Flower2, Landmark, Loader2, Minus, Plus, ShoppingBag } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { rupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FotoBunga, Memuat, Kosong, JudulHalaman } from "@/components/common";
import { useToast } from "@/components/toast";

export default function Jual({ keKatalog, onTersimpan }) {
  const toast = useToast();
  const [bunga, setBunga] = useState(null);
  const [keranjang, setKeranjang] = useState({}); // { id: jumlah }
  const [pembeli, setPembeli] = useState("");
  const [metode, setMetode] = useState("tunai");
  const [menyimpan, setMenyimpan] = useState(false);

  const muat = useCallback(async () => {
    const { data, error } = await supabase.from("rb_bunga").select("*").order("nama", { ascending: true });
    if (error) {
      toast("Gagal memuat katalog", "gagal");
      setBunga([]);
      return;
    }
    setBunga(data);
  }, [toast]);

  useEffect(() => {
    muat();
  }, [muat]);

  const { total, jumlahItem } = useMemo(() => {
    let t = 0;
    let n = 0;
    (bunga || []).forEach((b) => {
      const q = keranjang[b.id] || 0;
      t += q * Number(b.harga);
      n += q;
    });
    return { total: t, jumlahItem: n };
  }, [bunga, keranjang]);

  function ubahJumlah(id, delta) {
    setKeranjang((k) => {
      const baru = Math.max(0, (k[id] || 0) + delta);
      const salinan = { ...k };
      if (baru === 0) delete salinan[id];
      else salinan[id] = baru;
      return salinan;
    });
  }

  async function simpan() {
    if (jumlahItem === 0) return;
    setMenyimpan(true);
    const items = Object.entries(keranjang).map(([bunga_id, jumlah]) => ({ bunga_id, jumlah }));
    const { error } = await supabase.rpc("rb_simpan_penjualan", {
      p_pembeli: pembeli,
      p_metode: metode,
      p_items: items,
    });
    setMenyimpan(false);
    if (error) {
      toast("Gagal menyimpan penjualan. Coba lagi.", "gagal");
      return;
    }
    toast(`Penjualan ${rupiah(total)} tersimpan`);
    setKeranjang({});
    setPembeli("");
    setMetode("tunai");
    onTersimpan?.();
  }

  if (bunga === null) return <Memuat />;

  if (bunga.length === 0) {
    return (
      <div>
        <JudulHalaman judul="Catat Penjualan" />
        <Kosong judul="Katalog masih kosong" teks="Tambahkan bunga di katalog dulu, lalu catat penjualannya di sini.">
          <Button className="mt-3" onClick={keKatalog}>
            <Flower2 className="h-4 w-4" /> Ke Katalog
          </Button>
        </Kosong>
      </div>
    );
  }

  return (
    <div className={jumlahItem > 0 ? "pb-72" : ""}>
      <JudulHalaman judul="Catat Penjualan" />
      <p className="sk-deboss mb-3 text-sm font-extrabold">Pilih bunga yang terjual:</p>

      <ul className="space-y-3">
        {bunga.map((b) => {
          const q = keranjang[b.id] || 0;
          return (
            <li
              key={b.id}
              className={`sk-card flex items-center gap-3 p-2.5 ${q > 0 ? "ring-2 ring-gold-400" : ""}`}
            >
              <FotoBunga path={b.foto_path} className="h-16 w-16 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-bold text-ink-900">{b.nama}</p>
                <p className="text-sm font-extrabold text-gold-600">{rupiah(b.harga)}</p>
              </div>
              {q === 0 ? (
                <Button size="icon" onClick={() => ubahJumlah(b.id, 1)} aria-label={`Tambah ${b.nama}`}>
                  <Plus className="h-5 w-5" />
                </Button>
              ) : (
                <div className="sk-inset flex items-center gap-1 p-1">
                  <Button
                    variant="cream"
                    className="h-10 w-10 rounded-xl px-0"
                    onClick={() => ubahJumlah(b.id, -1)}
                    aria-label={`Kurangi ${b.nama}`}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center text-base font-extrabold">{q}</span>
                  <Button
                    className="h-10 w-10 rounded-xl px-0"
                    onClick={() => ubahJumlah(b.id, 1)}
                    aria-label={`Tambah ${b.nama}`}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {jumlahItem > 0 && (
        <div className="fixed inset-x-0 bottom-[76px] z-30 mx-auto w-full max-w-md px-3">
          <div className="sk-card rb-pop space-y-3 p-4">
            <div>
              <Label htmlFor="pembeli">Nama pembeli</Label>
              <Input
                id="pembeli"
                placeholder="Boleh dikosongkan"
                value={pembeli}
                onChange={(e) => setPembeli(e.target.value)}
              />
            </div>

            <div className="sk-inset sk-seg" role="radiogroup" aria-label="Metode bayar">
              <button
                type="button"
                role="radio"
                aria-checked={metode === "tunai"}
                data-active={metode === "tunai"}
                className="sk-seg-item flex items-center justify-center gap-1.5"
                onClick={() => setMetode("tunai")}
              >
                <Banknote className="h-4 w-4" /> Tunai
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={metode === "transfer"}
                data-active={metode === "transfer"}
                className="sk-seg-item flex items-center justify-center gap-1.5"
                onClick={() => setMetode("transfer")}
              >
                <Landmark className="h-4 w-4" /> Transfer
              </button>
            </div>

            <hr className="sk-divider" />

            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs font-bold text-ink-700">{jumlahItem} tangkai/item</p>
                <p className="font-display text-2xl font-extrabold text-ink-900">{rupiah(total)}</p>
              </div>
              <Button size="lg" onClick={simpan} disabled={menyimpan}>
                {menyimpan ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShoppingBag className="h-5 w-5" />}
                Simpan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
