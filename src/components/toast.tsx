import * as React from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";

/** Fungsi untuk menampilkan toast. `jenis` "ok" = sukses, selain itu = peringatan/galat. */
export type TampilToast = (pesan: string, jenis?: string) => void;

interface IsiToast {
  pesan: string;
  jenis: string;
  id: number;
}

const ToastContext = React.createContext<TampilToast>(() => {});

export function useToast(): TampilToast {
  return React.useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = React.useState<IsiToast | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const tampil = React.useCallback<TampilToast>((pesan, jenis = "ok") => {
    clearTimeout(timer.current);
    setToast({ pesan, jenis, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  return (
    <ToastContext.Provider value={tampil}>
      {children}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex justify-center px-4 pt-safe">
          <div
            key={toast.id}
            role="status"
            className="sk-card rb-pop pointer-events-auto flex max-w-sm items-center gap-2.5 px-4 py-3 text-sm font-bold text-ink-900"
          >
            {toast.jenis === "ok" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-gold-500" />
            ) : (
              <AlertTriangle className="h-5 w-5 shrink-0 text-[#c2644f]" />
            )}
            <span>{toast.pesan}</span>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}
