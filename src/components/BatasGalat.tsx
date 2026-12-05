import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}
interface State {
  galat: Error | null;
}

/** Galat saat memuat berkas halaman (biasanya HP masih memakai versi lama setelah situs diperbarui). */
const GALAT_BERKAS = /dynamically imported module|Importing a module script failed|Failed to fetch|Loading chunk|Loading CSS chunk/i;
const KUNCI_MUAT_ULANG = "rembulan-muat-ulang";

/**
 * Penangkap galat tampilan. Tanpa ini, satu galat di sebuah halaman membuat seluruh layar kosong.
 * Kalau galatnya karena berkas halaman tidak ditemukan (situs baru diperbarui), aplikasi memuat ulang
 * sendiri satu kali; selain itu tampil pesan dan tombol Muat ulang.
 */
export default class BatasGalat extends Component<Props, State> {
  state: State = { galat: null };

  static getDerivedStateFromError(galat: Error): State {
    return { galat };
  }

  componentDidCatch(galat: Error, info: ErrorInfo) {
    console.error("Halaman gagal ditampilkan", galat, info.componentStack);
    if (!GALAT_BERKAS.test(galat.message)) return;
    try {
      const terakhir = Number(sessionStorage.getItem(KUNCI_MUAT_ULANG) ?? 0);
      if (Date.now() - terakhir > 30_000) {
        sessionStorage.setItem(KUNCI_MUAT_ULANG, String(Date.now()));
        window.location.reload();
      }
    } catch {
      // penyimpanan sesi tidak tersedia: cukup tampilkan tombol Muat ulang
    }
  }

  render() {
    if (!this.state.galat) return this.props.children;
    const berkas = GALAT_BERKAS.test(this.state.galat.message);
    return (
      <div role="alert" className="rounded-2xl bg-cream-100 p-5 text-center">
        <p className="font-bold text-ink-900">{berkas ? "Ada versi baru aplikasi" : "Halaman ini gagal ditampilkan"}</p>
        <p className="mt-1 break-words text-xs text-ink-700">
          {berkas ? "Muat ulang untuk memakai versi terbaru." : this.state.galat.message}
        </p>
        <Button className="mt-4" onClick={() => window.location.reload()}>
          Muat ulang
        </Button>
      </div>
    );
  }
}
