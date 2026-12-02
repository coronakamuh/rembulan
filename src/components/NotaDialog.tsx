import { useRef, useState } from "react";
import { Loader2, Share2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Nota from "@/components/Nota";
import { useToast } from "@/components/toast";
import { bagikan, buatPng, dataUrlKeBlob, namaFile, unduh } from "@/lib/ekspor";
import type { Penjualan } from "@/lib/tipe";

interface NotaDialogProps {
  penjualan: Penjualan | null;
  onTutup: () => void;
}

/* Lembar berisi pratinjau nota dan tombol bagikan / simpan ke foto. */
export default function NotaDialog({ penjualan, onTutup }: NotaDialogProps) {
  const toast = useToast();
  const notaRef = useRef<HTMLDivElement>(null);
  const [sibuk, setSibuk] = useState(false);

  async function bagikanNota() {
    const node = notaRef.current;
    if (!node || !penjualan || sibuk) return;
    setSibuk(true);
    try {
      const dasar = namaFile(penjualan.pembeli, penjualan.tanggal);
      const dataUrl = await buatPng(node);
      const blob = await dataUrlKeBlob(dataUrl);
      const hasil = await bagikan(blob, `${dasar}.png`, "image/png");
      if (hasil === "tidak-didukung") {
        // Perangkat tanpa menu bagikan (mis. komputer): simpan sebagai gambar
        unduh(blob, `${dasar}.png`);
        toast("Gambar nota disimpan");
      } else if (hasil === "ok") {
        toast("Nota dibagikan");
      }
    } catch {
      toast("Gagal membuat nota. Coba lagi.", "gagal");
    } finally {
      setSibuk(false);
    }
  }

  return (
    <Dialog open={!!penjualan} onOpenChange={(o) => !o && !sibuk && onTutup()}>
      <DialogContent>
        <DialogTitle>Nota</DialogTitle>
        <DialogDescription>Bagikan ke pembeli atau simpan ke Foto.</DialogDescription>
        {penjualan && (
          <>
            <div className="mt-4 overflow-x-auto rounded-2xl bg-cream-100/60 p-3">
              <div className="mx-auto w-fit shadow-md">
                <Nota ref={notaRef} penjualan={penjualan} />
              </div>
            </div>
            <Button className="mt-4 w-full" size="lg" onClick={bagikanNota} disabled={sibuk}>
              {sibuk ? <Loader2 className="h-5 w-5 animate-spin" /> : <Share2 className="h-5 w-5" />}
              {sibuk ? "Menyiapkan..." : "Bagikan / Simpan ke Foto"}
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
