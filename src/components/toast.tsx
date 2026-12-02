import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Toaster, toast as sonnerToast } from "sonner";

/** Fungsi untuk menampilkan toast. `jenis` "ok" = sukses, selain itu = peringatan/galat. */
export type TampilToast = (pesan: string, jenis?: string) => void;

/*
 * Pembungkus tipis di atas `sonner`. Semua halaman tetap memanggil `useToast()` seperti sebelumnya,
 * jadi tidak ada yang perlu diubah di tempat pemanggilan.
 */
const tampil: TampilToast = (pesan, jenis = "ok") => {
  // Satu toast saja pada satu waktu, seperti toast buatan sendiri sebelumnya
  sonnerToast.dismiss();
  if (jenis === "ok") {
    sonnerToast.success(pesan, { icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-gold-500" /> });
  } else {
    sonnerToast.error(pesan, { icon: <AlertTriangle className="h-5 w-5 shrink-0 text-[#c2644f]" /> });
  }
};

export function useToast(): TampilToast {
  return tampil;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster
        position="top-center"
        duration={2600}
        offset="calc(env(safe-area-inset-top, 0px) + 12px)"
        toastOptions={{
          unstyled: true,
          classNames: {
            toast:
              "sk-card rb-pop pointer-events-auto flex w-full max-w-sm items-center gap-2.5 px-4 py-3 text-sm font-bold text-ink-900",
            title: "font-bold",
          },
        }}
      />
    </>
  );
}
