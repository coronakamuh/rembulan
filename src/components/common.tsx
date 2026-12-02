import type { ReactNode } from "react";
import { Flower2, Loader2, type LucideIcon } from "lucide-react";
import { urlFoto } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

/* Foto bunga dalam bingkai lembut */
export function FotoBunga({ path, className }: { path: string | null | undefined; className?: string }) {
  const src = urlFoto(path);
  return (
    <div className={cn("sk-frame", className)}>
      <div className="sk-frame-inner h-full w-full">
        {src ? (
          <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gold-400/80">
            <Flower2 className="h-1/2 w-1/2" strokeWidth={1.5} />
          </div>
        )}
      </div>
    </div>
  );
}

interface MemuatProps {
  teks?: string;
  spinner?: boolean;
  jumlah?: number;
}

/* Kerangka memuat: bentuk kartu berkilau, terasa lebih cepat daripada spinner */
export function Memuat({ teks = "Memuat...", spinner = false, jumlah = 3 }: MemuatProps) {
  if (spinner) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-ink-800" role="status">
        <Loader2 className="h-7 w-7 animate-spin text-gold-500" />
        <p className="text-sm font-semibold">{teks}</p>
      </div>
    );
  }
  return (
    <div className="space-y-3" role="status" aria-busy="true">
      <span className="sr-only">{teks}</span>
      {Array.from({ length: jumlah }).map((_, i) => (
        <div key={i} className="sk-card flex items-center gap-3 p-3">
          <div className="sk-skel h-14 w-14 shrink-0 rounded-2xl" />
          <div className="flex-1 space-y-2">
            <div className="sk-skel h-3.5 w-2/3 rounded-full" />
            <div className="sk-skel h-3 w-1/3 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface KosongProps {
  ikon?: LucideIcon;
  judul: string;
  teks?: string;
  children?: ReactNode;
}

export function Kosong({ ikon: Ikon = Flower2, judul, teks, children }: KosongProps) {
  return (
    <div className="sk-card sk-dash mx-auto mt-6 flex flex-col items-center gap-2 px-6 py-10 text-center">
      <div className="sk-plate sk-medal flex h-16 w-16 items-center justify-center rounded-full">
        <Ikon className="h-8 w-8" strokeWidth={1.5} />
      </div>
      <h3 className="mt-2 text-lg font-bold text-ink-900">{judul}</h3>
      {teks && <p className="text-sm text-ink-700">{teks}</p>}
      {children}
    </div>
  );
}

interface KonfirmasiProps {
  buka: boolean;
  onTutup: () => void;
  judul: string;
  teks: string;
  labelYa?: string;
  onYa: () => void;
  memproses?: boolean;
}

export function Konfirmasi({ buka, onTutup, judul, teks, labelYa = "Ya, hapus", onYa, memproses }: KonfirmasiProps) {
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

export function JudulHalaman({ judul, aksi }: { judul: string; aksi?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-[22px] font-bold tracking-tight text-ink-900">{judul}</h2>
      {aksi}
    </div>
  );
}
