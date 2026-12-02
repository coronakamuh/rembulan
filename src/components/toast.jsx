import * as React from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";

const ToastContext = React.createContext(() => {});

export function useToast() {
  return React.useContext(ToastContext);
}

export function ToastProvider({ children }) {
  const [toast, setToast] = React.useState(null);
  const timer = React.useRef(null);

  const tampil = React.useCallback((pesan, jenis = "ok") => {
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
