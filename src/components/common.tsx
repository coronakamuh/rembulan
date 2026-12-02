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

/**
 * Bentuk kerangka memuat, disesuaikan dengan halaman yang akan tampil:
 * - `daftar`: kartu foto + dua baris teks (Katalog)
 * - `jual`: seperti `daftar`, dengan tombol bulat di kanan (Catat Penjualan)
 * - `riwayat`: judul tanggal + kartu bermedali (Riwayat)
 * - `laporan`: kartu total, grafik batang, dan daftar omzet (Laporan)
 */
export type BentukMemuat = "daftar" | "jual" | "riwayat" | "laporan";

interface MemuatProps {
  teks?: string;
  spinner?: boolean;
  jumlah?: number;
  bentuk?: BentukMemuat;
}

const TINGGI_BATANG = [35, 55, 40, 70, 50, 85, 45, 60, 30, 75, 55, 40];

function KartuRiwayatSkeleton() {
  return (
    <div className="sk-card flex items-center gap-3 p-3.5">
      <div className="sk-skel h-11 w-11 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="sk-skel h-3.5 w-1/2 rounded-full" />
        <div className="sk-skel h-3 w-1/3 rounded-full" />
      </div>
      <div className="sk-skel h-4 w-16 rounded-full" />
    </div>
  );
}

/* Kerangka memuat: bentuk berkilau yang mirip isi halaman, terasa lebih cepat daripada spinner */
export function Memuat({ teks = "Memuat...", spinner = false, jumlah = 3, bentuk = "daftar" }: MemuatProps) {
  if (spinner) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-ink-800" role="status">
        <Loader2 className="h-7 w-7 animate-spin text-gold-500" />
        <p className="text-sm font-semibold">{teks}</p>
      </div>
    );
  }

  if (bentuk === "laporan") {
    return (
      <div className="space-y-4" role="status" aria-busy="true">
        <span className="sr-only">{teks}</span>
        <div className="sk-card p-6 text-center">
          <div className="sk-skel mx-auto h-3 w-28 rounded-full" />
          <div className="sk-skel mx-auto mt-3 h-9 w-48 rounded-xl" />
          <div className="mt-5 grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="sk-skel h-14 rounded-2xl" />
            ))}
          </div>
        </div>
        <div className="sk-card p-6">
          <div className="sk-skel h-4 w-40 rounded-full" />
          <div className="mt-4 flex h-36 items-end gap-[3px]">
            {TINGGI_BATANG.map((t, i) => (
              <div key={i} className="sk-skel flex-1 rounded-md" style={{ height: `${t}%` }} />
            ))}
          </div>
        </div>
        <div className="sk-card space-y-4 p-6">
          <div className="sk-skel h-4 w-32 rounded-full" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="flex-1 space-y-2">
                <div className="sk-skel h-3.5 w-1/2 rounded-full" />
                <div className="sk-skel h-3 w-1/4 rounded-full" />
              </div>
              <div className="sk-skel h-4 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (bentuk === "riwayat") {
    return (
      <div className="space-y-6" role="status" aria-busy="true">
        <span className="sr-only">{teks}</span>
        {Array.from({ length: 2 }).map((_, g) => (
          <div key={g}>
            <div className="mb-2 flex items-center justify-between px-1">
              <div className="sk-skel h-3.5 w-24 rounded-full" />
              <div className="sk-skel h-3.5 w-20 rounded-full" />
            </div>
            <div className="space-y-2.5">
              <KartuRiwayatSkeleton />
              {g === 0 && <KartuRiwayatSkeleton />}
            </div>
          </div>
        ))}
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
          {bentuk === "jual" && <div className="sk-skel h-11 w-11 shrink-0 rounded-xl" />}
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
