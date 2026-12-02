import { Flower2, Loader2 } from "lucide-react";
import { urlFoto } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

/* Foto bunga dalam bingkai emas */
export function FotoBunga({ path, className, rounded = true }) {
  const src = urlFoto(path);
  return (
    <div className={cn("sk-frame", className)}>
      <div className="sk-frame-inner h-full w-full">
        {src ? (
          <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gold-500/70">
            <Flower2 className="h-1/2 w-1/2" strokeWidth={1.5} />
          </div>
        )}
      </div>
    </div>
  );
}

export function Memuat({ teks = "Memuat..." }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-ink-800">
      <Loader2 className="h-7 w-7 animate-spin text-gold-500" />
      <p className="text-sm font-bold">{teks}</p>
    </div>
  );
}

export function Kosong({ ikon: Ikon = Flower2, judul, teks, children }) {
  return (
    <div className="sk-card mx-auto mt-6 flex flex-col items-center gap-2 px-6 py-10 text-center">
      <div className="sk-plate sk-medal flex h-16 w-16 items-center justify-center rounded-full text-ink-800">
        <Ikon className="h-8 w-8" strokeWidth={1.6} />
      </div>
      <h3 className="mt-2 font-display text-lg font-bold text-ink-900">{judul}</h3>
      {teks && <p className="text-sm text-ink-700">{teks}</p>}
      {children}
    </div>
  );
}

export function Konfirmasi({ buka, onTutup, judul, teks, labelYa = "Ya, hapus", onYa, memproses }) {
  return (
    <Dialog open={buka} onOpenChange={(o) => !o && !memproses && onTutup()}>
      <DialogContent hideClose>
        <DialogTitle>{judul}</DialogTitle>
        <DialogDescription>{teks}</DialogDescription>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant="cream" onClick={onTutup} disabled={memproses}>
            Batal
          </Button>
          <Button variant="danger" onClick={onYa} disabled={memproses}>
            {memproses ? <Loader2 className="h-4 w-4 animate-spin" /> : labelYa}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function JudulHalaman({ judul, aksi }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="sk-deboss font-display text-2xl font-extrabold">{judul}</h2>
      {aksi}
    </div>
  );
}
